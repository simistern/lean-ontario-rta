import { inject, track } from "@vercel/analytics";
import "../web/app.js";

inject({
  beforeSend(event) {
    // URLs only identify a page. Exclude query strings and fragments.
    const url = new URL(event.url, location.origin);
    return { ...event, url: url.origin + url.pathname };
  },
});
document.addEventListener("question-asked", event => {
  track("Question asked", { source: event.detail.source });
});

const clean = (value, fallback) => (value?.replace(/\s+/g, " ").trim() || fallback).slice(0, 80);
document.addEventListener("click", event => {
  const target = event.target.closest("a, button, summary");
  if (!target) return;
  const panel = target.closest("section")?.id || target.closest("header, footer")?.tagName.toLowerCase() || "page";
  const href = target instanceof HTMLAnchorElement
    ? new URL(target.href, location.href)
    : null;
  track("Control click", {
    label: clean(target.getAttribute("aria-label") || target.textContent, "Unlabelled control"),
    control: target.tagName.toLowerCase(),
    location: panel,
    destination: href ? (href.origin === location.origin ? href.pathname + href.hash : href.hostname + href.pathname) : "",
    external: Boolean(href && href.origin !== location.origin),
  });
});

fetch("/api/visit", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  credentials: "omit",
  referrerPolicy: "no-referrer",
  body: JSON.stringify({ path: location.pathname + location.hash }),
  keepalive: true,
}).catch(() => {});
