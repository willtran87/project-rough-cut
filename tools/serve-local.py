"""Local play server for web/ that forbids browser caching.

Plain `python -m http.server` sends no Cache-Control header, so a browser keeps
serving game scripts it fetched earlier and an edit can look as if it did
nothing. Usage: python tools/serve-local.py [port]   (default 4187)
"""
import functools
import http.server
import pathlib
import sys

WEB = pathlib.Path(__file__).resolve().parent.parent / "web"


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        # Scripts cached before this server existed can outlive a hard refresh
        # (modules imported after page load are not re-fetched by it). Each page
        # load tells the browser to drop this origin's HTTP cache.
        if self.path.split("?")[0].endswith((".html", "/")):
            self.send_header("Clear-Site-Data", '"cache"')
        super().end_headers()

    def do_GET(self):
        # A conditional request must not be answered "not modified" from here.
        for header in ("If-Modified-Since", "If-None-Match"):
            if header in self.headers:
                del self.headers[header]
        super().do_GET()

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 4187
    server = http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Handler, directory=str(WEB)))
    print(f"Serving {WEB} at http://127.0.0.1:{port}/ (no caching)", flush=True)
    server.serve_forever()
