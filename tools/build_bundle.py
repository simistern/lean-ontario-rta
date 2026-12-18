#!/usr/bin/env python3
"""Verify verbatim quotes in Rules/Catalog.lean and build the self-contained zero-API-call web report bundle."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PARSED_DIR = ROOT / "data" / "parsed"
RESULTS_DIR = ROOT / "results"
WEB_DATA_DIR = ROOT / "web" / "data"
WEB_DATA_DIR.mkdir(parents=True, exist_ok=True)


def norm(s: str) -> str:
    s = s.lower().replace("\u2019", "'").replace("\u201c", '"').replace("\u201d", '"')
    s = re.sub(r"[^a-z0-9]+", " ", s).strip()
    return s


def parse_catalog_lean() -> list[dict]:
    src = (ROOT / "Rules" / "Catalog.lean").read_text(encoding="utf-8")
    # Extract each rule block between `{` and `}` inside `def catalog`
    m = re.search(r"def catalog : List RtaRule := \[(.*)\]\s*theorem", src, re.S)
    if not m:
        return []
    body = m.group(1)
    # Split on top-level rule starts `  {\n    id :=`
    chunks = re.split(r"\n  \{\n", "\n" + body)[1:]
    rules = []
    for ch in chunks:
        def get_str(field: str) -> str:
            fm = re.search(rf'\b{field}\s*:=\s*"((?:[^"\\]|\\.)*)"', ch)
            return fm.group(1).replace('\\"', '"') if fm else ""

        def get_kind() -> str:
            km = re.search(r"\bkind\s*:=\s*\.([a-zA-Z0-9_]+)", ch)
            return km.group(1) if km else ""

        conds = []
        cm = re.search(r"\bconditions\s*:=\s*\[(.*?)\]", ch, re.S)
        if cm:
            conds = re.findall(r'"((?:[^"\\]|\\.)*)"', cm.group(1))

        overrides = []
        for om in re.finditer(r'targetRuleId\s*:=\s*"([^"]+)",\s*relation\s*:=\s*\.([a-zA-Z0-9_]+)', ch):
            overrides.append({"targetRuleId": om.group(1), "relation": om.group(2)})

        rules.append({
            "id": get_str("id"),
            "instrument": get_str("instrument"),
            "provision": get_str("provision"),
            "formCode": get_str("formCode"),
            "kind": get_kind(),
            "summary": get_str("summary"),
            "conditions": conds,
            "overrides": overrides,
            "verbatimQuote": get_str("verbatimQuote"),
        })
    return rules


def main() -> None:
    instruments = json.loads((PARSED_DIR / "instruments.json").read_text(encoding="utf-8"))
    companions = json.loads((PARSED_DIR / "companions.json").read_text(encoding="utf-8"))
    forms = json.loads((PARSED_DIR / "forms.json").read_text(encoding="utf-8"))
    summary = json.loads((RESULTS_DIR / "summary.json").read_text(encoding="utf-8"))
    faults = json.loads((RESULTS_DIR / "faults.json").read_text(encoding="utf-8"))

    # Build normalized full-text lookup per instrument citation for verbatim quote verification
    inst_full_norm = {}
    for inst in instruments:
        joined = inst["title"] + " " + " ".join(s["fullText"] for s in inst["sections"])
        inst_full_norm[inst["citation"]] = norm(joined)

    rules = parse_catalog_lean()
    verified_quotes = 0
    for r in rules:
        q = r["verbatimQuote"]
        # Handle "..." ellipsis in quotes by checking each segment
        segs = [norm(seg) for seg in q.split("...") if norm(seg)]
        haystack = inst_full_norm.get(r["instrument"], "")
        ok = bool(segs) and all(seg in haystack for seg in segs)
        r["quoteVerified"] = ok
        if ok:
            verified_quotes += 1
        else:
            print(f"[WARN] Quote mismatch in {r['id']} ({r['instrument']}): {q[:80]}")

    print(f"Rules catalog: {len(rules)} rules, {verified_quotes}/{len(rules)} verbatim quotes mechanically verified against e-Laws")

    # Compact sections list for instant zero-API-call client-side search & Q&A
    sections_flat = []
    supplements = []
    for inst in instruments:
        for s in inst["sections"] + inst.get("supplements", []):
            target = sections_flat if "ctx" in s else supplements
            target.append({
                "instrument": inst["citation"],
                "slug": inst["slug"],
                "kind": inst["kind"],
                "url": inst["url"] + ("#" + s["anchor"] if s.get("anchor") else ""),
                "ctx": s.get("ctx", ""),
                "label": s["label"],
                "headnote": s["headnote"],
                "repealed": s.get("repealed", False) or bool(re.match(
                    r"^\d+(?:-\d+|\., \d+\.) (?:Omitted|Revoked)\b", s["fullText"]
                )),
                "notInForce": s.get("notInForce", False),
                "subCount": len(s.get("subs", [])),
                "text": s["fullText"],
                **({"pendingText": s["pendingText"]} if "pendingText" in s else {}),
            })

    # Compact companion summaries (guidelines & practice directions)
    companions_compact = []
    for doc in companions:
        text = "\n\n".join(f"## {c['heading']}\n{c['text']}" for c in doc["chunks"])
        companions_compact.append({
            "slug": doc["slug"],
            "kind": doc["kind"],
            "title": doc["title"],
            "citedRtaSections": doc["citedRtaSections"],
            "excerpt": text[:2400],
            "chunkCount": len(doc["chunks"]),
        })

    bundle = {
        "generatedAt": "2026-12-14",
        "elawsCurrencyDate": "2026-11-27",
        "leanToolchain": "leanprover/lean4:v4.23.0",
        "summary": summary,
        "faults": faults,
        "rules": rules,
        "forms": forms,
        "companions": companions_compact,
        "sections": sections_flat,
        "supplements": supplements,
    }

    out_json = json.dumps(bundle, separators=(",", ":"))
    (RESULTS_DIR / "report-bundle.json").write_text(out_json, encoding="utf-8")
    (WEB_DATA_DIR / "report-bundle.json").write_text(out_json, encoding="utf-8")
    print(f"Wrote report-bundle.json: {len(out_json) / 1024:.1f} KiB ({len(sections_flat)} sections, {len(companions_compact)} LTB docs, {len(forms)} forms, {len(rules)} typed rules)")


if __name__ == "__main__":
    main()
