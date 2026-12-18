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
