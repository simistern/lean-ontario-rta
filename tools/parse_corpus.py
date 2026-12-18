#!/usr/bin/env python3
"""Parse Ontario e-Laws HTML (RTA + 8 regulations) and Tribunals Ontario LTB docs into structured JSON."""
import json
import re
from pathlib import Path
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / "data" / "raw"
LTB_DIR = RAW_DIR / "ltb"
PARSED_DIR = ROOT / "data" / "parsed"
PARSED_DIR.mkdir(parents=True, exist_ok=True)

ELAWS_META = [
    ("06r17", "Rta2006", "S.O. 2006, c. 17", "Residential Tenancies Act, 2006", "statute", "https://www.ontario.ca/laws/statute/06r17"),
    ("060516", "Reg516_06", "O. Reg. 516/06", "General", "regulation", "https://www.ontario.ca/laws/regulation/060516"),
    ("060517", "Reg517_06", "O. Reg. 517/06", "Maintenance Standards", "regulation", "https://www.ontario.ca/laws/regulation/060517"),
    ("100394", "Reg394_10", "O. Reg. 394/10", "Suite Meters and Apportionment of Utility Costs", "regulation", "https://www.ontario.ca/laws/regulation/100394"),
    ("180009", "Reg9_18", "O. Reg. 9/18", "Tenancy Agreements for Tenancies of a Prescribed Class", "regulation", "https://www.ontario.ca/laws/regulation/180009"),
    ("210906", "Reg906_21", "O. Reg. 906/21", "Form of Production Order", "regulation", "https://www.ontario.ca/laws/regulation/210906"),
    ("260178", "Reg178_26", "O. Reg. 178/26", "Limits on Board's Review Powers", "regulation", "https://www.ontario.ca/laws/regulation/260178"),
    ("260240", "Reg240_26", "O. Reg. 240/26", "Prescribed Period of Time", "regulation", "https://www.ontario.ca/laws/regulation/260240"),
    ("260308", "Reg308_26", "O. Reg. 308/26", "Notice to End Tenancy for Non-Payment of Rent", "regulation", "https://www.ontario.ca/laws/regulation/260308"),
]

SEC_NUM_RE = r"\d+(?:\.\d+)*"

# Patterns for cross-references in Ontario statutory text
RE_OF_THE_ACT = re.compile(
    rf"\b(?:section|subsection|clause|subclause|paragraph)s?\s+({SEC_NUM_RE})(?:[^.;\n]{{0,55}}?)\s+of\s+the\s+Act\b",
    re.I,
)
RE_OTHER_ACT_REF = re.compile(
    rf"\b(?:section|subsection|clause|subclause|paragraph)s?\s+({SEC_NUM_RE})(?:[^.;\n]{{0,55}}?)\s+of\s+the\s+([A-Z][A-Za-z0-9,\s\-’']+?(?:Act(?:,\s*\d{{4}})?|Code(?:\s*\(Canada\))?|Regulation\s+\d+/\d+))",
)
RE_INTERNAL_SINGLE = re.compile(
    rf"\b(?:section|subsection|clause|subclause)\s+({SEC_NUM_RE})(?:\s*\([^)]+\))*(?!\s+of\s+(?:the|that|an|any|another)\s)",
    re.I,
)
RE_OREG = re.compile(r"\b(?:Ontario\s+Regulation|O\.\s*Reg\.)\s+(\d+/\d+)\b")
RE_NAMED_ACT = re.compile(
    r"\bthe\s+([A-Z][A-Za-z0-9\-’']+(?:\s+(?:[A-Z][A-Za-z0-9\-’']+|of|and|for|the|to|in|on|under|with|by)){0,8}\s+(?:Act(?:,\s*\d{4})?|Code))\b"
)
RE_LTB_RULE_REF = re.compile(r"\bRule\s+(\d+(?:\.\d+)*)\b")


def clean_text(s: str) -> str:
    s = s.replace("\xa0", " ").replace("\u2009", " ").replace("\u2019", "'")
    s = re.sub(r"\s+", " ", s).strip()
    return s


