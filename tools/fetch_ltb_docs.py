#!/usr/bin/env python3
"""Fetch LTB Rules of Procedure, Interpretation Guidelines, and Practice Directions directly from tribunalsontario.ca."""
import concurrent.futures
import re
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / "data" / "raw"
LTB_DIR = RAW_DIR / "ltb"
LTB_DIR.mkdir(parents=True, exist_ok=True)


def slugify(path: str) -> str:
    name = path.rsplit("/", 1)[-1]
    name = re.sub(r"\.html?$", "", name, flags=re.I)
    name = re.sub(r"[^a-zA-Z0-9]+", "_", name).strip("_").lower()
    return name


def download_one(rel_path: str) -> tuple[str, int]:
    url = "https://tribunalsontario.ca" + urllib.parse.quote(rel_path)
    if "/Interpretation Guidelines/" in rel_path:
        prefix = "guideline_"
    elif "/Practice Directions/" in rel_path or "/TO/" in rel_path:
        prefix = "pd_"
    elif "/Rules/" in rel_path:
        prefix = "rules_"
    else:
        prefix = "doc_"
    out = LTB_DIR / f"{prefix}{slugify(rel_path)}.html"
    if out.exists() and out.stat().st_size > 500:
        return out.name, out.stat().st_size
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        body = resp.read()
    out.write_bytes(body)
    return out.name, len(body)


def main() -> None:
    html = (RAW_DIR / "ltb_law_rules.html").read_text(encoding="utf-8", errors="ignore")
    rels = sorted(set(re.findall(r'href="(/documents/(?:ltb|TO)/[^"]+\.html)"', html, re.I)))
    print(f"Downloading {len(rels)} LTB HTML documents...")
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
        futs = {ex.submit(download_one, r): r for r in rels}
        for fut in concurrent.futures.as_completed(futs):
            r = futs[fut]
            try:
                name, sz = fut.result()
                print(f"  [ok] {name:65s} {sz:7d} B")
            except Exception as e:
                print(f"  [ERR] {r}: {e}")


if __name__ == "__main__":
    main()
