"""Turn a PDF, web page or written text into searchable passages."""
import io
import ipaddress
import re
import socket
from urllib.parse import urljoin, urlparse

import requests
from bs4 import BeautifulSoup
from langchain_text_splitters import RecursiveCharacterTextSplitter
from pypdf import PdfReader
from pypdf.errors import PyPdfError

from config import get_settings

MAX_REDIRECTS = 5

_splitter = RecursiveCharacterTextSplitter(
    chunk_size=900,
    chunk_overlap=150,
    # "।" ends a sentence in Hindi and several other Indian languages.
    separators=["\n\n", "\n", "। ", ". ", "? ", "! ", " ", ""],
)


class ExtractionError(Exception):
    """The source can't be read, and trying again would not help."""


def split_text(text: str) -> list[str]:
    cleaned = text.replace("\x00", "")  # PostgreSQL text cannot hold NUL
    cleaned = re.sub(r"[ \t\u00a0]+", " ", cleaned)
    cleaned = re.sub(r"\n\s*\n+", "\n\n", cleaned).strip()
    return _splitter.split_text(cleaned) if cleaned else []


def pdf_to_text(data: bytes) -> str:
    try:
        reader = PdfReader(io.BytesIO(data))
        if reader.is_encrypted and not reader.decrypt(""):
            raise ExtractionError("This PDF is password protected.")
        text = "\n\n".join(page.extract_text() or "" for page in reader.pages)
    except PyPdfError as error:
        raise ExtractionError(f"This PDF could not be read: {error}") from error
    if not text.strip():
        raise ExtractionError(
            "No text found. This looks like a scanned PDF; upload one with selectable text."
        )
    return text


def html_to_text(html: bytes) -> tuple[str, str]:
    """Return (page title, main text)."""
    soup = BeautifulSoup(html, "html.parser")
    title = soup.title.get_text(strip=True) if soup.title else ""
    for tag in soup(["script", "style", "noscript", "template", "nav", "footer", "aside", "form"]):
        tag.decompose()
    body = soup.find("main") or soup.find("article") or soup.body or soup
    return title, body.get_text("\n", strip=True)


def _check_public_url(url: str) -> None:
    """Refuse links to this machine or the private network."""
    parsed = urlparse(url)
    if parsed.scheme not in ("http", "https") or not parsed.hostname:
        raise ExtractionError("Only http and https links are supported.")
    try:
        addresses = {info[4][0] for info in socket.getaddrinfo(parsed.hostname, None)}
    except (socket.gaierror, UnicodeError) as error:
        raise ExtractionError(f"Could not find the website {parsed.hostname}.") from error
    if not all(ipaddress.ip_address(address).is_global for address in addresses):
        raise ExtractionError("Links to private or local addresses are not allowed.")


def download(url: str) -> tuple[bytes, str]:
    """Fetch a public link and return (body, content type)."""
    limit = get_settings().MAX_UPLOAD_SIZE_MB * 1024 * 1024
    for _ in range(MAX_REDIRECTS + 1):
        _check_public_url(url)  # every hop: a public site may redirect inwards
        with requests.get(
            url,
            timeout=20,
            stream=True,
            allow_redirects=False,
            headers={"User-Agent": "Mozilla/5.0 (compatible; KnowledgeBaseBot/1.0)"},
        ) as response:
            if response.is_redirect:
                url = urljoin(url, response.headers["location"])
                continue
            if 400 <= response.status_code < 500 and response.status_code != 429:
                raise ExtractionError(f"The website answered with error {response.status_code}.")
            response.raise_for_status()

            body = bytearray()
            for part in response.iter_content(64 * 1024):
                body.extend(part)
                if len(body) > limit:
                    raise ExtractionError(
                        f"The page is larger than {get_settings().MAX_UPLOAD_SIZE_MB} MB."
                    )
            return bytes(body), response.headers.get("content-type", "").lower()
    raise ExtractionError("The link redirects too many times.")


def link_to_text(url: str) -> tuple[str, str]:
    """Return (title, text) for a web page, PDF link or plain-text link."""
    body, content_type = download(url)
    if body.startswith(b"%PDF-"):
        return "", pdf_to_text(body)
    if "html" in content_type:
        return html_to_text(body)
    if content_type.startswith("text/"):
        return "", body.decode("utf-8", errors="replace")
    raise ExtractionError(f"Unsupported content type: {content_type or 'unknown'}.")
