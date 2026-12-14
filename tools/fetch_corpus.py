#!/usr/bin/env python3
"""Fetch official Ontario RTA and all 8 regulations via Firecrawl v2 (sequential, rate-limit friendly)."""
import json
import os
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / "data" / "raw"
RAW_DIR.mkdir(parents=True, exist_ok=True)

INSTRUMENTS = [
    ("06r17", "S.O. 2006, c. 17", "Residential Tenancies Act, 2006", "https://www.ontario.ca/laws/statute/06r17"),
    ("060516", "O. Reg. 516/06", "General", "https://www.ontario.ca/laws/regulation/060516"),
    ("060517", "O. Reg. 517/06", "Maintenance Standards", "https://www.ontario.ca/laws/regulation/060517"),
    ("100394", "O. Reg. 394/10", "Suite Meters and Apportionment of Utility Costs", "https://www.ontario.ca/laws/regulation/100394"),
    ("180009", "O. Reg. 9/18", "Tenancy Agreements for Tenancies of a Prescribed Class", "https://www.ontario.ca/laws/regulation/180009"),
    ("210906", "O. Reg. 906/21", "Form of Production Order", "https://www.ontario.ca/laws/regulation/210906"),
    ("260178", "O. Reg. 178/26", "Limits on Board's Review Powers", "https://www.ontario.ca/laws/regulation/260178"),
    ("260240", "O. Reg. 240/26", "Prescribed Period of Time", "https://www.ontario.ca/laws/regulation/260240"),
    ("260308", "O. Reg. 308/26", "Notice to End Tenancy for Non-Payment of Rent", "https://www.ontario.ca/laws/regulation/260308"),
]


def scrape_v2(url: str, api_key: str, retries: int = 3) -> dict:
    payload = json.dumps({
        "url": url,
        "formats": ["rawHtml", "markdown"],
        "onlyMainContent": False,
        "waitFor": 1500,
    }).encode("utf-8")
    for attempt in range(retries + 1):
        try:
            req = urllib.request.Request(
                "https://api.firecrawl.dev/v2/scrape",
                data=payload,
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json",
                },
            )
            with urllib.request.urlopen(req, timeout=180) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            if data.get("success") and data.get("data"):
                return data["data"]
            raise RuntimeError(f"Firecrawl unsuccessful: {str(data)[:300]}")
        except urllib.error.HTTPError as e:
            body = e.read().decode("utf-8", errors="ignore")[:300]
            if e.code == 429 and attempt < retries:
                wait_s = 15 * (attempt + 1)
                print(f"  429 rate-limit on {url}, sleeping {wait_s}s...", file=sys.stderr, flush=True)
                time.sleep(wait_s)
                continue
            if attempt == retries:
                raise RuntimeError(f"HTTP {e.code}: {body}") from e
            time.sleep(3 * (attempt + 1))
        except Exception as e:
            if attempt == retries:
                raise
            print(f"  retry {attempt+1} for {url}: {e}", file=sys.stderr, flush=True)
            time.sleep(3 * (attempt + 1))
    raise RuntimeError("unreachable")


def main() -> None:
    api_key = os.environ.get("FIRECRAWL_API_KEY", "").strip()
    if not api_key:
        sys.exit("FIRECRAWL_API_KEY not set")

    for slug, citation, title, url in INSTRUMENTS:
        html_path = RAW_DIR / f"{slug}.html"
        md_path = RAW_DIR / f"{slug}.md"
        if html_path.exists() and html_path.stat().st_size > 2000 and md_path.exists():
            print(f"[cached] {slug:10s} html={html_path.stat().st_size:9d} md={md_path.stat().st_size:8d}", flush=True)
            continue
        data = scrape_v2(url, api_key)
        html = data.get("rawHtml", "")
        md = data.get("markdown", "")
        html_path.write_text(html, encoding="utf-8")
        md_path.write_text(md, encoding="utf-8")
        print(f"[ok]     {slug:10s} html={len(html):9d} md={len(md):8d}  ({citation})", flush=True)
        time.sleep(2.5)


if __name__ == "__main__":
    main()
