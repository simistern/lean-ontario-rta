/* Lean Ontario RTA — Zero-API-Call Local Frontend + Optional Open Data / CanLII / Firecrawl */

let BUNDLE = null;

const STOPWORDS = new Set([
  "the","a","an","is","are","was","were","be","been","to","of","in","on","for","with",
  "at","by","from","or","and","if","do","does","did","can","could","should","would","my",
  "i","me","you","your","we","they","it","this","that","what","when","where","how","much",
  "many","about","under","does","have","has","had","into","ontario","rta","tenant","landlord"
]);

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function tokenize(q) {
  return (q.toLowerCase().match(/[a-z0-9]+(?:\.[0-9]+)*/g) || [])
    .filter(t => t.length > 1 && !STOPWORDS.has(t));
}

async function init() {
  const res = await fetch("data/report-bundle.json");
  BUNDLE = await res.json();
  renderProofsTab();
  renderCorpusTab();
  wireTabs();
  wireQA();
  wireChecks();
  wireCaseLaw();
  // Run initial sample question so the page feels alive immediately
  document.getElementById("qa-input").value = "Does 120 days notice waive N12 compensation?";
  runQA();
}

function wireTabs() {
  const buttons = document.querySelectorAll("#nav-tabs button");
  buttons.forEach(btn => {
    btn.addEventListener("click", () => {
      buttons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      document.querySelectorAll(".panel").forEach(p => p.classList.remove("active"));
      document.getElementById("tab-" + btn.dataset.tab).classList.add("active");
    });
  });
}

/* ======================== TAB 1: ZERO-API Q&A ======================== */

function scoreText(text, tokens, rawQ) {
  const low = text.toLowerCase();
  let score = 0;
  for (const t of tokens) {
    if (low.includes(t)) {
      score += 3;
      // Bonus for whole-word match
      if (new RegExp(`\\b${t.replace(/\./g, "\\.")}\\b`).test(low)) score += 2;
    }
  }
  // Exact citation boost (e.g. "48.1", "n12", "517/06", "178/26")
  const cites = rawQ.toLowerCase().match(/\b(?:n\d+|l\d+|t\d+|2229e|\d+\/\d+|\d+\.\d+)\b/g) || [];
  for (const c of cites) {
    if (low.includes(c)) score += 12;
  }
  return score;
}

