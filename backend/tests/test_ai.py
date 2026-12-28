"""Provider settings, checked against a small local server that acts as the provider."""
import json
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer

import pytest
from langchain_core.prompts import ChatPromptTemplate

import config
from models.vector import EMBEDDING_DIM
from services import ai

PROMPT = ChatPromptTemplate.from_messages([("human", "{text}")])


@pytest.fixture
def provider():
    class Handler(BaseHTTPRequestHandler):
        requests: list = []
        broken_models: set = set()
        answer = "Hello"

        def do_POST(self):
            body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            Handler.requests.append((self.path, self.headers["Authorization"], body))
            status = 401 if body["model"] in Handler.broken_models else 200
            if status == 401:
                result = {"error": {"message": "bad token"}}
            elif self.path.endswith("/embeddings"):
                result = {
                    "object": "list",
                    "model": body["model"],
                    "data": [
                        {"object": "embedding", "index": i, "embedding": [0.5] * EMBEDDING_DIM}
                        for i in range(len(body["input"]))
                    ],
                    "usage": {"prompt_tokens": 1, "total_tokens": 1},
                }
            else:
                result = {
                    "id": "1", "object": "chat.completion", "created": 1, "model": body["model"],
                    "choices": [{
                        "index": 0, "finish_reason": "stop",
                        "message": {"role": "assistant", "content": Handler.answer},
                    }],
                }
            payload = json.dumps(result).encode()
            self.send_response(status)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(payload)))
            self.end_headers()
            self.wfile.write(payload)

        def log_message(self, *_):
            pass

    server = HTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    Handler.url = f"http://127.0.0.1:{server.server_port}/v1"
    yield Handler
    server.shutdown()
    server.server_close()


@pytest.fixture
def configure(monkeypatch):
    def reset():
        for cached in (config.get_settings, ai._chat_model, ai._embeddings):
            cached.cache_clear()

    def apply(**values):
        for name in config.Settings.model_fields:
            if name.startswith(("LLM_", "EMBEDDING_", "HF_")):
                monkeypatch.delenv(name, raising=False)
        for name, value in values.items():
            monkeypatch.setenv(name, value)
        reset()

    yield apply
    monkeypatch.undo()
    reset()


@pytest.mark.parametrize(
    "token, provider, model_class",
    [
        ("sk-ant-x", None, "ChatAnthropic"),
        ("AIzax", None, "ChatGoogleGenerativeAI"),
        ("sk-proj-x", None, "ChatOpenAI"),
        ("gsk_x", None, "ChatOpenAI"),
        ("x", "mistral", "ChatOpenAI"),
    ],
)
def test_token_or_provider_name_picks_the_integration(configure, token, provider, model_class):
    configure(LLM_API_KEY=token, LLM_MODEL="some-model", LLM_PROVIDER=provider or "")
    assert type(ai._chat_model()).__name__ == model_class


def test_compatible_provider_gets_its_own_address(configure):
    configure(LLM_API_KEY="gsk_x", LLM_MODEL="some-model")
    assert ai._chat_model().openai_api_base == "https://api.groq.com/openai/v1"


def test_ambiguous_token_is_not_sent_to_a_guessed_provider(configure):
    configure(LLM_API_KEY="sk-1234", LLM_MODEL="some-model")
    with pytest.raises(ai.AIServiceError, match="LLM_PROVIDER"):
        ai.complete(PROMPT, text="hi")


def test_hf_token_alone_is_enough(configure):
    configure(HF_TOKEN="hf_x")
    model = ai._chat_model()
    assert model.model_name == ai.DEFAULT_LLM_MODEL
    assert model.openai_api_base == "https://router.huggingface.co/v1"


def test_custom_address_and_model(configure, provider):
    provider.answer = "<think>hmm {x}</think>\nHello"
    configure(LLM_BASE_URL=provider.url, LLM_API_KEY="secret", LLM_MODEL="any/model")
    assert ai.complete(PROMPT, text="hi {there}") == ai.Reply("Hello", "any/model")
    path, authorization, body = provider.requests[-1]
    assert (path, authorization) == ("/v1/chat/completions", "Bearer secret")
    assert body["messages"][0]["content"] == "hi {there}"
    assert "temperature" not in body


def test_second_model_answers_when_the_first_fails(configure, provider):
    provider.broken_models = {"first"}
    configure(
        LLM_BASE_URL=provider.url, LLM_MODEL="first",
        LLM_FALLBACK_BASE_URL=provider.url, LLM_FALLBACK_MODEL="second",
    )
    assert ai.complete(PROMPT, text="hi") == ai.Reply("Hello", "second")


def test_rejected_token_is_reported_and_not_retried(configure, provider):
    provider.broken_models = {"first"}
    configure(LLM_BASE_URL=provider.url, LLM_MODEL="first")
    with pytest.raises(ai.AIServiceError, match="401") as error:
        ai.complete(PROMPT, text="hi")
    assert not error.value.retryable


def test_embeddings_send_text_in_batches(configure, provider):
    provider.requests.clear()
    configure(EMBEDDING_BASE_URL=provider.url, EMBEDDING_MODEL="embedder")
    vectors = ai.embed_many([f"text {i}" for i in range(20)])
    assert [len(vector) for vector in vectors] == [EMBEDDING_DIM] * 20
    sent = sorted((body["input"] for _, _, body in provider.requests), key=len)
    assert [len(batch) for batch in sent] == [4, 16]
    assert sent[1][0] == "text 0"
