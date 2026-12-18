import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { renderAnswer } from "../web/answers.js";

const data = JSON.parse(readFileSync(new URL("../web/data/report-bundle.json", import.meta.url)));
const html = q => renderAnswer(data, q);
const lead = q => html(q).split("<details>")[0];
const plain = q => html(q).match(/<summary>In plain language<\/summary><p>(.*?)<\/p>/)?.[1] || "";
const act = label => data.sections.find(s => s.slug === "06r17" && s.label === label);

test("common questions show the law first and keep the short explanation separate", () => {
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
    ["How much heat must my landlord provide?", /Ontario.*20°C.*September 1 to June 15/, "15"],
  ]) {
    const result = html(q);
    assert.match(plain(q), answer, q);
    assert.match(lead(q), /<blockquote class="law-text">/, q);
    assert.ok(!lead(q).includes(plain(q)), q);
    assert.ok(result.includes(`Section ${law} `), q);
    assert.match(result, /<details><summary>In plain language<\/summary>/);
  }
});

test("heating answers show the Ontario rule first and label Toronto’s local requirement", () => {
  const q = "What temperature must my apartment be in Ontario?";
  const section = data.sections.find(s => s.slug === "060516" && s.label === "4");
  assert.ok(lead(q).includes(section.text));
  assert.ok(lead(q).includes(section.url));
  assert.doesNotMatch(lead(q), /Toronto|21°C/);
  assert.match(plain(q), /control the heat.*20°C.*Toronto requires 21°C from October 1 to May 15/);
  assert.match(html(q), /toronto\.ca\/legdocs\/municode\/1184_497\.pdf/);
});

test("form matches respect boundaries and exceptions", () => {
  assert.doesNotMatch(html("N1"), /\bN1[23]\b/);
  assert.match(plain("Does 120 days notice waive N12 compensation?"), /120 days.*September 21, 2026.*never applies to a buyer/);
  assert.match(plain("Bad faith N12"), /T5/);
  assert.match(plain("My landlord’s 120 day N12"), /buyer’s own use/);
  assert.match(plain("N-8"), /28 days/);
  assert.match(plain("N5"), /20 days.*14 days/);
  assert.match(plain("N6"), /20 days.*10 days/);
  assert.match(plain("N7"), /10 days/);
  assert.match(plain("I got a 60 day rent increase notice"), /90 days/);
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
  ]) assert.match(plain(q), /90 days/, q);
  assert.match(plain("Can they raise the rent by 10%?"), /2.1%.*1.9%/);
  assert.match(plain("How many days notice do I need to give my landlord?"), /60 days/);
  assert.match(plain("Can my landlord turn off my water?"), /essential services/);
  assert.match(plain("Can I leave early?"), /N11/);
});

test("dog questions quote section 14 verbatim and include the full animal eviction test", () => {
  const q = "Can I have dogs in my apartment?";
  const law = "14 A provision in a tenancy agreement prohibiting the presence of animals in or about the residential complex is void. 2006, c. 17, s. 14.";
  assert.ok(lead(q).includes(`<blockquote class="law-text">${law}</blockquote>`));
  assert.ok(lead(q).includes("https://www.ontario.ca/laws/statute/06r17#BK19"));
  assert.match(plain(q), /Condos may have separate pet rules/);
  assert.match(html(q), /<details><summary>Section 76 — Application based on animals<\/summary>/);
  assert.ok(html(q).includes(act("76").text));
  for (const query of ["Can I get evicted over a dog?", "My neighbour is allergic to my cat", "My puppy keeps barking"]) {
    assert.ok(lead(query).includes(act("76").text), query);
    assert.ok(lead(query).includes("https://www.ontario.ca/laws/statute/06r17#BK104"));
    assert.ok(html(query).includes(law));
  }
  assert.ok(lead("s. 76(3)").includes(act("76").text.split("\n").at(-1)));
  assert.doesNotMatch(lead("s. 76(3)"), /\(2\) The Board/);
  assert.match(html("s. 76(3)"), /Read all of section 76/);
  assert.equal(html("subsection 76(3)"), html("s. 76(3)"));
  assert.equal(html("76(3)"), html("s. 76(3)"));
  assert.ok(lead("Section 14").includes(law));
  assert.equal(plain("Section 14"), "");
});

test("the first quote covers the requested issue and preserves qualifications", () => {
  for (const [q, pattern] of [
    ["How often can my landlord increase rent?", /at least 12 months/],
    ["When can my landlord enter without notice?", /emergency/],
    ["Can my landlord show my apartment to buyers?", /purchaser/],
    ["I share my kitchen with my landlord", /required to share a bathroom or kitchen/],
    ["LTB review deadline", /within 15 days.*extend the time/],
    ["Can I withhold rent if I don’t get a standard lease?", /21 days/],
    ["Does 120 days’ notice affect N12 compensation?", /at least 120 days/],
    ["How much notice if I'm given an N4?", /7th day/],
    ["section 47.0.1", /Section 47\.0\.1/],
  ]) assert.match(lead(q), pattern, q);
});

test("pending changes, revoked ranges and schedules stay separate from current sections", () => {
  const pending = data.sections.filter(s => s.pendingText);
  assert.deepEqual(pending.map(s => s.label), ["50", "73", "94.10", "167", "241", "241.1"]);
  for (const s of pending) {
    const q = "Section " + s.label;
    assert.ok(!s.text.includes(s.pendingText));
    const quote = lead(q).match(/<blockquote class="law-text">([\s\S]*?)<\/blockquote>/)[1];
    const decode = text => text.replaceAll("&amp;", "&").replaceAll("&#39;", "'").replaceAll("&quot;", '"');
    assert.equal(decode(quote), s.text);
    const future = html(q).match(/Changes not yet in force<\/summary><p class="pre-wrap">([\s\S]*?)<\/p>/)[1];
    assert.equal(decode(future), s.pendingText);
    assert.match(html(q), /<details><summary>Changes not yet in force<\/summary>/);
  }
  assert.match(lead("section 165.1"), /not in force/);
  assert.match(lead("section 247"), /247–260 \(omitted\)/);
  assert.match(lead("394/10 s. 8"), /8–9 \(revoked\)/);
  assert.doesNotMatch(lead("516/06 s. 64"), /Concrete fences/);
  assert.match(html("516/06"), /#BK78/);
  assert.match(lead("516/06 s. 35"), /an allocation factor was determined/);
  assert.match(lead("516/06 s. 54"), /revoked/);
});
