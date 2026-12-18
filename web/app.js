import { renderAnswer, renderFormLink, sectionName, pendingChanges } from "./answers.js";
import { wireChecks } from "./checks.js";

const id = name => document.getElementById(name);
const hosted = import.meta.env?.production;
const esc = value => String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const link = (title, url) => /^https:\/\//.test(url)
  ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)} ↗</a>` : esc(title);

function navigate() {
  const hash = location.hash.slice(1);
  const panel = document.querySelectorAll(".panel");
  const page = [...panel].some(p => p.id === hash) ? hash : "ask";
  panel.forEach(p => { p.hidden = p.id !== page; });
  for (const a of document.querySelectorAll("nav a")) {
    if (a.hash === "#" + page) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
  document.title = (page === "ask" ? "Ontario rental questions" : id(page).querySelector("h1").textContent) + " · Toronto RTA";
  id("more").open = false;
  if (page === "ask" && id("qa-input").value) resizeQuestion();
  window.scrollTo(0, 0);
}

function wireNavigation() {
  window.addEventListener("hashchange", navigate);
  const more = id("more");
  document.addEventListener("click", e => {
    if (!more.contains(e.target) || e.target.closest("a")) more.open = false;
    if (e.target.closest('a[href="#ask"]') && !id("ask").hidden) resetQuestion();
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && more.open) {
      more.open = false;
      more.querySelector("summary").focus();
    }
  });
  navigate();
}

// Only explicit submissions reach the server. Each retry reuses its original ID.
// Keep pending text in memory only, so it won't remain on a shared computer.
async function recordQuestion(question, source) {
  const body = JSON.stringify({ question, source, id: crypto.randomUUID() });
  document.dispatchEvent(new CustomEvent("question-asked", { detail: { source } }));
  for (const wait of [0, 1200, 4500]) {
    if (wait) await new Promise(resolve => setTimeout(resolve, wait));
    try {
      const response = await fetch("/api/questions", {
        method: "POST", headers: { "Content-Type": "application/json" },
        credentials: "omit", referrerPolicy: "strict-origin", body, keepalive: true,
        signal: AbortSignal.timeout?.(9000),
      });
      if (response.ok && (await response.json()).ok) return;
      if (response.status >= 400 && response.status < 500 && response.status !== 429) break;
    } catch { /* An unavailable connection shouldn't stop a local answer. */ }
  }
  console.warn("The question could not be saved.");
}

const examples = [
  "How often can my landlord raise my rent?",
  "Can my landlord come in without notice?",
  "Who pays for repairs?",
  "How much notice do I get for unpaid rent (N4)?",
  "Does 120 days’ notice affect N12 compensation?",
  "Is my home exempt from rent control after 2018?",
  "How long do I have to request a review of a Board order?",
  "What if I share a kitchen with my landlord?",
  "What happens if I get an N13 for renovations?",
  "Can I withhold rent if I don’t get a standard lease?",
];

function resizeQuestion() {
  const input = id("qa-input");
  input.style.height = "auto";
  input.style.height = input.scrollHeight + "px";
}

function resetQuestion() {
  id("qa-input").value = "";
  id("ask").classList.remove("answered");
  id("qa-output").replaceChildren();
  id("examples").hidden = id("qa-btn").disabled;
  id("more-examples").open = false;
  id("reset").hidden = true;
  resizeQuestion();
  id("qa-input").focus();
}

function wireQA(bundle) {
  const input = id("qa-input");
  const form = id("qa-form");
  const out = id("qa-output");
  const submit = source => {
    const question = input.value.trim();
    if (!question) {
      input.value = "";
      input.reportValidity();
      return;
    }
    if (hosted) void recordQuestion(question, source);
    id("ask").classList.add("answered");
    id("examples").hidden = true;
    id("reset").hidden = false;
    out.innerHTML = renderAnswer(bundle, question);
    resizeQuestion();
    out.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  };
  form.addEventListener("submit", e => { e.preventDefault(); submit("typed"); });
  input.addEventListener("input", () => {
    resizeQuestion();
    if (!id("reset").hidden) {
      out.replaceChildren();
      id("reset").hidden = true;
      id("examples").hidden = false;
      if (!input.value) id("ask").classList.remove("answered");
    }
  });
  input.addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      form.requestSubmit();
    }
  });
  examples.forEach((question, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "example";
    button.innerHTML = `<span>${esc(question)}</span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 15 15 5M5 5h10v10"/></svg>`;
    button.addEventListener("click", () => { input.value = question; submit("example"); });
    id(index < 3 ? "suggestions" : "extra").append(button);
  });
  id("reset").addEventListener("click", resetQuestion);
  window.addEventListener("resize", () => {
    if (!id("ask").hidden) resizeQuestion();
  });
  id("qa-btn").disabled = false;
  id("examples").hidden = false;
}

