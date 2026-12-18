import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { Pool } from "pg";
import handler from "../api/questions.js";

process.env.QUESTION_DATABASE_URL = "postgres://writer:dummy@db.invalid/rta?sslmode=disable";
const payload = { id: randomUUID(), question: "Who pays for repairs?", source: "typed" };

async function send(body, headers = {}, method = "POST") {
  const req = {
    body, method,
    headers: {
      host: "ontario-rta.codes",
      origin: "https://ontario-rta.codes",
      "content-type": "application/json",
      ...headers,
    },
  };
  const res = {
    headers: {},
    setHeader(k, v) { this.headers[k] = v; },
    status(code) { this.code = code; return this; },
    json(value) { this.body = value; },
  };
  await handler(req, res);
  assert.equal(res.headers["Cache-Control"], "no-store");
  assert.deepEqual(res.body, { ok: res.code === 200 });
  return res;
}

test("rejects reads, cross-origin writes and oversized or invalid input before querying", async t => {
  const query = t.mock.method(Pool.prototype, "query", async () => {});
  const read = await send(null, {}, "GET");
  assert.equal(read.code, 405);
  assert.equal(read.headers.Allow, "POST");
  for (const origin of [undefined, "null", "https://example.org", "http://ontario-rta.codes"]) {
    assert.equal((await send(payload, { origin })).code, 403);
  }
  assert.equal((await send(payload, { "content-type": "text/plain" })).code, 415);
  assert.equal((await send(payload, { "content-length": "13000" })).code, 413);
  assert.equal((await send("z".repeat(13000))).code, 413);
  for (const body of [
    null, {}, "invalid json", { ...payload, id: "bad" }, { ...payload, source: "pageview" },
    { ...payload, email: "unexpected" }, { ...payload, question: {} },
    { ...payload, question: " \n " }, { ...payload, question: "a\0b" },
    { ...payload, question: "z".repeat(2001) },
  ]) assert.equal((await send(body)).code, 400);
  assert.equal(query.mock.callCount(), 0);
});

test("binds only the question, UUID and source and supports idempotent retries", async t => {
  const query = t.mock.method(Pool.prototype, "query", async () => {});
  const body = { ...payload, question: " What's my tenant's share? " };
  for (const request of [body, JSON.stringify(body)]) {
    assert.equal((await send(request)).code, 200);
  }
  assert.equal(query.mock.callCount(), 2);
  for (const { arguments: [sql, params], this: pool } of query.mock.calls) {
    assert.match(sql, /VALUES \(\$1, \$2, \$3\) ON CONFLICT DO NOTHING$/);
    assert.deepEqual(params, [body.id, body.question.trim(), "typed"]);
    assert.equal(new URL(pool.options.connectionString).searchParams.get("sslmode"), "verify-full");
  }
  const example = { ...payload, source: "example", question: "a".repeat(2000) };
  assert.equal((await send(Buffer.from(JSON.stringify(example)))).code, 200);
});

test("does not return database errors or question text to the caller", async t => {
  t.mock.method(Pool.prototype, "query", async () => { throw new Error("private message"); });
  assert.equal((await send(payload)).code, 503);
});

test("limits bursts per address without blocking other users", async t => {
  const query = t.mock.method(Pool.prototype, "query", async () => {});
  const now = Date.now();
  t.mock.method(Date, "now", () => now);
  const headers = { "x-vercel-forwarded-for": "192.0.2.1" };
  for (let n = 0; n < 60; n++) assert.equal((await send(payload, headers)).code, 200);
  assert.equal((await send(payload, headers)).code, 429);
  assert.equal((await send(payload, { "x-vercel-forwarded-for": "192.0.2.2" })).code, 200);
  assert.equal(query.mock.callCount(), 61);
});
