import { createHmac, randomBytes } from "node:crypto";
import { checkServerIdentity } from "node:tls";
import { Pool } from "pg";

const MAX_BYTES = 12 * 1024; // Allow 2,000 JSON-escaped characters and the envelope.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
let pool;

function database() {
  if (pool) return pool;
  const url = new URL(process.env.QUESTION_DATABASE_URL);
  const ca = process.env.QUESTION_DATABASE_CA;
  // The TCP proxy passes Postgres TLS through unchanged. Validate both the
  // private CA from this database and the service name on its certificate.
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
  pool.on("error", () => console.error("Question database connection lost"));
  return pool;
}

// Best-effort burst control per warm instance. No client identifiers go to Postgres.
const requests = new Map();
let resetAt = 0;
let salt;
function rateLimited(req) {
  const now = Date.now();
  if (now >= resetAt) {
    requests.clear();
    salt = randomBytes(32);
    resetAt = now + 60000;
  }
  const address = req.headers["x-vercel-forwarded-for"] || req.socket?.remoteAddress || "";
  const key = createHmac("sha256", salt).update(address).digest("hex");
  const count = requests.get(key) || 0;
  if (count >= 60 || (!count && requests.size >= 10000)) return true;
  requests.set(key, count + 1);
  return false;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const reject = status => res.status(status).json({ ok: false });
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return reject(405);
  }
  const { origin, host } = req.headers;
  if (!host || origin !== `https://${host}`) return reject(403);
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers["content-type"])) return reject(415);
  if (Number(req.headers["content-length"]) > MAX_BYTES) return reject(413);

  let body;
  try {
    body = req.body;
    if (typeof body === "string" || Buffer.isBuffer(body)) {
      if (Buffer.byteLength(body) > MAX_BYTES) return reject(413);
      body = JSON.parse(body.toString());
    }
  } catch {
    return reject(400);
  }
  const { id, question, source } = body ?? {};
  if (typeof id !== "string" || !UUID.test(id) ||
      typeof question !== "string" || question.length > 2000 || !question.trim() ||
      question.includes("\0") || !["typed", "example"].includes(source) ||
      Object.keys(body).length !== 3) return reject(400);

  if (rateLimited(req)) {
    res.setHeader("Retry-After", "60");
    return reject(429);
  }
  try {
    // A retry reuses the same ID. Omitting a conflict target keeps the role insert-only.
    await database().query(
      "INSERT INTO public.questions (id, question, source) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING",
      [id, question.trim(), source],
    );
    return res.status(200).json({ ok: true });
  } catch {
    return reject(503);
  }
}
