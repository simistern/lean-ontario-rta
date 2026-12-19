import { Pool } from "pg";
import { checkServerIdentity } from "node:tls";

let pool;

function database() {
  if (pool) return pool;
  const url = new URL(process.env.QUESTION_DATABASE_URL);
  const ca = process.env.QUESTION_DATABASE_CA;
  const ssl = ca ? {
    ca: Buffer.from(ca, "base64").toString("utf8"),
    rejectUnauthorized: true,
    checkServerIdentity: (_, cert) => checkServerIdentity("postgres.railway.internal", cert),
  } : undefined;
  if (ca) url.search = "";
  else url.searchParams.set("sslmode", "verify-full");
  pool = new Pool({
    connectionString: url.href,
    ssl,
    max: 3,
    connectionTimeoutMillis: 4000,
    query_timeout: 3000,
    idleTimeoutMillis: 10000,
    allowExitOnIdle: true,
  });
  pool.on("error", () => console.error("Visit database connection lost"));
  return pool;
}

function classify(userAgent) {
  const tests = [
    ["OpenAI", /GPTBot|ChatGPT-User|OAI-SearchBot/i],
    ["Anthropic", /ClaudeBot|Claude-User|Claude-SearchBot|anthropic-ai/i],
    ["Perplexity", /PerplexityBot|Perplexity-User/i],
    ["Google", /Googlebot|Google-InspectionTool|GoogleOther/i],
    ["Microsoft", /bingbot|BingPreview/i],
    ["Apple", /Applebot/i],
    ["Meta", /meta-externalagent|FacebookBot|facebookexternalhit/i],
    ["Common Crawl", /CCBot/i],
    ["Bytespider", /Bytespider/i],
    ["Amazon", /Amazonbot/i],
    ["generic bot", /bot\b|crawler|spider|headless|scrapy|wget|curl\//i],
  ];
  return tests.find(([, pattern]) => pattern.test(userAgent))?.[0] || "unclassified";
}

const bounded = (value, max) => typeof value === "string" ? value.slice(0, max) : "";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false });
  }

  const { origin, host } = req.headers;
  if (!host || origin !== `https://${host}`) return res.status(403).json({ ok: false });

  const userAgent = bounded(req.headers["user-agent"], 1000);
  const clientHints = bounded(req.headers["sec-ch-ua"], 500);
  const platform = bounded(req.headers["sec-ch-ua-platform"], 100);
  const mobile = req.headers["sec-ch-ua-mobile"] === "?1";
  const path = bounded(req.body?.path, 200);
  if (!path.startsWith("/")) return res.status(400).json({ ok: false });

  try {
    await database().query(
      `INSERT INTO public.visitor_requests
        (path, user_agent, client_hints, platform, mobile, agent_class)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [path, userAgent, clientHints, platform, mobile, classify(userAgent)],
    );
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(503).json({ ok: false });
  }
}
