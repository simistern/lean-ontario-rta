const ONTARIO_LTB_RESOURCE_ID = "86e75d11-1c2c-4cd9-9b0d-9fccec302b30";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }
  const q = String(req.query.q || "").trim();
  const limit = Math.min(Math.max(parseInt(String(req.query.limit || "25"), 10) || 25, 1), 100);
  const params = new URLSearchParams({
    resource_id: ONTARIO_LTB_RESOURCE_ID,
    limit: String(limit),
  });
  if (q) params.set("q", q);

  const url = `https://data.ontario.ca/api/3/action/datastore_search?${params.toString()}`;
  try {
    const r = await fetch(url, { headers: { "User-Agent": "lean-ontario-rta/0.1" } });
    if (!r.ok) {
      return res.status(502).json({ ok: false, error: `Ontario Open Data HTTP ${r.status}` });
    }
    const data = await r.json();
    return res.status(200).json({
      ok: true,
      source: "Ontario Open Data Catalogue (CKAN API)",
      total: data?.result?.total ?? 0,
      records: data?.result?.records ?? [],
      datasetUrl: "https://data.ontario.ca/dataset/ltb-order-catalogue",
    });
  } catch (e) {
    return res.status(502).json({
      ok: false,
      error: `Ontario Open Data query failed: ${e.message}`,
      datasetUrl: "https://data.ontario.ca/dataset/ltb-order-catalogue",
    });
  }
}