function runQA() {
  if (!BUNDLE) return;
  const rawQ = document.getElementById("qa-input").value.trim();
  const out = document.getElementById("qa-output");
  if (!rawQ) {
    out.innerHTML = "";
    return;
  }
  const tokens = tokenize(rawQ);

  // 1. Score Lean-verified operational rules
  const rankedRules = BUNDLE.rules
    .map(r => {
      const hay = `${r.id} ${r.instrument} ${r.provision} ${r.formCode} ${r.summary} ${r.conditions.join(" ")} ${r.verbatimQuote}`;
      return { r, score: scoreText(hay, tokens, rawQ) };
    })
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  // 2. Score statutory & regulation sections
  const rankedSections = BUNDLE.sections
    .map(s => {
      const hay = `${s.instrument} s. ${s.label} ${s.headnote} ${s.text.slice(0, 1400)}`;
      let sc = scoreText(hay, tokens, rawQ);
      // Direct section number match boost
      if (new RegExp(`\\b(?:s\\.?|section|rule)\\s*${s.label.replace(/\./g, "\\.")}\\b`, "i").test(rawQ)) {
        sc += 25;
      }
      return { s, score: sc };
    })
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);

  // 3. Score LTB Interpretation Guidelines & Practice Directions
  const rankedDocs = BUNDLE.companions
    .map(d => ({ d, score: scoreText(`${d.title} ${d.excerpt}`, tokens, rawQ) }))
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);

  // 4. Score Forms
  const rankedForms = BUNDLE.forms
    .map(f => ({ f, score: scoreText(`${f.code} ${f.name}`, tokens, rawQ) }))
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  let html = "";

  if (rankedRules.length > 0) {
    html += `<div class="answer-box"><h3>Verified Lean Operational Rules Answer (Zero API Calls)</h3>`;
    for (const { r } of rankedRules) {
      const ov = r.overrides.length
        ? `<div class="muted" style="margin-top:4px;">Overrides / Links: ${r.overrides.map(o => `<code>${esc(o.relation)} → ${esc(o.targetRuleId)}</code>`).join(", ")}</div>`
        : "";
      html += `
        <div style="margin-top:10px;">
          <strong>${esc(r.instrument)} ${esc(r.provision)}</strong>
          ${r.formCode ? `<span class="badge accent" style="margin-left:6px;">Form ${esc(r.formCode)}</span>` : ""}
          ${r.quoteVerified ? `<span class="badge ok" style="margin-left:6px;">e-Laws Quote Verified</span>` : ""}
          <p style="margin:6px 0 4px;">${esc(r.summary)}</p>
          <div class="quote">“${esc(r.verbatimQuote)}”</div>
          ${ov}
        </div>
      `;
    }
    html += `</div>`;
  } else if (rankedSections.length === 0) {
    html += `<div class="verdict warn">No direct match found in the local report bundle. Try specific terms like <code>N4</code>, <code>N12</code>, <code>rent increase</code>, <code>s. 48.1</code>, <code>entry</code>, or <code>review</code>.</div>`;
  }

  if (rankedSections.length > 0) {
    html += `<h3>Matching Statutory, Regulation &amp; LTB Rule Provisions</h3>`;
    for (const { s } of rankedSections) {
      html += `
        <div class="result-item">
          <div>
            <strong>${esc(s.instrument)} — s. ${esc(s.label)}</strong>
            ${s.headnote ? `<span class="muted"> · ${esc(s.headnote)}</span>` : ""}
            ${s.repealed ? `<span class="badge">Repealed</span>` : ""}
            <a href="${esc(s.url)}" target="_blank" rel="noopener" style="float:right;font-size:0.8rem;">Official Source ↗</a>
          </div>
          <p style="margin:6px 0 0;font-size:0.88rem;">${esc(s.text.slice(0, 520))}${s.text.length > 520 ? "…" : ""}</p>
        </div>
      `;
    }
  }

  if (rankedDocs.length > 0) {
    html += `<h3 style="margin-top:16px;">Relevant LTB Guidelines &amp; Practice Directions</h3>`;
    for (const { d } of rankedDocs) {
      html += `
        <div class="result-item">
          <strong>${esc(d.title)}</strong> <span class="badge">${esc(d.kind)}</span>
          <p class="muted" style="margin:4px 0 0;">${esc(d.excerpt.slice(0, 320))}…</p>
        </div>
      `;
    }
  }

  if (rankedForms.length > 0) {
    html += `<h3 style="margin-top:16px;">Related LTB Statutory Forms</h3><div class="chips">`;
    for (const { f } of rankedForms) {
      html += f.pdfUrl
        ? `<a class="chip" href="${esc(f.pdfUrl)}" target="_blank" rel="noopener" style="text-decoration:none;"><strong>${esc(f.code)}</strong>: ${esc(f.name)} ↗</a>`
        : `<span class="chip"><strong>${esc(f.code)}</strong>: ${esc(f.name)}</span>`;
    }
    html += `</div>`;
  }

  out.innerHTML = html;
}

function wireQA() {
  const inp = document.getElementById("qa-input");
  document.getElementById("qa-btn").addEventListener("click", runQA);
  inp.addEventListener("keydown", e => { if (e.key === "Enter") runQA(); });
  document.querySelectorAll("#qa-chips .chip").forEach(ch => {
    ch.addEventListener("click", () => {
      inp.value = ch.textContent;
      runQA();
    });
  });
}

/* ======================== TAB 2: SCENARIO CHECKS ======================== */