def extract_refs(text: str, is_rta: bool, is_ltb_rule: bool = False) -> tuple[list[str], list[str], list[str]]:
    """Return (internal_refs, act_refs, external_refs) found in text."""
    internal: list[str] = []
    act_refs: list[str] = []
    external: list[str] = []

    # Strip amendment citations like "2006, c. 17, s. 59 (1)" at end of paragraph
    body = re.sub(r"\b\d{4},\s*c\.\s*\d+[^.]*\.?", "", text)
    body = re.sub(r"\bO\.\s*Reg\.\s*\d+/\d+,\s*s\.\s*[\d.()\s]+\.?", "", body)

    # 1. Explicit "section X of the Act"
    for m in RE_OF_THE_ACT.finditer(body):
        sec = m.group(1)
        if is_rta:
            internal.append(sec)
        else:
            act_refs.append(sec)

    # Remove matched "of the Act" and "of the <Other Act>" spans before internal scan
    masked = RE_OF_THE_ACT.sub(" ", body)

    # 2. Explicit "section X of the <Other Act>"
    for m in RE_OTHER_ACT_REF.finditer(masked):
        name = clean_text(m.group(2)).rstrip(",.;:")
        if name.lower() in ("act", "residential tenancies act, 2006"):
            if is_rta:
                internal.append(m.group(1))
            else:
                act_refs.append(m.group(1))
        else:
            external.append(name)
    masked = RE_OTHER_ACT_REF.sub(" ", masked)

    # 3. Internal section refs (in RTA/regulations) or Rule refs (in LTB Rules)
    if is_ltb_rule:
        for m in RE_LTB_RULE_REF.finditer(masked):
            internal.append(m.group(1))
        for m in RE_INTERNAL_SINGLE.finditer(masked):
            # In LTB Rules, bare "section X" usually refers to the RTA
            if "RTA" in text or "Act" in text or int(m.group(1).split(".")[0]) <= 250:
                act_refs.append(m.group(1))
    else:
        for m in RE_INTERNAL_SINGLE.finditer(masked):
            sec = m.group(1)
            # Exclude bare subsection numbers like "subsection (2)" — regex already requires digit
            internal.append(sec)

    # 4. External named Acts and O. Regs
    for m in RE_OREG.finditer(body):
        external.append(f"O. Reg. {m.group(1)}")
    for m in RE_NAMED_ACT.finditer(body):
        name = clean_text(m.group(1)).rstrip(",.;:")
        if len(name) > 5 and name not in ("Act", "the Act"):
            external.append(name)

    return internal, act_refs, external