function wireLibrary(bundle) {
  const filter = id("corpus-filter"), query = id("corpus-search");
  const results = id("corpus-results"), more = id("show-more");
  const titles = new Map();
  for (const doc of bundle.summary.instruments) {
    titles.set(doc.citation, doc.title);
    filter.add(new Option(doc.title + (doc.kind === "regulation" ? " · " + doc.citation : ""), doc.citation));
  }
  const entries = [
    ...[...bundle.sections, ...(bundle.supplements || [])].map(s => ({
      group: s.instrument, code: s.label, title: s.headnote || sectionName(s),
      meta: `${titles.get(s.instrument) || s.instrument} · ${sectionName(s)}`,
      text: s.text, pendingText: s.pendingText, url: s.url, context: [s.instrument, s.ctx].filter(Boolean).join(" · "),
    })),
    ...bundle.companions.map(d => ({
      group: "GUIDELINES", title: d.title, text: d.excerpt,
      meta: d.kind === "guideline" ? "Interpretation guideline" : "Practice direction",
      url: "https://tribunalsontario.ca/ltb/rules-practice-directions-guidelines/",
    })),
    ...bundle.forms.map(f => ({
      group: "FORMS", title: f.name, code: f.code, form: f,
    })),
  ];
  let matches, shown;
  function next() {
    const batch = matches.slice(shown, shown + 20);
    results.insertAdjacentHTML("beforeend", batch.map(item =>
      item.group === "FORMS" ? renderFormLink(item.form) :
      `<details><summary><span>${esc(item.title)}<small>${esc(item.meta)}</small></span></summary>
        <p class="pre-wrap">${esc(item.text)}</p>${pendingChanges(item)}
        <p>${item.context ? esc(item.context) + " · " : ""}${link("Official source", item.url)}</p></details>`
    ).join(""));
    shown += batch.length;
    more.hidden = shown === matches.length;
    id("count").textContent = matches.length ?
      `Showing ${shown} of ${matches.length} ${matches.length === 1 ? "result" : "results"}` : "No results. Try another term or collection.";
  }
  function update() {
    const q = query.value.trim().toLowerCase();
    const section = q.match(/^(?:section |s\. ?|rule )?(\d+(?:\.\d+)?)$/)?.[1];
    const form = /^(?:[nalt]\d+|2229e)$/.test(q);
    matches = entries.filter(item => {
      if (filter.value !== "ALL" && item.group !== filter.value) return false;
      if (!q) return true;
      if (section) return item.code === section;
      if (form) return item.code?.toLowerCase() === q;
      return [item.title, item.meta, item.text, item.context].join(" ").toLowerCase().includes(q);
    });
    results.replaceChildren();
    shown = 0;
    next();
  }
  more.addEventListener("click", next);
  filter.addEventListener("change", update);
  query.addEventListener("input", update);
  update();
}

