import socket

import pytest

from services.knowledge_base import extract


@pytest.mark.parametrize(
    "url",
    [
        "http://127.0.0.1:6379/",
        "http://localhost/",
        "http://169.254.169.254/latest/meta-data/",
        "http://10.0.0.5/",
        "http://[::1]/",
        "file:///etc/passwd",
    ],
)
def test_private_links_are_refused(url):
    with pytest.raises(extract.ExtractionError):
        extract.download(url)


def test_redirect_to_a_private_address_is_refused(monkeypatch):
    addresses = {"public.example": "93.184.215.14", "127.0.0.1": "127.0.0.1"}
    monkeypatch.setattr(
        socket, "getaddrinfo", lambda host, _port: [(0, 0, 0, "", (addresses[host], 0))]
    )

    class Redirect:
        is_redirect = True
        headers = {"location": "http://127.0.0.1/secret"}
        __enter__ = lambda self: self
        __exit__ = lambda self, *_: None

    requested = []
    monkeypatch.setattr(
        extract.requests, "get", lambda url, **_: requested.append(url) or Redirect()
    )
    with pytest.raises(extract.ExtractionError, match="private"):
        extract.download("http://public.example/")
    assert requested == ["http://public.example/"]


def test_html_keeps_content_and_drops_navigation():
    title, text = extract.html_to_text(
        b"<title>Notice</title><nav>Menu</nav><main><h1>Fees</h1><p>Due 15 Jan</p></main>"
        b"<script>x()</script><footer>Contact</footer>"
    )
    assert title == "Notice"
    assert text == "Fees\nDue 15 Jan"


def test_split_text_removes_nul_and_ignores_blank_input():
    assert extract.split_text("a\x00b") == ["ab"]
    assert extract.split_text(" \n\n ") == []


def test_unreadable_pdf_gives_a_clear_error():
    with pytest.raises(extract.ExtractionError):
        extract.pdf_to_text(b"%PDF-1.4 broken")