def parse_elaws(slug: str, lean_mod: str, citation: str, title: str, kind: str, url: str) -> dict:
    html = (RAW_DIR / f"{slug}.html").read_text(encoding="utf-8", errors="ignore")
    soup = BeautifulSoup(html, "html.parser")

    # Find main law body (skip TOC elements)
    is_rta = slug == "06r17"
    current_ctx = "body"
    current_part_title = ""
    pending_headnote = ""
    sections: list[dict] = []
    supplements: list[dict] = []
    defs: list[str] = []
    cur_sec: dict | None = None

    # Extract currency / consolidation period
    full_text_top = clean_text(soup.get_text(" ", strip=True)[:3000])
    consol_m = re.search(r"Consolidation period:\s*([^\n]+?)(?:Last amendment|No amendments|This is)", full_text_top)
    consolidation_period = consol_m.group(1).strip() if consol_m else "Current to November 27, 2026"

    # Collect all law content paragraphs in document order
    # Ontario regulations append "-e" to English classes (e.g. subsection-e, firstdef-e)
    relevant_base = {
        "partnum", "heading1", "headingx", "headnote",
        "section", "subsection", "paragraph", "subpara",
        "clause", "subclause", "subsubpara", "subsubclause",
        "definition", "firstdef", "defclause", "defsubclause", "parawindt2", "schedule",
        "equation", "equationind1", "equationind2", "table",
    }

    for el in soup.find_all(["p", "div", "h2", "h3", "h4"]):
        cls_list = el.get("class") or []
        if any(c.startswith("TOC") for c in cls_list):
            continue
        matched_raw = None
        matched_base = None
        not_in_force = False
        for c in cls_list:
            c_norm = c[:-2] if c.endswith("-e") else c
            nif = False
            if c_norm.startswith("Y") and c_norm[1:] in relevant_base:
                nif = True
                c_norm = c_norm[1:]
            elif c_norm.startswith("S") and c_norm[1:] in relevant_base:
                c_norm = c_norm[1:]
            if c_norm in relevant_base:
                matched_raw = c
                matched_base = c_norm
                not_in_force = nif
                break
        if not matched_base:
            continue
        txt = clean_text(el.get_text(" ", strip=True))
        if not txt:
            continue

        # Keep the wording and punctuation of the published paragraphs. Joining
        # inline tags with spaces would add spaces before commas and periods.
        printed = " ".join(el.get_text().split())
        base_cls = matched_base

        if base_cls == "partnum":
            pm = re.match(r"^(part\s+[ivxlcdm]+(?:\.\d+)?)\b(.*)$", txt, re.I)
            if pm:
                current_ctx = pm.group(1).upper().replace(" ", "_")
                current_part_title = txt
            else:
                current_ctx = txt.upper()[:30]
                current_part_title = txt
            continue

        if base_cls == "schedule":
            current_ctx = "SCHEDULE"
            # The schedule follows the last section, but is a separate source.
            rows = []
            for table in el.find_all_next("table"):
                title_el = table.find_previous("p", class_="headingx-e")
                if title_el:
                    rows.append(" ".join(title_el.get_text().split()))
                for row in table.find_all("tr"):
                    rows.append(" | ".join(" ".join(cell.get_text().split()) for cell in row.find_all(["td", "th"])))
            anchor = el.find("a", attrs={"name": True})
            supplements.append({
                "label": "Schedule", "headnote": printed.removeprefix("Schedule").strip(),
                "anchor": anchor["name"] if anchor else "", "fullText": "\n".join(rows),
            })
            continue

        if base_cls == "headnote":
            pending_headnote = txt
            continue

        if base_cls in ("heading1", "headingx"):
            continue

        if base_cls == "section":
            # Parse leading section label: e.g. "12.1 (1) ..." or "48.1 ..." or "1. ..."
            sm = re.match(rf"^({SEC_NUM_RE})\.?\s+(.*)$", txt)
            if sm:
                label = sm.group(1)
                rest = sm.group(2)
                is_repealed = bool(re.match(r"^(?:\(\d+\)\s*)?(?:Repealed|Revoked|Omitted)\b", rest, re.I))
                cur_sec = {
                    "ctx": current_ctx,
                    "partTitle": current_part_title,
                    "label": label,
                    "headnote": pending_headnote,
                    "repealed": is_repealed,
                    "notInForce": not_in_force,
                    "subs": [],
                    "text": [txt],
                    "published": [printed],
                    "pending": [],
                }
                anchor = el.find("a", attrs={"name": True})
                if anchor:
                    cur_sec["anchor"] = anchor["name"]
                pending_headnote = ""
                # Check if section starts with subsection (1)
                ssm = re.match(r"^\((\d+(?:\.\d+)?)\)", rest)
                if ssm:
                    cur_sec["subs"].append(f"ss:({ssm.group(1)})")
                sections.append(cur_sec)
            elif cur_sec is not None:
                cur_sec["text"].append(txt)
                # Some revoked ranges have a composite label, e.g. "54., 54."
                # Do not append that label to the preceding active section.
                revoked = re.match(r"^(\d+).*?\b(?:Revoked|Omitted|Repealed)\b", printed, re.I)
                if revoked:
                    supplements.append({"label": revoked[1], "headnote": "", "fullText": printed, "repealed": True})
                else:
                    cur_sec["published"].append(printed)
            continue

        if cur_sec is None:
            continue

        # Y paragraphs are unproclaimed amendments. A whole Y section has
        # its own notInForce flag. Mixed sections need two separate texts.
        field = "pending" if not_in_force and not cur_sec["notInForce"] else "published"
        if current_ctx != "SCHEDULE":
            cur_sec[field].append(printed)
        if base_cls in ("defsubclause", "parawindt2"):
            continue
        cur_sec["text"].append(txt)
        if base_cls == "subsection":
            m = re.match(r"^\(([^)]+)\)", txt)
            if m:
                cur_sec["subs"].append(f"ss:({m.group(1)})")
        elif base_cls in ("paragraph", "clause"):
            m = re.match(r"^(?:\(([^)]+)\)|(\d+)\.)", txt)
            if m:
                tok = m.group(1) or m.group(2)
                cur_sec["subs"].append(f"p:{tok}")
        elif base_cls == "subpara":
            m = re.match(r"^(?:\(([^)]+)\)|([ivxlcdm]+)\.)", txt, re.I)
            if m:
                tok = m.group(1) or m.group(2)
                cur_sec["subs"].append(f"sp:{tok}")
        elif base_cls in ("subclause", "subsubpara", "subsubclause"):
            m = re.match(r"^(?:\(([^)]+)\)|([a-z0-9]+)\.)", txt, re.I)
            if m:
                tok = m.group(1) or m.group(2)
                cur_sec["subs"].append(f"cl:{tok}")
        elif base_cls in ("definition", "firstdef"):
            dm = re.match(r'^[“"]([^”"]+)[”"]', txt)
            if dm:
                term = clean_text(dm.group(1))
                cur_sec["subs"].append(f"def:{term}")
                if term not in defs:
                    defs.append(term)

    # Extract cross-references per section
    internal_refs: list[list[str]] = []
    act_refs: list[list[str]] = []
    external_refs: list[list[str]] = []

    for sec in sections:
        joined = "\n".join(sec["text"])
        # Keep structural references tied to the original model input.
        sec["fullText"] = "\n".join(sec.pop("published"))
        pending = sec.pop("pending")
        if pending:
            sec["pendingText"] = "\n".join(pending)
        del sec["text"]
        site = f"{sec['ctx']}:{sec['label']}"
        irefs, arefs, erefs = extract_refs(joined, is_rta=is_rta)
        for r in irefs:
            internal_refs.append([site, r])
        for r in arefs:
            act_refs.append([site, r])
        for r in erefs:
            external_refs.append([site, r])

    return {
        "slug": slug,
        "leanModule": lean_mod,
        "citation": citation,
        "title": title,
        "kind": kind,
        "url": url,
        "consolidationPeriod": consolidation_period,
        "sections": sections,
        **({"supplements": supplements} if supplements else {}),
        "defs": defs,
        "internalRefs": internal_refs,
        "actRefs": act_refs,
        "externalRefs": external_refs,
    }