function wireDecisions() {
  const run = (form, target, load) => {
    const out = id(target);
    id(form).addEventListener("submit", async e => {
      e.preventDefault();
      const btn = e.currentTarget.querySelector("button");
      btn.disabled = true;
      out.textContent = "Searching…";
      try { out.innerHTML = await load(); }
      catch { out.textContent = "Couldn’t load results. Check your search and try again."; }
      finally { btn.disabled = false; }
    });
  };
  async function fetchData(path, body) {
    const res = await fetch(path, {
      ...(body && { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
      signal: AbortSignal.timeout?.(35000),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) throw new Error();
    return data;
  }
  run("orders", "od-results", async () => {
    const q = encodeURIComponent(id("od-query").value.trim());
    const data = await fetchData("/api/opendata?limit=20&q=" + q);
    if (!data.records.length) return "<p>No orders found.</p>";
    const rows = data.records.map(record => {
      const fields = Object.entries(record).filter(([key, v]) => !["_id", "rank"].includes(key) && v != null && v !== "");
      const [file, type] = fields;
      return `<details><summary>${esc(file?.[1])} · ${esc(type?.[1])}</summary>
        <dl>${fields.map(([k,v]) => `<dt>${esc(k.split("/")[0])}</dt><dd>${esc(v)}</dd>`).join("")}</dl></details>`;
    });
    return `<p class="muted">Showing ${rows.length} of ${data.total.toLocaleString()} orders</p>` + rows.join("");
  });
  run("canlii", "canlii-results", async () => {
    const data = await fetchData("/api/canlii", { apiKey: id("key-canlii").value.trim(), q: id("canlii-q").value.trim(), limit: 25 });
    return data.cases.map(c => `<p>${esc(c.title)} · ${esc(c.citation)}</p>`).join("") || "<p>No recent matches.</p>";
  });
  run("full-text", "fc-results", async () => {
    const data = await fetchData("/api/firecrawl", { apiKey: id("key-firecrawl").value.trim(), url: id("fc-url").value.trim() });
    return `<p class="pre-wrap">${esc(data.markdown)}</p>`;
  });
}

function renderProofsTab(BUNDLE) {
  const t = BUNDLE.summary.totals;
  const stats = [
    [t.instruments, "Documents"],
    [t.sections, `Sections (${t.liveSections} live)`],
    [t.subdivisions, "Subdivisions"],
    [t.definitions, "Defined terms"],
    [t.totalRefsChecked, "References checked"],
    [t.actRefFaults, "Act reference errors"],
    [t.duplicateSections, "Duplicate sections"],
    [t.internalFaults, "Unresolved references"],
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
    fhtml += `<h3>References to repealed or omitted sections (${f.repealedInternalRefs.length})</h3><ul>`;
    for (const x of f.repealedInternalRefs) {
      fhtml += `<li><code>${esc(x.instrument)}</code> at <code>${esc(x.site)}</code> → section <code>${esc(x.target)}</code> (omitted/repealed)</li>`;
    }
    fhtml += `</ul>`;
  }
  fhtml += `<h3>Unresolved references (${f.internalFaults.length})</h3>
    <p class="muted">Many of these are compound statutory citations in Ontario regulations where an unquoted "section X" refers implicitly to the enabling Act (RTA) or another statute in a prior clause.</p>
    <div style="overflow-x:auto;"><table><thead><tr><th>Instrument</th><th>Citing Site</th><th>Target Section</th></tr></thead><tbody>
    ${f.internalFaults.map(x => `<tr><td><code>${esc(x.instrument)}</code></td><td><code>${esc(x.site)}</code></td><td><code>${esc(x.target)}</code></td></tr>`).join("")}
    </tbody></table></div>`;
  document.getElementById("faults-list").innerHTML = fhtml;
}

async function init() {
  wireNavigation();
  wireDecisions();
  wireChecks();
  if (!hosted) {
    id("notice").textContent = "Questions stay in this browser on this copy.";
    id("privacy").insertAdjacentHTML("afterbegin", "<p>This copy runs without question logging or analytics. The policy below applies to the live site.</p>");
  }
  const response = await fetch("/data/report-bundle.json?v=2");
  if (!response.ok) throw new Error();
  const bundle = await response.json();
  id("coverage").textContent = `The guide covers ${bundle.sections.length} sections of the Act, eight regulations and the Board’s rules. It includes ${bundle.companions.length} guidelines and practice directions, ${bundle.forms.length} forms and ${bundle.rules.length} rules with quotes checked against e-Laws.`;
  wireQA(bundle);
  wireLibrary(bundle);
  renderProofsTab(bundle);
}

init().catch(() => { id("load-error").hidden = false; });
