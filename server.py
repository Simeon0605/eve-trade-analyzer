# EVE Trade Analyzer - lokaler Server
# Stellt die statische Web-App bereit und proxyt externe APIs (CORS-frei):
#   /api/esi/...        -> https://esi.evetech.net/latest/...   (GET+POST, Cache 5 min)
#   /api/fuzz/aggregates -> Fuzzwork Markt-Aggregate            (Cache 10 min)
#   /api/nvidia/models   -> https://integrate.api.nvidia.com/v1/models
#   /api/nvidia/chat     -> https://integrate.api.nvidia.com/v1/chat/completions
# Start: python server.py  (oder start.bat) -> http://localhost:8787

import json
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HOST = "127.0.0.1"
PORT = 8787
STATIC_DIR = Path(__file__).resolve().parent / "static"

ESI_BASE = "https://esi.evetech.net/latest/"
FUZZ_BASE = "https://market.fuzzwork.co.uk/aggregates/"
NV_BASE = "https://integrate.api.nvidia.com/v1/"

USER_AGENT = "eve-trade-analyzer/1.0 (local tool)"

# Einfacher TTL-Cache, threadsicher
_cache_lock = threading.Lock()
_cache = {}


def cache_get(key):
    with _cache_lock:
        entry = _cache.get(key)
        if entry and entry[0] > time.time():
            return entry[1]
        if entry:
            del _cache[key]
    return None


def cache_set(key, value, ttl):
    with _cache_lock:
        if len(_cache) > 800:
            # Grob rausräumen: abgelaufene Einträge entfernen
            now = time.time()
            for k in [k for k, v in _cache.items() if v[0] <= now]:
                del _cache[k]
            if len(_cache) > 800:
                _cache.clear()
        _cache[key] = (time.time() + ttl, value)


def http_json(url, method="GET", body=None, headers=None, timeout=90):
    """Lädt eine URL und gibt (status, bytes, content_type) zurück."""
    data = None
    req_headers = {"User-Agent": USER_AGENT, "Accept": "application/json"}
    if headers:
        req_headers.update(headers)
    if body is not None:
        data = body if isinstance(body, bytes) else json.dumps(body).encode("utf-8")
        req_headers.setdefault("Content-Type", "application/json")
    req = urllib.request.Request(url, data=data, headers=req_headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return resp.status, resp.read(), resp.headers.get("Content-Type", "application/json")
    except urllib.error.HTTPError as e:
        return e.code, e.read(), e.headers.get("Content-Type", "application/json")
    except urllib.error.URLError as e:
        return 502, json.dumps({"error": f"Upstream nicht erreichbar: {e.reason}"}).encode("utf-8"), "application/json"
    except TimeoutError:
        return 504, json.dumps({"error": "Timeout beim Upstream-Request"}).encode("utf-8"), "application/json"


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    server_version = "EveTradeAnalyzer/1.0"

    def log_message(self, fmt, *args):
        print(f"[{time.strftime('%H:%M:%S')}] {self.address_string()} {fmt % args}")

    # ---------- Hilfsfunktionen ----------

    def _send(self, status, body_bytes, content_type="application/json; charset=utf-8", extra=None):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body_bytes)))
        self.send_header("Cache-Control", "no-store")
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()
        try:
            self.wfile.write(body_bytes)
        except (BrokenPipeError, ConnectionResetError):
            pass

    def _send_json(self, status, obj):
        self._send(status, json.dumps(obj, ensure_ascii=False).encode("utf-8"))

    def _read_body(self):
        length = int(self.headers.get("Content-Length") or 0)
        return self.rfile.read(length) if length > 0 else b""

    # ---------- GET ----------

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path.startswith("/api/esi/"):
            self.handle_esi(parsed, "GET", None)
        elif path.startswith("/api/fuzz/aggregates"):
            self.handle_fuzz(parsed)
        elif path.startswith("/api/nvidia/models"):
            self.handle_nvidia("GET", "models", None)
        elif path.startswith("/api/"):
            self._send_json(404, {"error": "Unbekannter API-Pfad"})
        else:
            self.handle_static(path)

    # ---------- POST ----------

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        body = self._read_body()

        if path.startswith("/api/esi/"):
            self.handle_esi(parsed, "POST", body)
        elif path.startswith("/api/nvidia/chat"):
            self.handle_nvidia("POST", "chat/completions", body)
        elif path.startswith("/api/nvidia/models"):
            self.handle_nvidia("GET", "models", None)
        else:
            self._send_json(404, {"error": "Unbekannter API-Pfad"})

    # ---------- API-Handler ----------

    def handle_esi(self, parsed, method, body):
        sub = parsed.path[len("/api/esi/"):].strip("/")
        query = parsed.query
        url = ESI_BASE + sub + (("?" + query) if query else "")
        # Cache nur für GET (ESI-Daten ändern sich in Minuten, nicht Sekunden)
        cached = cache_get(("esi", url)) if method == "GET" else None
        if cached is not None:
            status, payload, ctype = cached
            self._send(status, payload, ctype)
            return
        status, payload, ctype = http_json(url, method=method, body=body, timeout=30)
        if method == "GET" and 200 <= status < 300:
            cache_set(("esi", url), (status, payload, ctype), ttl=300)
        self._send(status, payload, ctype)

    def handle_fuzz(self, parsed):
        params = urllib.parse.parse_qs(parsed.query)
        station = (params.get("station") or ["60003760"])[0]
        types = (params.get("types") or [""])[0]
        if not types:
            self._send_json(400, {"error": "types-Parameter fehlt"})
            return
        url = f"{FUZZ_BASE}?station={station}&types={types}"
        cached = cache_get(("fuzz", url))
        if cached is not None:
            status, payload, ctype = cached
            self._send(status, payload, ctype)
            return
        status, payload, ctype = http_json(url, timeout=30)
        if 200 <= status < 300:
            cache_set(("fuzz", url), (status, payload, ctype), ttl=600)
        self._send(status, payload, ctype)

    def handle_nvidia(self, method, sub, body):
        # API-Key wird vom Client als Authorization-Header durchgereicht
        auth = self.headers.get("Authorization")
        if not auth or not auth.startswith("Bearer "):
            self._send_json(401, {"error": "Kein NVIDIA API Key gesetzt. In den Einstellungen hinterlegen."})
            return
        headers = {"Authorization": auth}
        status, payload, ctype = http_json(NV_BASE + sub, method=method, body=body, headers=headers, timeout=120)
        self._send(status, payload, ctype)

    # ---------- Statische Dateien ----------

    def handle_static(self, path):
        if path in ("", "/"):
            path = "/index.html"
        rel = path.lstrip("/").replace("\\", "/")
        # Pfad-Traversal verhindern
        if ".." in rel or rel.startswith("/"):
            self._send_json(403, {"error": "Verboten"})
            return
        file_path = STATIC_DIR / rel
        if not file_path.is_file():
            self._send_json(404, {"error": "Nicht gefunden"})
            return
        content = file_path.read_bytes()
        ctype = {
            ".html": "text/html; charset=utf-8",
            ".js": "text/javascript; charset=utf-8",
            ".css": "text/css; charset=utf-8",
            ".json": "application/json",
            ".svg": "image/svg+xml",
            ".ico": "image/x-icon",
        }.get(file_path.suffix.lower(), "application/octet-stream")
        self._send(200, content, ctype)


def main():
    server = ThreadingHTTPServer((HOST, PORT), Handler)
    print(f"EVE Trade Analyzer läuft auf http://{HOST}:{PORT}")
    print("Beenden mit Strg+C")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer beendet.")


if __name__ == "__main__":
    main()