function wireChecks() {
  // 1. Notice Checker (1-to-1 mirror of Rules.Operational.checkNotice)
  document.getElementById("btn-check-notice").addEventListener("click", () => {
    const kind = document.getElementById("chk-notice-kind").value;
    const days = Number(document.getElementById("chk-notice-days").value || 0);
    const comp = Number(document.getElementById("chk-notice-comp").value || 0);
    const endsOnEnd = document.getElementById("chk-notice-end").checked;
    const fivePlus = document.getElementById("chk-notice-5units").checked;
    const n6Serious = document.getElementById("chk-notice-n6serious").checked;

    const minMap = {
      n4NonPayment: 7,
      n5First: 20,
      n5SecondWithin6Mo: 14,
      n6IllegalAct: n6Serious ? 10 : 20,
      n7ImpairedSafety: 10,
      n8EndOfTerm: 60,
      n12PersonalUse: 60,
      n13DemolitionRepair: 120,
    };
    const needEnd = ["n8EndOfTerm", "n12PersonalUse", "n13DemolitionRepair"].includes(kind);
    let reqComp = 0;
    if (kind === "n12PersonalUse") {
      reqComp = (days >= 120 && endsOnEnd) ? 0 : 1;
    } else if (kind === "n13DemolitionRepair") {
      reqComp = fivePlus ? 3 : 1;
    }
    const citeMap = {
      n4NonPayment: "RTA s. 59(1); O. Reg. 308/26",
      n5First: "RTA ss. 62, 64",
      n5SecondWithin6Mo: "RTA s. 68",
      n6IllegalAct: "RTA s. 61",
      n7ImpairedSafety: "RTA ss. 63, 66",
      n8EndOfTerm: "RTA s. 58",
      n12PersonalUse: "RTA ss. 48, 48.1; O. Reg. 240/26",
      n13DemolitionRepair: "RTA ss. 50, 52, 53, 54",
    };

    const issues = [];
    if (days < minMap[kind]) issues.push(`Insufficient notice period: gave ${days} days, minimum is ${minMap[kind]} days.`);
    if (needEnd && !endsOnEnd) issues.push("Termination date must be the last day of a rental period or fixed term.");
    if (comp < reqComp) issues.push(`Insufficient statutory compensation: offered ${comp} mo, required ${reqComp} mo.`);

    const ok = issues.length === 0;
    const note = (kind === "n12PersonalUse" && days >= 120 && endsOnEnd)
      ? "<br/><strong>Note (Bill 60, RTA s. 48.1(2)):</strong> 1-month compensation is waived when at least 120 days notice ending at period/term end is given."
      : "";
    document.getElementById("out-check-notice").innerHTML = `
      <div class="verdict ${ok ? "ok" : "err"}">
        <strong>${ok ? "VALID NOTICE" : "INVALID NOTICE"}</strong> · <code>${esc(citeMap[kind])}</code>
        <div style="margin-top:4px;">Min days: <strong>${minMap[kind]}</strong> · Period-end required: <strong>${needEnd ? "Yes" : "No"}</strong> · Required compensation: <strong>${reqComp} mo</strong>${note}</div>
        ${issues.length ? `<ul style="margin:6px 0 0 18px;">${issues.map(i => `<li>${esc(i)}</li>`).join("")}</ul>` : ""}
      </div>
    `;
  });

  // 2. Rent Increase Checker
  document.getElementById("btn-check-ri").addEventListener("click", () => {
    const days = Number(document.getElementById("chk-ri-days").value || 0);
    const months = Number(document.getElementById("chk-ri-months").value || 0);
    const pct = Math.round(Number(document.getElementById("chk-ri-pct").value || 0) * 100);
    const guide = Math.round(Number(document.getElementById("chk-ri-guide").value || 0) * 100);
    const exempt = document.getElementById("chk-ri-exempt").checked;
    const agi = document.getElementById("chk-ri-agi").checked;
    const form = document.getElementById("chk-ri-form").checked;

    const issues = [];
    if (days < 90) issues.push(`RTA s. 116(1): at least 90 days written notice required (gave ${days}).`);
    if (!form) issues.push("RTA s. 116(3): must use Board-approved form (N1 or N2).");
    if (months < 12) issues.push(`RTA s. 119(1): at least 12 months must elapse since tenancy start or last increase (${months} mo).`);
    if (!exempt && !agi && pct > guide) issues.push(`RTA s. 120(1): proposed ${(pct/100).toFixed(2)}% exceeds guideline ${(guide/100).toFixed(2)}% without an LTB s. 126 AGI order.`);

    const ok = issues.length === 0;
    document.getElementById("out-check-ri").innerHTML = `
      <div class="verdict ${ok ? "ok" : "err"}">
        <strong>${ok ? "LAWFUL RENT INCREASE" : "UNLAWFUL RENT INCREASE"}</strong> · <code>${exempt ? "RTA ss. 6.1, 116, 119" : "RTA ss. 116, 119, 120, 126"}</code>
        ${issues.length ? `<ul style="margin:6px 0 0 18px;">${issues.map(i => `<li>${esc(i)}</li>`).join("")}</ul>` : "<div style='margin-top:4px;'>Meets 90-day notice, 12-month interval, form, and guideline/exemption rules.</div>"}
      </div>
    `;
  });

  // 3. Coverage
  document.getElementById("btn-check-cov").addEventListener("click", () => {
    const kitchen = document.getElementById("cov-kitchen").checked;
    const seasonal = document.getElementById("cov-seasonal").checked;
    const post2018 = document.getElementById("cov-post2018").checked;
    let cls = "ok", msg = "Fully covered by the RTA, including s. 120 guideline rent control (RTA s. 3(1)).";
    if (kitchen) { cls = "warn"; msg = "EXEMPT from the RTA: tenant shares kitchen or bathroom with owner or owner's immediate family (RTA s. 5(i))."; }
    else if (seasonal) { cls = "warn"; msg = "EXEMPT from the RTA: seasonal or temporary vacation accommodation (RTA s. 5(a))."; }
    else if (post2018) { cls = "warn"; msg = "COVERED by the RTA, but EXEMPT from s. 120 guideline rent control (RTA s. 6.1)."; }
    document.getElementById("out-check-cov").innerHTML = `<div class="verdict ${cls}">${esc(msg)}</div>`;
  });

  // 4. LTB Review Request
  document.getElementById("btn-check-rev").addEventListener("click", () => {
    const days = Number(document.getElementById("rev-days").value || 0);
    const ground = document.getElementById("rev-ground").value;
    let ok = true, msg = "Timely (<=15 days under RTA s. 209(3)) and states a prescribed review ground under O. Reg. 178/26 s. 1(1).";
    if (days > 15) { ok = false; msg = `Out of time (${days} days > 15 days): RTA s. 209(3) requires submission within 15 days of order issuance unless extended.`; }
    else if (ground === "mereDisagreement") { ok = false; msg = "Not a prescribed ground under O. Reg. 178/26 s. 1(1): review is limited to inability to participate, serious error, or qualifying new evidence."; }
    document.getElementById("out-check-rev").innerHTML = `<div class="verdict ${ok ? "ok" : "err"}">${esc(msg)}</div>`;
  });
}

