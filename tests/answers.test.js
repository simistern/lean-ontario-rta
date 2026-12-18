import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { renderAnswer } from "../web/answers.js";

const data = JSON.parse(readFileSync(new URL("../web/data/report-bundle.json", import.meta.url)));
const html = q => renderAnswer(data, q);
const lead = q => html(q).split("<details>")[0];

test("plain questions get short answers and collapsed sources", () => {
  for (const [q, answer, law] of [
    ["How often can my landlord raise the rent?", /12 months.*90 days/, "119"],
    ["How much can my landlord raise my rent?", /2.1%.*1.9%/, "120"],
    ["When can my landlord show my apartment?", /24 hours.*prospective tenants/, "26"],
    ["Can my landlord come in without notice?", /24 hours.*Emergencies/, "26"],
    ["Who pays for repairs?", /normal wear and tear/, "34"],
    ["What if I share a kitchen with my landlord?", /must share a kitchen/, "5"],
    ["How many days notice for an N4?", /7 days/, "59"],
    ["Is a post-2018 unit exempt from rent control?", /November 15, 2018/, "6.1"],
    ["How many days to request an LTB review?", /15 days/, "209"],
    ["Standard Form of Lease 2229E withhold rent", /21 days.*30 days/, "12.1"],
    ["N13 demolition repairs 120 days compensation", /120 days/, "50"],
    ["Can I stop paying rent if they refuse to fix my sink?", /repair problem alone/, "30"],
    ["What if a buyer gives me an N12?", /buyer’s own use/, "49.1"],
    ["Can I sublet?", /permission/, "97"],
    ["Can my landlord charge a damage deposit?", /can’t charge/, "105"],
    ["Can I be evicted?", /Only the Sheriff/, "85"],
    ["How much heat must my landlord provide?", /Toronto.*21°C/, "15"],
  ]) {
    const result = html(q);
    assert.match(lead(q), answer, q);
    assert.doesNotMatch(lead(q), /S\.O\. 2006|O\. Reg\.|<blockquote>|<details open/);
    assert.ok(result.includes(`Section ${law} —`), q);
    assert.match(result, /<details><summary>Read the law<\/summary>/);
  }
});

test("form matches respect boundaries and exceptions", () => {
  assert.doesNotMatch(html("N1"), /\bN1[23]\b/);
  assert.match(lead("Does 120 days notice waive N12 compensation?"), /120 days.*September 21, 2026.*never applies to a buyer/);
  assert.match(lead("Bad faith N12"), /T5/);
  assert.match(lead("My landlord’s 120 day N12"), /buyer’s own use/);
  assert.match(lead("N-8"), /28 days/);
  assert.match(lead("N5"), /20 days.*14 days/);
  assert.match(lead("N6"), /20 days.*10 days/);
  assert.match(lead("N7"), /10 days/);
  assert.match(lead("I got a 60 day rent increase notice"), /90 days/);
  for (const {code} of data.forms) assert.ok(html(code).includes("Forms and instructions"), code);
});

test("form, section, regulation and rule lookups are distinct", () => {
  assert.match(html("s. 48.1"), /Section 48.1 — Compensation/);
  assert.match(html("48.1"), /RTA-48-1/);
  assert.match(html("section 5(i)"), /Section 5 — Exemptions from Act/);
  assert.match(html("O. Reg. 517/06 s. 15"), /Maintenance of room temperature/);
  assert.match(html("Rule 1.1"), /Rule 1.1 — Definitions/);
  assert.match(html("L10"), /Former Tenant/);
  assert.match(html("A1"), /Whether the Act Applies/);
  assert.match(html("T2"), /Tenant Rights/);
  assert.match(html("N4"), /Quote checked against e-Laws/);
});

test("uncertain searches show sources or a retry prompt", () => {
  assert.equal(html("    "), "");
  assert.match(lead("adjourning a hearing"), /Related sources/);
  assert.match(lead("unicorns"), /No close match/);
  assert.match(lead("N999"), /No close match/);
  assert.match(lead("section 9999"), /No close match/);
});

test("untrusted strings cannot add HTML or script links", () => {
  const bad = structuredClone(data);
  bad.forms.find(f => f.code === "T2").name = "<script>test</script>";
  bad.forms.find(f => f.code === "T2").pdfUrl = "javascript:alert(1)";
  assert.doesNotMatch(renderAnswer(bad, "T2 <img src=x>"), /<img|<script|javascript:/);
});

test("a companion PDF does not replace the actual form", () => {
  assert.match(html("N1"), /\/N1\.pdf"/);
  assert.match(html("N1"), /N1 instructions_final/);
  assert.match(html("T5"), /\/T5\.pdf"/);
  assert.match(html("T5"), /T5_Schedule of Parties/);
});

test("rent notice questions do not get the percentage limit", () => {
  for (const q of [
    "How much notice does my landlord need to give for a rent increase?",
    "How much notice to increase rent in 2027?",
    "My rent is being raised, how much notice should I get?",
  ]) assert.match(lead(q), /90 days/, q);
  assert.match(lead("Can they raise the rent by 10%?"), /2.1%.*1.9%/);
  assert.match(lead("How many days notice do I need to give my landlord?"), /60 days/);
  assert.match(lead("Can my landlord turn off my water?"), /essential services/);
  assert.match(lead("Can I leave early?"), /N11/);
});
