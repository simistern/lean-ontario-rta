#!/usr/bin/env python3
"""Zero-dependency local web server for Lean Ontario RTA.

Serves the static zero-API-call frontend from ./web and provides optional
local proxy routes for Ontario Open Data (no key needed) and user-supplied
CanLII / Firecrawl API keys (never stored on disk).
"""
import argparse
import json
import os
import urllib.error
import urllib.parse
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

WEB_DIR = Path(__file__).resolve().parent
ONTARIO_LTB_RESOURCE_ID = "86e75d11-1c2c-4cd9-9b0d-9fccec302b30"


class RtaHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(WEB_DIR), **kwargs)

    def _send_json(self, code: int, payload: dict) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _read_json_body(self) -> dict:
        length = int(self.headers.get("Content-Length", "0") or "0")
        raw = self.rfile.read(length) if length > 0 else b"{}"
        return json.loads(raw.decode("utf-8"))

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/health":
            return self._send_json(200, {"ok": True, "mode": "local-server"})

        if parsed.path == "/api/opendata":
            qs = urllib.parse.parse_qs(parsed.query)
            q = (qs.get("q") or [""])[0].strip()
            limit = min(int((qs.get("limit") or ["25"])[0] or 25), 100)
            params = {"resource_id": ONTARIO_LTB_RESOURCE_ID, "limit": str(limit)}
            if q:
                params["q"] = q
            url = "https://data.ontario.ca/api/3/action/datastore_search?" + urllib.parse.urlencode(params)
            try:
                req = urllib.request.Request(url, headers={"User-Agent": "lean-ontario-rta/0.1"})
                with urllib.request.urlopen(req, timeout=20) as resp:
                    data = json.loads(resp.read().decode("utf-8"))
                return self._send_json(200, {
                    "ok": True,
                    "source": "Ontario Open Data Catalogue (CKAN API)",
                    "total": data.get("result", {}).get("total", 0),
                    "records": data.get("result", {}).get("records", []),
                    "datasetUrl": "https://data.ontario.ca/dataset/ltb-order-catalogue",
                })
            except Exception as e:
                return self._send_json(502, {
                    "ok": False,
                    "error": f"Ontario Open Data query failed: {e}",
                    "datasetUrl": "https://data.ontario.ca/dataset/ltb-order-catalogue",
                })

        return super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/canlii":
            try:
                body = self._read_json_body()
                api_key = (body.get("apiKey") or "").strip()
                if not api_key:
                    return self._send_json(400, {"ok": False, "error": "CanLII API key is required."})
                limit = min(int(body.get("limit", 25)), 100)
                offset = max(int(body.get("offset", 0)), 0)
                params = {
                    "offset": str(offset),
                    "resultCount": str(limit),
                    "api_key": api_key,
                }
                if body.get("publishedAfter"):
                    params["publishedAfter"] = body["publishedAfter"]
                if body.get("publishedBefore"):
                    params["publishedBefore"] = body["publishedBefore"]
                url = "https://api.canlii.org/v1/caseBrowse/en/onltb/?" + urllib.parse.urlencode(params)
                req = urllib.request.Request(url, headers={"User-Agent": "lean-ontario-rta/0.1"})
                with urllib.request.urlopen(req, timeout=25) as resp:
                    data = json.loads(resp.read().decode("utf-8"))
                cases = data.get("cases", [])
                q = (body.get("q") or "").strip().lower()
                if q:
                    cases = [
                        c for c in cases
                        if q in (c.get("title", "") + " " + c.get("citation", "")).lower()
                    ]
                return self._send_json(200, {"ok": True, "cases": cases})
            except urllib.error.HTTPError as e:
                return self._send_json(e.code, {"ok": False, "error": f"CanLII HTTP {e.code}: {e.read().decode('utf-8', 'ignore')[:240]}"})
            except Exception as e:
                return self._send_json(502, {"ok": False, "error": str(e)})

        if parsed.path == "/api/firecrawl":
            try:
                body = self._read_json_body()
                api_key = (body.get("apiKey") or "").strip()
                target_url = (body.get("url") or "").strip()
                if not api_key or not target_url:
                    return self._send_json(400, {"ok": False, "error": "Firecrawl API key and target URL are required."})
                if not (target_url.startswith("https://www.canlii.org/") or target_url.startswith("https://canlii.org/") or target_url.startswith("https://data.ontario.ca/") or target_url.startswith("https://tribunalsontario.ca/")):
                    return self._send_json(400, {"ok": False, "error": "URL must be on canlii.org, data.ontario.ca, or tribunalsontario.ca."})
                payload = json.dumps({
                    "url": target_url,
                    "formats": ["markdown"],
                    "onlyMainContent": True,
                }).encode("utf-8")
                req = urllib.request.Request(
                    "https://api.firecrawl.dev/v2/scrape",
                    data=payload,
                    headers={
                        "Authorization": f"Bearer {api_key}",
                        "Content-Type": "application/json",
                    },
                )
                with urllib.request.urlopen(req, timeout=60) as resp:
                    data = json.loads(resp.read().decode("utf-8"))
                md = data.get("data", {}).get("markdown", "")
                return self._send_json(200, {"ok": True, "url": target_url, "markdown": md})
            except urllib.error.HTTPError as e:
                return self._send_json(e.code, {"ok": False, "error": f"Firecrawl HTTP {e.code}: {e.read().decode('utf-8', 'ignore')[:240]}"})
            except Exception as e:
                return self._send_json(502, {"ok": False, "error": str(e)})

        self._send_json(404, {"ok": False, "error": "Not found"})


def main() -> None:
    parser = argparse.ArgumentParser(description="Run the Lean Ontario RTA local web frontend.")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=int(os.environ.get("PORT", "8787")))
    args = parser.parse_args()
    server = ThreadingHTTPServer((args.host, args.port), RtaHandler)
    print(f"Lean Ontario RTA frontend listening on http://{args.host}:{args.port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