/* ======================== TAB 3: LEAN PROOFS & FAULTS ======================== */

function renderProofsTab() {
  const t = BUNDLE.summary.totals;
  const stats = [
    [t.instruments, "Formal Instruments"],
    [t.sections, `Sections (${t.liveSections} live)`],
    [t.subdivisions, "Subdivisions"],
    [t.definitions, "Defined Terms"],
    [t.totalRefsChecked, "Cross-Refs Checked"],
    [t.actRefFaults, "Act-Ref Faults (0)"],
    [t.duplicateSections, "Duplicate Sections (0)"],
    [t.internalFaults, "Unresolved Internal Refs"],
  ];
  document.getElementById("proof-stats").innerHTML = stats
    .map(([n, l]) => `<div class="stat"><div class="num">${n.toLocaleString()}</div><div class="lbl">${esc(l)}</div></div>`)
    .join("");

  const tbody = document.querySelector("#inst-table tbody");
  tbody.innerHTML = BUNDLE.summary.instruments.map(i => `
    <tr>
      <td><code>${esc(i.citation)}</code></td>
      <td><a href="${esc(i.url)}" target="_blank" rel="noopener">${esc(i.title)}</a></td>
      <td>${i.sections} (${i.liveSections})</td>
      <td>${i.subdivisions}</td>
      <td>${i.definitions}</td>
      <td>${i.internalRefs + i.actRefs + i.externalRefs}</td>
      <td>${i.internalFaults}</td>
      <td>${i.actRefFaults}</td>
      <td>${i.repealedInternalRefs}</td>
    </tr>
  `).join("");

  const f = BUNDLE.faults;
  let fhtml = "";
  if (f.repealedInternalRefs.length) {
    fhtml += `<h3>References to Repealed / Omitted Sections (${f.repealedInternalRefs.length})</h3><ul>`;
    for (const x of f.repealedInternalRefs) {
      fhtml += `<li><code>${esc(x.instrument)}</code> at <code>${esc(x.site)}</code> → section <code>${esc(x.target)}</code> (omitted/repealed)</li>`;
    }
    fhtml += `</ul>`;
  }
  fhtml += `<h3>Unresolved Internal-Tagged References (${f.internalFaults.length})</h3>
    <p class="muted">Many of these are compound statutory citations in Ontario regulations where an unquoted "section X" refers implicitly to the enabling Act (RTA) or another statute in a prior clause.</p>
    <div style="overflow-x:auto;"><table><thead><tr><th>Instrument</th><th>Citing Site</th><th>Target Section</th></tr></thead><tbody>
    ${f.internalFaults.map(x => `<tr><td><code>${esc(x.instrument)}</code></td><td><code>${esc(x.site)}</code></td><td><code>${esc(x.target)}</code></td></tr>`).join("")}
    </tbody></table></div>`;
  document.getElementById("faults-list").innerHTML = fhtml;
}