def parse_ltb_rules() -> dict:
    html = (LTB_DIR / "rules_ltb_rules_of_procedure.html").read_text(encoding="utf-8", errors="ignore")
    soup = BeautifulSoup(html, "html.parser")
    sections: list[dict] = []
    defs: list[str] = []
    current_rule = "RULE_1"
    current_rule_title = "Rule 1"
    pending_headnote = ""
    cur_sec: dict | None = None

    for el in soup.find_all(["h2", "h3", "p", "li"]):
        txt = clean_text(el.get_text(" ", strip=True))
        if not txt:
            continue
        if el.name == "h2":
            rm = re.match(r"^Rule\s+(\d+(?:\.\d+)?)\b(.*)$", txt, re.I)
            if rm:
                current_rule = f"RULE_{rm.group(1)}"
                current_rule_title = txt
                # Also add top-level Rule number as a section label so "Rule 19" resolves
                cur_sec = {
                    "ctx": current_rule,
                    "partTitle": current_rule_title,
                    "label": rm.group(1),
                    "headnote": txt,
                    "repealed": False,
                    "notInForce": False,
                    "subs": [],
                    "text": [txt],
                }
                sections.append(cur_sec)
            continue
        if el.name == "h3":
            sm = re.match(rf"^({SEC_NUM_RE})\b(.*)$", txt)
            if sm:
                label = sm.group(1)
                cur_sec = {
                    "ctx": current_rule,
                    "partTitle": current_rule_title,
                    "label": label,
                    "headnote": pending_headnote or sm.group(2).strip(),
                    "repealed": False,
                    "notInForce": False,
                    "subs": [],
                    "text": [txt],
                }
                sections.append(cur_sec)
            else:
                pending_headnote = txt
            continue
        if cur_sec is not None:
            cur_sec["text"].append(txt)
            dm = re.match(r'^[“"]([^”"]+)[”"]\s+means\b', txt)
            if dm:
                term = clean_text(dm.group(1))
                if term not in defs:
                    defs.append(term)

    internal_refs: list[list[str]] = []
    act_refs: list[list[str]] = []
    external_refs: list[list[str]] = []
    for sec in sections:
        joined = "\n".join(sec["text"])
        sec["fullText"] = joined
        del sec["text"]
        site = f"{sec['ctx']}:{sec['label']}"
        irefs, arefs, erefs = extract_refs(joined, is_rta=False, is_ltb_rule=True)
        for r in irefs:
            internal_refs.append([site, r])
        for r in arefs:
            act_refs.append([site, r])
        for r in erefs:
            external_refs.append([site, r])

    return {
        "slug": "ltb_rules",
        "leanModule": "LtbRules",
        "citation": "LTB Rules of Procedure",
        "title": "Landlord and Tenant Board Rules of Procedure",
        "kind": "rules",
        "url": "https://tribunalsontario.ca/documents/ltb/Rules/LTB-Rules_of_Procedure.html",
        "consolidationPeriod": "Updated September 21, 2026",
        "sections": sections,
        "defs": defs,
        "internalRefs": internal_refs,
        "actRefs": act_refs,
        "externalRefs": external_refs,
    }


