const ALLOWED_HOSTS = new Set([
  "www.canlii.org",
  "canlii.org",
  "data.ontario.ca",
  "tribunalsontario.ca",
]);

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const apiKey = String(body.apiKey || "").trim();
    const targetUrl = String(body.url || "").trim();
    if (!apiKey || !targetUrl) {
      return res.status(400).json({ ok: false, error: "Firecrawl API key and target URL are required." });
    }
    let parsed;
    try {
      parsed = new URL(targetUrl);
    } catch {
      return res.status(400).json({ ok: false, error: "Invalid URL." });
    }
    if (parsed.protocol !== "https:" || !ALLOWED_HOSTS.has(parsed.hostname)) {
      return res.status(400).json({
        ok: false,
        error: "URL must be HTTPS on canlii.org, data.ontario.ca, or tribunalsontario.ca.",
      });
    }
    const r = await fetch("https://api.firecrawl.dev/v2/scrape", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        url: targetUrl,
        formats: ["markdown"],
        onlyMainContent: true,
      }),
    });
    if (!r.ok) {
      const txt = await r.text();
      return res.status(r.status).json({ ok: false, error: `Firecrawl HTTP ${r.status}: ${txt.slice(0, 240)}` });
    }
    const data = await r.json();
    return res.status(200).json({ ok: true, url: targetUrl, markdown: data?.data?.markdown || "" });
  } catch (e) {
    return res.status(502).json({ ok: false, error: e.message });
  }
}