/* ======================== TAB 4: CORPUS BROWSER ======================== */

function renderCorpusTab() {
  const filterSel = document.getElementById("corpus-filter");
  const searchInp = document.getElementById("corpus-search");
  const out = document.getElementById("corpus-results");

  function update() {
    const f = filterSel.value;
    const q = searchInp.value.trim().toLowerCase();

    if (f === "GUIDELINES") {
      const list = BUNDLE.companions.filter(d => !q || (d.title + " " + d.excerpt).toLowerCase().includes(q));
      out.innerHTML = list.map(d => `
        <div class="result-item">
          <strong>${esc(d.title)}</strong> <span class="badge">${esc(d.kind)}</span>
          <p class="muted" style="margin:6px 0 0;">${esc(d.excerpt.slice(0, 420))}…</p>
        </div>
      `).join("") || `<p class="muted">No matching LTB documents.</p>`;
      return;
    }

    if (f === "FORMS") {
      const list = BUNDLE.forms.filter(x => !q || (x.code + " " + x.name).toLowerCase().includes(q));
      out.innerHTML = `<table><thead><tr><th>Code</th><th>Form Name</th><th>Link</th></tr></thead><tbody>` +
        list.map(x => `<tr><td><code>${esc(x.code)}</code></td><td>${esc(x.name)}</td><td>${x.pdfUrl ? `<a href="${esc(x.pdfUrl)}" target="_blank" rel="noopener">Open ↗</a>` : "—"}</td></tr>`).join("") +
        `</tbody></table>`;
      return;
    }

    const list = BUNDLE.sections.filter(s => {
      if (f !== "ALL" && s.instrument !== f) return false;
      if (!q) return true;
      return (`${s.label} ${s.headnote} ${s.text}`).toLowerCase().includes(q);
    }).slice(0, 60);

    out.innerHTML = `<p class="muted">Showing ${list.length} matching provisions (capped at 60).</p>` +
      list.map(s => `
        <div class="result-item">
          <strong>${esc(s.instrument)} — s. ${esc(s.label)}</strong>
          ${s.headnote ? `<span class="muted"> · ${esc(s.headnote)}</span>` : ""}
          <span class="badge" style="margin-left:6px;">${esc(s.ctx)}</span>
          <p style="margin:6px 0 0;font-size:0.87rem;">${esc(s.text.slice(0, 650))}${s.text.length > 650 ? "…" : ""}</p>
        </div>
      `).join("");
  }

  filterSel.addEventListener("change", update);
  searchInp.addEventListener("input", update);
  update();
}