def parse_ltb_companions() -> list[dict]:
    docs: list[dict] = []
    for path in sorted(LTB_DIR.glob("*.html")):
        if path.name.startswith("rules_"):
            continue
        soup = BeautifulSoup(path.read_text(encoding="utf-8", errors="ignore"), "html.parser")
        h1 = soup.find("h1")
        title = clean_text(h1.get_text(" ", strip=True)) if h1 else path.stem
        kind = "guideline" if path.name.startswith("guideline_") else "practice_direction"
        chunks: list[dict] = []
        cur_heading = title
        cur_lines: list[str] = []
        for el in soup.find_all(["h2", "h3", "p", "li"]):
            t = clean_text(el.get_text(" ", strip=True))
            if not t:
                continue
            if el.name in ("h2", "h3"):
                if cur_lines:
                    chunks.append({"heading": cur_heading, "text": "\n".join(cur_lines)})
                    cur_lines = []
                cur_heading = t
            else:
                cur_lines.append(t)
        if cur_lines:
            chunks.append({"heading": cur_heading, "text": "\n".join(cur_lines)})
        full = "\n".join(c["text"] for c in chunks)
        rta_cites = sorted(set(re.findall(rf"\b(?:section|subsection|s\.)\s+({SEC_NUM_RE})\b", full, re.I)))
        docs.append({
            "slug": path.stem,
            "kind": kind,
            "title": title,
            "chunks": chunks,
            "citedRtaSections": rta_cites[:80],
        })
    return docs


def parse_ltb_forms() -> list[dict]:
    html = (RAW_DIR / "ltb_forms.html").read_text(encoding="utf-8", errors="ignore")
    soup = BeautifulSoup(html, "html.parser")
    forms: list[dict] = []
    seen: set[str] = set()
    for tr in soup.find_all("tr"):
        tds = tr.find_all("td")
        if not tds:
            continue
        first = clean_text(tds[0].get_text(" ", strip=True))
        m = re.match(r"^(?:Form\s+)?([NLTAC]\d+[A-Z]?)\b[:\-\s]*(.*)$", first)
        if not m:
            # Also match "Notice to ... (N4)"
            m2 = re.search(r"\b([NLTAC]\d+[A-Z]?)\b", first)
            if not m2:
                continue
            code = m2.group(1)
            name = first
        else:
            code = m.group(1)
            name = first
        if code in seen:
            continue
        seen.add(code)
        pdf_link = ""
        for a in tr.find_all("a", href=True):
            if ".pdf" in a["href"].lower():
                href = a["href"]
                pdf_link = href if href.startswith("http") else "https://tribunalsontario.ca" + href
                break
        forms.append({"code": code, "name": name, "pdfUrl": pdf_link})
    # Always include the Standard Form of Lease (2229E)
    forms.append({
        "code": "2229E",
        "name": "Residential Tenancy Agreement (Standard Form of Lease) — O. Reg. 9/18",
        "pdfUrl": "https://www.ontario.ca/page/guide-ontarios-standard-lease",
    })
    return forms


def main() -> None:
    instruments: list[dict] = []
    for meta in ELAWS_META:
        inst = parse_elaws(*meta)
        instruments.append(inst)
        print(
            f"[elaws] {inst['citation']:16s} sections={len(inst['sections']):4d} "
            f"defs={len(inst['defs']):3d} irefs={len(inst['internalRefs']):4d} "
            f"arefs={len(inst['actRefs']):4d} erefs={len(inst['externalRefs']):4d}"
        )

    ltb_rules = parse_ltb_rules()
    instruments.append(ltb_rules)
    print(
        f"[rules] {ltb_rules['citation']:16s} sections={len(ltb_rules['sections']):4d} "
        f"defs={len(ltb_rules['defs']):3d} irefs={len(ltb_rules['internalRefs']):4d} "
        f"arefs={len(ltb_rules['actRefs']):4d} erefs={len(ltb_rules['externalRefs']):4d}"
    )

    companions = parse_ltb_companions()
    forms = parse_ltb_forms()
    print(f"[ltb]   companions={len(companions)} (guidelines + practice directions), forms={len(forms)}")

    (PARSED_DIR / "instruments.json").write_text(json.dumps(instruments, indent=2), encoding="utf-8")
    (PARSED_DIR / "companions.json").write_text(json.dumps(companions, indent=2), encoding="utf-8")
    (PARSED_DIR / "forms.json").write_text(json.dumps(forms, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
