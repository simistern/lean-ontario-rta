# Lean Ontario RTA

A Lean 4 formalization of Ontario’s **Residential Tenancies Act, 2006** (`S.O. 2006, c. 17`), all **8 regulations** under the Act, and the **Landlord and Tenant Board (LTB) Rules of Procedure**, paired with [Ontario RTA](https://ontario-rta.codes/). The site matches common questions to statutory passages and links to Ontario e-Laws. Visitors can open a separate plain-language explanation, check a notice or rent increase, browse the law and search Board decisions.

Inspired by [`richardsondx/lean-canadian-law`](https://github.com/richardsondx/lean-canadian-law) and [`lexifina/lean-us-law`](https://github.com/lexifina/lean-us-law). Core Lean 4 (`v4.23.0`) only — no Mathlib.

## What Is Formalized

Consolidated from official Ontario e-Laws (currency date **November 27, 2026**, including Bill 60 / `2025, c. 14, Sched. 12` and Bill 97 amendments effective September 21, 2026) and Tribunals Ontario:

| Layer | Coverage |
|---|---|
| **Formal Instruments (Lean 4 `Gen/`)** | 10 instruments: RTA 2006 (`S.O. 2006, c. 17`), `O. Reg. 516/06` (General), `517/06` (Maintenance Standards), `394/10` (Suite Meters), `9/18` (Standard Lease), `906/21` (Production Order), `178/26` (Review Powers), `240/26` (Prescribed Period), `308/26` (N4 Form), and `LTB Rules of Procedure` |
| **Structural Counts** | **725 sections** (714 live, 11 repealed/omitted, 1 not-yet-in-force), **3,138 subdivisions**, **96 defined terms** |
| **Kernel-Checked Cross-References** | **1,329 references** checked via `by decide` (790 internal, 225 regulation/rule → RTA `"of the Act"` refs, 314 external statute/reg refs) |
| **Typed Operational Rules (`Rules/`)** | **27 typed `RtaRule` entries** (100% verbatim-quote-verified against official e-Laws HTML, kernel-proved override resolution & unique IDs) + executable Lean 4 validators & 12 kernel-proved theorems for N4/N5/N6/N7/N8/N12/N13 notices, rent increases, s. 5 / s. 6.1 exemptions, right of entry (ss. 26–27), and LTB review requests (s. 209(3) + O. Reg. 178/26) |
| **Companion LTB Corpus** | 20 LTB Interpretation Guidelines, 9 Practice Directions, and 36 statutory forms (including Standard Form of Lease `2229E`) |

### Kernel-Proved Structural Findings (`results/summary.json`, `results/faults.json`)

- **Act-family cross-reference faults** (regulations & LTB Rules citing `"section X of the Act"`): **0**
- **Duplicate section numbers** within the same Part/Rule context: **0**
- **References to repealed/omitted sections**: **1** (`O. Reg. 9/18` s. 1 → omitted s. 6)
- **Unresolved internal-tagged references**: **24** (primarily compound regulation citations referencing enabling-Act sections without repeating `"of the Act"`)

## Quick Start

### 1. Run the site locally

No API keys and no Node build step required. All Q&A, scenario checks, Lean proof tables, and statutory/LTB corpus browsing run 100% locally from `web/data/report-bundle.json`.

```bash
python3 web/server.py
# Open http://127.0.0.1:8787
```

Under **More → Board decisions**, you can search these sources.
- **Ontario Open Data Catalogue (Final LTB Orders)**: works out of the box via Ontario's public CKAN API — **no API key needed**.
- **CanLII (`onltb`)**: optionally enter a free [CanLII API key](https://github.com/canlii/API_documentation/blob/master/EN.md) in the browser UI.
- **Firecrawl**: optionally enter a [Firecrawl](https://firecrawl.dev) API key to fetch full Markdown decision text from CanLII/Tribunals Ontario URLs.

### 2. Verify All Lean 4 Proofs Locally

```bash
# Install Lean 4.23.0 via elan if not already installed
lake build
```

All 22 Lake build jobs (`OnRta`, all 10 `Gen.*` modules, `Rules.Catalog`, and `Rules.Operational`) compile with zero `sorry` in under a minute.

### 3. Rebuild From Source Data

```bash
python3 tools/parse_corpus.py
python3 tools/generate_lean.py
lake build
python3 tools/build_bundle.py
```

## Production and question storage

Run `npm ci` and `npm test` to check answers and the submission API. Vercel builds the site with `npm run build`. Local and preview builds exclude both question logging and Vercel Web Analytics.

The production build adds Vercel Web Analytics. The question event includes only whether the visitor typed the question or chose an example. The question text stays out of analytics and URLs. A separate same-origin POST to `/api/questions` records the text, source, timestamp and a random submission ID. Browsing and typing alone do not create a row. The endpoint has no read method.

Answers work even if the connection fails. Retries use the same submission ID to prevent duplicate rows. Unsent text stays in memory and disappears when the visitor closes the page. A failed connection or rate limit can prevent a submission from reaching storage.

Postgres runs in the private Railway project `toronto-rta-questions`. For a new instance, run `db/questions.sql` as owner, create a dedicated writer and apply the grants in that file. Set `QUESTION_DATABASE_URL` in Vercel production to the writer’s connection string. For the Railway TCP proxy, set `QUESTION_DATABASE_CA` to the base64-encoded public root certificate of that database. The function verifies the certificate against the internal service name. Keep both variables server-side.

To review questions, open the Postgres service in Railway and select **Data → questions**. Only give database access to people who should see the original text.

## Repository Structure

```text
OnRta/               Core Lean 4 types and kernel-checkable fault predicates
  Basic.lean         Section, Instr, internalFaults, actRefFaults, externalFaults, duplicateSections
  Index.lean         Generated canonical RTA section labels & known external statutes
  Rules.lean         Typed operational rule schema (RuleKind, OverrideEdge, Quantity, RtaRule)
Gen/                 Auto-generated Lean 4 structural modules + `by decide` proofs (10 instruments)
Rules/               Typed operational RTA rules layer
  Operational.lean   Executable Lean 4 checks + 12 kernel-proved legal invariant theorems
  Catalog.lean       27 typed RtaRule records with override edges & verbatim e-Laws quotes
results/             Machine-readable verification reports (summary.json, faults.json, report-bundle.json)
tools/               Fetchers, e-Laws/LTB HTML parser, Lean generator, quote verifier & bundle builder
web/                 Site and optional local case search server
```

## Disclaimer

This repository is an open-source technical formalization for research and verification purposes. It is **not legal advice**. Always verify against the official [Ontario e-Laws](https://www.ontario.ca/laws/statute/06r17) and [Tribunals Ontario](https://tribunalsontario.ca/ltb/) publications or consult a licensed Ontario legal professional.

## License

MIT — see [LICENSE](LICENSE). Statutory text is reproduced under the Government of Ontario’s open reproduction terms for public legislation.
