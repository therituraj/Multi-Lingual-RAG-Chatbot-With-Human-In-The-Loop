"""Every AI call goes through LangChain here: chat, translation and embeddings.

The provider, model and token come from backend/.env, so changing provider
never needs a code change.
"""
import re
from concurrent.futures import ThreadPoolExecutor
from functools import lru_cache
from typing import NamedTuple

from langchain.chat_models import init_chat_model
from langchain_core.embeddings import Embeddings
from langchain_core.language_models import BaseChatModel
from langchain_core.prompts import ChatPromptTemplate
from langchain_huggingface import HuggingFaceEndpointEmbeddings
from langchain_openai import OpenAIEmbeddings

from config import get_settings
from models.vector import EMBEDDING_DIM

TIMEOUT_SECONDS = 60
EMBEDDING_BATCH = 16

# Used when LLM_API_KEY is not set, so HF_TOKEN alone is enough to start.
DEFAULT_LLM_MODEL = "deepseek-ai/DeepSeek-V3.2"

# Providers that have their own LangChain integration installed.
NATIVE = {"openai": "openai", "anthropic": "anthropic", "google": "google_genai"}

# Providers that accept OpenAI-style requests at their own address.
OPENAI_COMPATIBLE = {
    "huggingface": "https://router.huggingface.co/v1",
    "groq": "https://api.groq.com/openai/v1",
    "openrouter": "https://openrouter.ai/api/v1",
    "xai": "https://api.x.ai/v1",
    "deepseek": "https://api.deepseek.com/v1",
    "mistral": "https://api.mistral.ai/v1",
    "together": "https://api.together.xyz/v1",
    "fireworks": "https://api.fireworks.ai/inference/v1",
    "nvidia": "https://integrate.api.nvidia.com/v1",
    "cerebras": "https://api.cerebras.ai/v1",
    "perplexity": "https://api.perplexity.ai",
    "ollama": "http://localhost:11434/v1",
}

EMBEDDING_URLS = {
    **OPENAI_COMPATIBLE,
    "openai": "https://api.openai.com/v1",
    "google": "https://generativelanguage.googleapis.com/v1beta/openai/",
}
# These shorten their vectors to a requested size; others reject the option.
RESIZABLE_EMBEDDINGS = {"openai", "google"}

# A plain "sk-" is left out on purpose: several providers use it, and guessing
# would send the token to the wrong company.
TOKEN_PREFIXES = {
    "sk-ant-": "anthropic",
    "sk-or-": "openrouter",
    "sk-proj-": "openai",
    "sk-svcacct-": "openai",
    "AIza": "google",
    "hf_": "huggingface",
    "gsk_": "groq",
    "xai-": "xai",
    "nvapi-": "nvidia",
    "csk-": "cerebras",
    "pplx-": "perplexity",
    "fw_": "fireworks",
}


class AIServiceError(Exception):
    """The AI provider failed. `retryable` is False for bad settings."""

    def __init__(self, message: str, retryable: bool = True):
        super().__init__(message)
        self.retryable = retryable


class Reply(NamedTuple):
    text: str
    model: str


def _to_service_error(error: Exception) -> AIServiceError:
    if isinstance(error, AIServiceError):
        return error
    response = getattr(error, "response", None)
    status = (
        getattr(error, "status_code", None)
        or getattr(response, "status_code", None)
        or getattr(error, "code", None)
    )
    if status in (400, 401, 403, 404, 422):
        return AIServiceError(
            f"The AI provider refused the request ({status}). Check the token, provider and "
            f"model name in backend/.env. Details: {error}",
            retryable=False,
        )
    return AIServiceError(f"AI provider error: {error}")


def find_provider(provider: str | None, api_key: str | None, base_url: str | None) -> str:
    """The configured provider, or the one the token's prefix belongs to."""
    if provider:
        return provider.strip().lower()
    if base_url:
        return "custom"
    for prefix, name in TOKEN_PREFIXES.items():
        if api_key and api_key.startswith(prefix):
            return name
    raise AIServiceError(
        "Could not tell which provider the token belongs to. Set the matching "
        "..._PROVIDER in backend/.env, for example LLM_PROVIDER=openai.",
        retryable=False,
    )


def _build_chat_model(
    provider: str | None, model: str | None, api_key: str | None, base_url: str | None
) -> BaseChatModel:
    settings = get_settings()
    api_key = (api_key or "").strip()
    if not api_key and not base_url and provider in (None, "", "huggingface"):
        api_key, provider = (settings.HF_TOKEN or "").strip(), "huggingface"
        if not api_key:
            raise AIServiceError(
                "Set LLM_API_KEY and LLM_MODEL (or HF_TOKEN) in backend/.env.", retryable=False
            )
    provider = find_provider(provider, api_key, base_url)
    if not model and provider == "huggingface":
        model = DEFAULT_LLM_MODEL
    if not model:
        raise AIServiceError(f"Set LLM_MODEL to a {provider} model name.", retryable=False)

    options: dict = {"timeout": TIMEOUT_SECONDS, "max_retries": 1}
    if settings.LLM_TEMPERATURE is not None:
        options["temperature"] = settings.LLM_TEMPERATURE
    if api_key:
        options["api_key"] = api_key
    base_url = base_url or OPENAI_COMPATIBLE.get(provider)
    if base_url:
        options["base_url"] = base_url

    if provider in NATIVE:
        integration = NATIVE[provider]
    elif base_url:
        integration = "openai"
        options["use_responses_api"] = False  # only OpenAI itself has that API
        options.setdefault("api_key", "not-needed")  # local servers such as Ollama
    else:
        integration = provider  # any other LangChain integration, if installed

    try:
        return init_chat_model(model, model_provider=integration, **options)
    except Exception as error:
        raise AIServiceError(
            f"Could not set up {provider} / {model}: {error}", retryable=False
        ) from error