/* ======================== TAB 5: OPTIONAL CASE LAW ======================== */

function wireCaseLaw() {
  const kCanlii = document.getElementById("key-canlii");
  const kFc = document.getElementById("key-firecrawl");
  kCanlii.value = localStorage.getItem("onrta_canlii_key") || "";
  kFc.value = localStorage.getItem("onrta_firecrawl_key") || "";
  kCanlii.addEventListener("input", () => localStorage.setItem("onrta_canlii_key", kCanlii.value));
  kFc.addEventListener("input", () => localStorage.setItem("onrta_firecrawl_key", kFc.value));

  document.getElementById("od-btn").addEventListener("click", async () => {
    const q = document.getElementById("od-query").value.trim();
    const out = document.getElementById("od-results");
    out.innerHTML = `<p class="muted">Querying Ontario Open Data Catalogue…</p>`;
    try {
      const r = await fetch(`/api/opendata?q=${encodeURIComponent(q)}&limit=20`);
      const d = await r.json();
      if (!d.ok) throw new Error(d.error || "Request failed");
      if (!d.records.length) {
        out.innerHTML = `<p class="muted">No LTB orders matched. (${d.total} total records)</p>`;
        return;
      }
      const cols = Object.keys(d.records[0]).filter(c => c !== "_id" && c !== "rank").slice(0, 6);
      out.innerHTML = `<p class="muted">Found ${d.total.toLocaleString()} matching orders (showing ${d.records.length}).</p>
        <div style="overflow-x:auto;"><table><thead><tr>${cols.map(c => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>
        ${d.records.map(rec => `<tr>${cols.map(c => `<td>${esc(String(rec[c] ?? "").slice(0, 120))}</td>`).join("")}</tr>`).join("")}
        </tbody></table></div>`;
    } catch (e) {
      out.innerHTML = `<div class="verdict warn">${esc(e.message)} (Note: live queries require running <code>python3 web/server.py</code>; offline Q&amp;A and Scenario Checks work without a server.)</div>`;
    }
  });

  document.getElementById("canlii-btn").addEventListener("click", async () => {
    const out = document.getElementById("canlii-results");
    const apiKey = kCanlii.value.trim();
    if (!apiKey) {
      out.innerHTML = `<div class="verdict warn">Enter your free CanLII API key above to query <code>onltb</code> decisions.</div>`;
      return;
    }
    out.innerHTML = `<p class="muted">Querying CanLII API (onltb)…</p>`;
    try {
      const r = await fetch("/api/canlii", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey, q: document.getElementById("canlii-q").value.trim(), limit: 25 }),
      });
      const d = await r.json();
      if (!d.ok) throw new Error(d.error || "CanLII request failed");
      out.innerHTML = d.cases.length
        ? d.cases.map(c => `
            <div class="result-item">
              <strong>${esc(c.title)}</strong> · <code>${esc(c.citation)}</code>
            </div>
          `).join("")
        : `<p class="muted">No matching decisions in the fetched CanLII page.</p>`;
    } catch (e) {
      out.innerHTML = `<div class="verdict err">${esc(e.message)}</div>`;
    }
  });

  document.getElementById("fc-btn").addEventListener("click", async () => {
    const out = document.getElementById("fc-results");
    const apiKey = kFc.value.trim();
    const url = document.getElementById("fc-url").value.trim();
    if (!apiKey || !url) {
      out.innerHTML = `<div class="verdict warn">Enter both a Firecrawl API key and a CanLII/Tribunals Ontario URL.</div>`;
      return;
    }
    out.innerHTML = `<p class="muted">Fetching full text via Firecrawl…</p>`;
    try {
      const r = await fetch("/api/firecrawl", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey, url }),
      });
      const d = await r.json();
      if (!d.ok) throw new Error(d.error || "Firecrawl request failed");
      out.innerHTML = `<div class="pre-wrap">${esc(d.markdown)}</div>`;
    } catch (e) {
      out.innerHTML = `<div class="verdict err">${esc(e.message)}</div>`;
    }
  });
}

init();
