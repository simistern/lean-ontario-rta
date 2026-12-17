export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const apiKey = String(body.apiKey || "").trim();
    if (!apiKey) {
      return res.status(400).json({ ok: false, error: "CanLII API key is required." });
    }
    const limit = Math.min(Math.max(parseInt(String(body.limit || "25"), 10) || 25, 1), 100);
    const offset = Math.max(parseInt(String(body.offset || "0"), 10) || 0, 0);
    const params = new URLSearchParams({
      offset: String(offset),
      resultCount: String(limit),
      api_key: apiKey,
    });
    if (body.publishedAfter) params.set("publishedAfter", String(body.publishedAfter));
    if (body.publishedBefore) params.set("publishedBefore", String(body.publishedBefore));

    const url = `https://api.canlii.org/v1/caseBrowse/en/onltb/?${params.toString()}`;
    const r = await fetch(url, { headers: { "User-Agent": "lean-ontario-rta/0.1" } });
    if (!r.ok) {
      const txt = await r.text();
      return res.status(r.status).json({ ok: false, error: `CanLII HTTP ${r.status}: ${txt.slice(0, 240)}` });
    }
    const data = await r.json();
    let cases = data?.cases || [];
    const q = String(body.q || "").trim().toLowerCase();
    if (q) {
      cases = cases.filter(c => `${c.title || ""} ${c.citation || ""}`.toLowerCase().includes(q));
    }
    return res.status(200).json({ ok: true, cases });
  } catch (e) {
    return res.status(502).json({ ok: false, error: e.message });
  }
}