@lru_cache
def _chat_model():
    """The main model, falling back to the second one if it fails."""
    settings = get_settings()
    main = _build_chat_model(
        settings.LLM_PROVIDER, settings.LLM_MODEL, settings.LLM_API_KEY, settings.LLM_BASE_URL
    )
    if not settings.LLM_FALLBACK_MODEL:
        return main
    fallback = _build_chat_model(
        settings.LLM_FALLBACK_PROVIDER,
        settings.LLM_FALLBACK_MODEL,
        settings.LLM_FALLBACK_API_KEY,
        settings.LLM_FALLBACK_BASE_URL,
    )
    return main.with_fallbacks([fallback])


def complete(prompt: ChatPromptTemplate, **values: str) -> Reply:
    # Each provider's library raises its own error types, so all are caught.
    try:
        message = (prompt | _chat_model()).invoke(values)
    except Exception as error:
        raise _to_service_error(error) from error

    # Some open models include their reasoning in the answer.
    text = re.sub(r"<think>.*?</think>", "", message.text, flags=re.DOTALL).strip()
    if not text:
        raise AIServiceError("The language model returned an empty answer.")
    details = message.response_metadata
    model = details.get("model_name") or details.get("model") or get_settings().LLM_MODEL
    return Reply(text, model or DEFAULT_LLM_MODEL)


TO_ENGLISH = ChatPromptTemplate.from_messages([
    (
        "system",
        "Translate the user's help desk question into English for a document search. The "
        "question may be in any language, including one typed in Latin letters, such as "
        "\"fees kab bharni hai\". Keep names, codes and numbers as written. If it is already "
        "English, repeat it unchanged. Do not answer it. Reply with the question only.",
    ),
    ("human", "{text}"),
])

LIKE_QUESTION = ChatPromptTemplate.from_messages([
    (
        "system",
        "Translate the answer into the language and script of the question. Keep names, dates, "
        "amounts and links exactly as written. Add nothing. Reply with the translation only.",
    ),
    ("human", "Question:\n{question}\n\nAnswer:\n{answer}"),
])


def translate_to_english(text: str) -> str:
    return complete(TO_ENGLISH, text=text).text


def translate_like_question(answer: str, question: str) -> str:
    return complete(LIKE_QUESTION, question=question, answer=answer).text


@lru_cache
def _embeddings() -> Embeddings:
    settings = get_settings()
    api_key = (settings.EMBEDDING_API_KEY or "").strip()
    provider, base_url = settings.EMBEDDING_PROVIDER, settings.EMBEDDING_BASE_URL
    if not api_key and not base_url and provider in (None, "", "huggingface"):
        api_key, provider = (settings.HF_TOKEN or "").strip(), "huggingface"
        if not api_key:
            raise AIServiceError(
                "Set HF_TOKEN or EMBEDDING_API_KEY in backend/.env.", retryable=False
            )
    provider = find_provider(provider, api_key, base_url)

    if provider == "huggingface" and not base_url:
        embeddings = HuggingFaceEndpointEmbeddings(
            model=settings.EMBEDDING_MODEL,
            provider="hf-inference",
            huggingfacehub_api_token=api_key,
        )
        embeddings.client.timeout = TIMEOUT_SECONDS  # the wrapper has no option for it
        return embeddings

    base_url = base_url or EMBEDDING_URLS.get(provider)
    if not base_url:
        raise AIServiceError(
            f"{provider} has no known embeddings address. Set EMBEDDING_BASE_URL or use "
            "another EMBEDDING_PROVIDER.",
            retryable=False,
        )
    return OpenAIEmbeddings(
        model=settings.EMBEDDING_MODEL,
        api_key=api_key or "not-needed",
        base_url=base_url,
        dimensions=EMBEDDING_DIM if provider in RESIZABLE_EMBEDDINGS else None,
        check_embedding_ctx_length=False,  # otherwise it sends OpenAI token numbers, not text
        timeout=TIMEOUT_SECONDS,
    )


def _embed_batch(texts: list[str]) -> list[list[float]]:
    try:
        vectors = _embeddings().embed_documents(texts)
    except Exception as error:
        raise _to_service_error(error) from error
    if len(vectors) != len(texts) or any(len(vector) != EMBEDDING_DIM for vector in vectors):
        raise AIServiceError(
            f"EMBEDDING_MODEL must return one vector of {EMBEDDING_DIM} numbers per text.",
            retryable=False,
        )
    return vectors


def embed_many(texts: list[str]) -> list[list[float]]:
    batches = [texts[i : i + EMBEDDING_BATCH] for i in range(0, len(texts), EMBEDDING_BATCH)]
    with ThreadPoolExecutor(max_workers=4) as pool:
        return [vector for batch in pool.map(_embed_batch, batches) for vector in batch]


def embed_text(text: str) -> list[float]:
    return _embed_batch([text])[0]
