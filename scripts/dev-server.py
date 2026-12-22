"""Serve the static portfolio locally with zero caching plus local-only /__lab and /__compare studios."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
import urllib.request
import urllib.error


HOST = "127.0.0.1"
PORT = 4173
ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
REVIEW_UI = ROOT / "scripts" / "review-ui"
LIVE_ORIGIN = "https://ebrar-dushullovci.netlify.app"

_live_cache: dict[str, tuple[int, str, bytes]] = {}


def _rewrite_live_html(text: str) -> str:
    # Rewrite root-absolute paths so live production assets load same-origin under /__live/
    text = re.sub(
        r'((?:href|src|poster|data-src|data-webm|data-poster)=")/(?!/)',
        r'\1/__live/',
        text,
    )
    text = text.replace('"/assets/companion/', '"/__live/assets/companion/')
    text = text.replace("'/assets/companion/", "'/__live/assets/companion/")
    return text


def _rewrite_live_css(text: str) -> str:
    return re.sub(r'url\(\s*(["\']?)/(?!/)', r'url(\1/__live/', text)


def _rewrite_live_js(text: str) -> str:
    return re.sub(r"([`\"'])/assets/companion/", r"\1/__live/assets/companion/", text)


class PortfolioServer(ThreadingHTTPServer):
    # The default queue of 5 drops images when a page asks for everything at once.
    request_queue_size = 128
    daemon_threads = True


class PortfolioDevHandler(SimpleHTTPRequestHandler):
    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    def _send_bytes(self, status: int, content_type: str, payload: bytes) -> None:
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def _serve_review_file(self, rel_path: str) -> None:
        target = (REVIEW_UI / rel_path).resolve()
        if not str(target).startswith(str(REVIEW_UI.resolve())) or not target.is_file():
            self._send_bytes(404, "text/plain; charset=utf-8", b"Not found")
            return
        ext = target.suffix.lower()
        ctype = {
            ".html": "text/html; charset=utf-8",
            ".css": "text/css; charset=utf-8",
            ".js": "application/javascript; charset=utf-8",
            ".svg": "image/svg+xml",
            ".png": "image/png",
            ".json": "application/json; charset=utf-8",
        }.get(ext, "application/octet-stream")
        self._send_bytes(200, ctype, target.read_bytes())

    def _proxy_live(self, sub_path: str) -> None:
        key = sub_path or "/"
        if key in _live_cache:
            status, ctype, payload = _live_cache[key]
            self._send_bytes(status, ctype, payload)
            return
        url = f"{LIVE_ORIGIN}{key}"
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (local compare)"})
        try:
            with urllib.request.urlopen(req, timeout=15) as resp:
                status = resp.status
                ctype = resp.headers.get("Content-Type", "application/octet-stream")
                raw = resp.read()
                if "text/html" in ctype:
                    raw = _rewrite_live_html(raw.decode("utf-8", errors="replace")).encode("utf-8")
                elif "text/css" in ctype:
                    raw = _rewrite_live_css(raw.decode("utf-8", errors="replace")).encode("utf-8")
                elif "javascript" in ctype:
                    raw = _rewrite_live_js(raw.decode("utf-8", errors="replace")).encode("utf-8")
                _live_cache[key] = (status, ctype, raw)
                self._send_bytes(status, ctype, raw)
        except urllib.error.HTTPError as err:
            self._send_bytes(err.code, "text/plain; charset=utf-8", str(err).encode("utf-8"))
        except Exception as err:
            self._send_bytes(502, "text/plain; charset=utf-8", f"Live proxy error: {err}".encode("utf-8"))

    def do_GET(self) -> None:
        raw_path = self.path.split("?", 1)[0]
        if raw_path in ("/__lab", "/__lab/"):
            self._serve_review_file("lab.html")
            return
        if raw_path in ("/__compare", "/__compare/"):
            self._serve_review_file("compare.html")
            return
        if raw_path.startswith("/__review-ui/"):
            self._serve_review_file(raw_path[len("/__review-ui/"):])
            return
        if raw_path == "/__live" or raw_path.startswith("/__live/"):
            sub = self.path[len("/__live"):] or "/"
            self._proxy_live(sub)
            return
        super().do_GET()

    def log_message(self, fmt: str, *args) -> None:
        # Keep logs concise
        if any(str(a).startswith("GET /__") for a in args):
            return
        super().log_message(fmt, *args)


if __name__ == "__main__":
    if not DIST.is_dir():
        raise SystemExit("dist/ is missing. Run `npm run build` before starting the server.")

    handler = partial(PortfolioDevHandler, directory=str(DIST))
    server = PortfolioServer((HOST, PORT), handler)
    print(f"Portfolio local dev server running:")
    print(f"  Site:           http://{HOST}:{PORT}/")
    print(f"  Companion Lab:  http://{HOST}:{PORT}/__lab")
    print(f"  Local vs Live:  http://{HOST}:{PORT}/__compare")
    server.serve_forever()
