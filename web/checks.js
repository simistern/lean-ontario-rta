// Compare only the facts the person supplies. The Board decides individual cases.
const notices = {
  n4NonPayment: ["N4 · Unpaid rent", 7, "59(1)"],
  n5First: ["N5 · Damage, disturbance or overcrowding", 20, "62, 64, 67"],
  n5SecondWithin6Mo: ["N5 · Second notice within six months", 14, "68"],
  n6IllegalAct: ["N6 · Illegal act or false income statement", 20, "60, 61, 68"],
  n7ImpairedSafety: ["N7 · Deliberate damage or serious safety issue", 10, "63, 65, 66"],
  n8EndOfTerm: ["N8 · Repeated late rent or other end-of-term reason", 60, "44, 58"],
  n12PersonalUse: ["N12 · Landlord’s own use (reason 1)", 60, "48, 48.1, 55.1"],
  n12Purchaser: ["N12 · Buyer’s own use (reason 2)", 60, "49, 49.1, 55.1"],
  n13DemolitionRepair: ["N13 · Demolition, conversion or major repairs", 120, "50, 52–55.1"],
};

const board = "https://tribunalsontario.ca/documents/ltb";
const act = "https://www.ontario.ca/laws/statute/06r17";
const rentGuide = "https://www.ontario.ca/page/residential-rent-increases";
const id = name => document.getElementById(name);
const checked = name => !id(name).disabled && id(name).checked;
const number = name => id(name).valueAsNumber;

function link(url, label) {
  return `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
}

function numeric(key, label, step = 1) {
  return `<div class="field"><label for="${key}">${label}</label>
    <input id="${key}" type="number" inputmode="${step === 1 ? "numeric" : "decimal"}"
      min="0" step="${step}" required></div>`;
}

function checkbox(key, label) {
  return `<div class="checkbox-row"><input id="${key}" type="checkbox"><label for="${key}">${label}</label></div>`;
}

function showField(key, show) {
  const input = id(key);
  input.disabled = !show;
  input.parentElement.hidden = !show;
}

function check(key, question, fields, action) {
  return `<details class="check" name="rental-check">
    <summary>${question}</summary>
    <form id="check-${key}">
      ${fields}
      <button class="primary" type="submit" id="btn-check-${key}">${action}</button>
      <div id="out-check-${key}" role="status" aria-live="polite" aria-atomic="true"></div>
    </form>
  </details>`;
}

function result(caution, heading, notes, sections, sources) {
  return `<div class="verdict ${caution ? "warn" : "ok"}">
    <strong>${heading}</strong>
    ${notes.map(note => `<p>${note}</p>`).join("")}
    <details><summary>See the rules</summary>
      <p>${link(act, "Residential Tenancies Act")}, ${sections}</p>
      ${sources.map(source => `<p>${source}</p>`).join("")}
    </details>
  </div>`;
}

const noticeFields = `
  <p class="muted">For notices given on or after September 21, 2026. A notice alone cannot evict a tenant.</p>
  <div class="field">
    <label for="chk-notice-kind">Which notice did the landlord give?</label>
    <select id="chk-notice-kind" required>
      <option value="">Choose a notice</option>
      ${Object.entries(notices).map(([key, [title]]) => `<option value="${key}">${title}</option>`).join("")}
    </select>
  </div>
  ${checkbox("chk-notice-n6serious", "The N6 alleges illegal drug production, trafficking or possession for trafficking.")}
  ${checkbox("chk-notice-repeat", "The new incident happened more than 7 days but less than 6 months after an N5 with a 7-day correction period.")}
  ${checkbox("chk-notice-weekly", "The tenancy runs by the day or week.")}
  ${checkbox("chk-notice-5units", "The complex has at least 5 residential units.")}
  <p class="muted" id="n13-site">If you own a mobile home or land lease home and rent the site, use the ${link(`${board}/Notices%20of%20Termination%20%26%20Instructions/N13_Instructions.html`, "special N13 rules")} instead.</p>
  <div class="form-grid">
    ${numeric("chk-notice-days", "Days of notice (skip the day it was served)")}
    ${numeric("chk-notice-comp", "Compensation offered in months of rent", 0.01)}
  </div>
  ${checkbox("chk-notice-end", "The end date is the last day of a rental period or fixed lease.")}
`;

function noticeOptions() {
  const kind = id("chk-notice-kind").value;
  const n6 = kind === "n6IllegalAct";
  const n8 = kind === "n8EndOfTerm";
  const n13 = kind === "n13DemolitionRepair";
  const n12 = kind.startsWith("n12");
  showField("chk-notice-n6serious", n6);
  showField("chk-notice-repeat", n6 && !checked("chk-notice-n6serious"));
  showField("chk-notice-weekly", n8);
  showField("chk-notice-5units", n13);
  id("n13-site").hidden = !n13;
  showField("chk-notice-end", n8 || n12 || n13);
  const waived = kind === "n12PersonalUse" && number("chk-notice-days") >= 120 && checked("chk-notice-end");
  showField("chk-notice-comp", (n12 && !waived) || n13);
}

function checkNotice() {
  const kind = id("chk-notice-kind").value;
  const [, standard, sections] = notices[kind];
  let minimum = standard;
  if (checked("chk-notice-weekly")) minimum = 28;
  if (checked("chk-notice-n6serious")) minimum = 10;
  if (checked("chk-notice-repeat")) minimum = 14;
  const short = number("chk-notice-days") < minimum;
  const notes = [];
  const sources = [
    link(`${board}/Brochures/How%20a%20Landlord%20Can%20End%20a%20Tenancy.html`, "Notice periods and tenant options"),
    link(`${board}/Rules/LTB-Rules_of_Procedure.html`, "How to count days and delivery time (rules 1 and 3)"),
  ];
  let review = short;
  if (!id("chk-notice-end").disabled && !checked("chk-notice-end")) {
    notes.push("Check the end date. It must fall on the last day of a rental period or the end of the fixed term.");
    review = true;
  }
  if (kind === "n4NonPayment") {
    sources.push(link("https://www.ontario.ca/laws/regulation/260308", "N4 form requirements (O. Reg. 308/26)"));
  }
  if (kind === "n5SecondWithin6Mo") {
    notes.push("The new incident must happen more than 7 days but less than 6 months after the first notice with a correction period.");
  }
  if (kind === "n12PersonalUse") {
    sources.push(link("https://www.ontario.ca/laws/regulation/260240", "When the landlord must move in to avoid a presumption of bad faith (O. Reg. 240/26)"));
  }
  if (kind.startsWith("n12") || kind.startsWith("n13")) {
    const n13 = kind.startsWith("n13");
    const months = checked("chk-notice-5units") ? 3 : 1;
    const amount = months === 3 ? "three months’ rent" : "one month’s rent";
    if (id("chk-notice-comp").disabled) {
      notes.push("For the landlord’s own use, 120 days’ notice or more with this end date removes the usual compensation requirement.");
    } else {
      const below = number("chk-notice-comp") < months;
      review ||= below;
      notes.push(`${below ? "Check the offer. " : ""}The landlord usually owes ${amount} by the end date or must offer a unit the tenant accepts.`);
    }
    if (n13) {
      notes.push("An order to do the work can change what’s due. If you ask to return in writing before you move, compensation can cover the repair period up to that amount.");
    }
    sources.push(link(`${board}/Notices%20of%20Termination%20%26%20Instructions/${n13 ? "N13" : "N12"}_Instructions.html`, "Compensation and exceptions"));
  }
  const heading = short ? `This notice falls short of the ${minimum} days required.` : `The notice meets the ${minimum}-day minimum.`;
  const label = sections.includes(",") ? "sections" : "section";
  return result(review, heading, notes, `${label} ${sections}`, sources);
}

const rentFields = `
  <div class="form-grid">
    ${numeric("chk-ri-days", "Days of written notice")}
    ${numeric("chk-ri-months", "Months since the last increase or the start of the tenancy")}
    ${numeric("chk-ri-pct", "Proposed increase (%)", 0.01)}
    <div class="field">
      <label for="chk-ri-year">When does it take effect?</label>
      <select id="chk-ri-year" required>
        <option value="">Choose a year</option>
        <option value="2.1">2026 · 2.1% guideline</option>
        <option value="1.9">2027 · 1.9% guideline</option>
        <option value="custom">Another year</option>
      </select>
    </div>
    ${numeric("chk-ri-guide", "Guideline for that year (%)", 0.01)}
  </div>
  ${checkbox("chk-ri-form", "The landlord used an approved form, such as N1 or N2.")}
  ${checkbox("chk-ri-exempt", "My home qualifies for the rent control exemption for new housing after November 15, 2018.")}
  ${checkbox("chk-ri-agi", "The Landlord and Tenant Board approved this increase above the guideline.")}
`;

function rentOptions() {
  showField("chk-ri-guide", id("chk-ri-year").value === "custom");
}

function checkRent() {
  const issues = [];
  const year = id("chk-ri-year").value;
  const guide = year === "custom" ? number("chk-ri-guide") : Number(year);
  const increase = number("chk-ri-pct");
  if (number("chk-ri-days") < 90) issues.push("The landlord generally needs to give at least 90 days’ written notice.");
  if (number("chk-ri-months") < 12) issues.push("Usually, at least 12 months must pass since the last increase or the start of the tenancy.");
  if (!checked("chk-ri-form")) issues.push("Check whether the landlord used the correct Board form.");
  if (!checked("chk-ri-exempt") && !checked("chk-ri-agi") && increase > guide) {
    issues.push(`The proposed ${increase}% is above the ${guide}% guideline. Check for an exemption or Board approval.`);
  }
  const heading = issues.length ? "The increase needs a closer look." : "This increase meets the requirements checked here.";
  const notes = [...issues];
  if (checked("chk-ri-exempt")) {
    notes.push("Check when the home was first occupied. Your move-in date alone doesn’t establish the exemption.");
  } else if (!issues.length && !checked("chk-ri-agi")) {
    notes.push(`The proposed ${increase}% is within the ${guide}% guideline.`);
  }
  return result(issues.length > 0, heading, notes, "sections 6.1, 116, 119, 120 and 126", [
    link(rentGuide, "Ontario’s annual rent guidelines and exemptions"),
  ]);
}

const coverageFields = `
  <p class="muted">Select any that apply.</p>
  ${checkbox("cov-kitchen", "I have to share a kitchen or bathroom with the owner or their family in the building.")}
  ${checkbox("cov-seasonal", "I rent a seasonal or vacation property for a short stay.")}
  ${checkbox("cov-post2018", "People first lived in this unit after November 15, 2018.")}
`;

function checkCoverage() {
  const notes = [];
  if (checked("cov-kitchen")) notes.push("The sharing exception covers the owner, their spouse, and either person’s parents or children. The person sharing must live in the building.");
  if (checked("cov-seasonal")) notes.push("The Act excludes certain short stays, such as vacations in a cottage or resort.");
  const exempt = notes.length > 0;
  if (!exempt && checked("cov-post2018")) {
    notes.push("New buildings and additions first used as homes after November 15, 2018 can be exempt from rent limits. New units in older houses have extra conditions.");
  }
  const heading = exempt ? "The Residential Tenancies Act may not cover this rental."
    : notes.length ? "Ontario’s rental rules may apply without a rent cap."
    : "Your answers point to coverage under the Act and rent control.";
  return result(notes.length > 0, heading, notes, "sections 3, 5(a), 5(i), 6.1 and 120", [
    link(rentGuide, "Which homes have rent control?"),
  ]);
}

const reviewFields = `
  <p class="muted">For final orders the Landlord and Tenant Board issued on or after July 1, 2026.</p>
  <div class="form-grid">
    ${numeric("rev-days", "Days since the Board issued the order")}
    <div class="field">
      <label for="rev-ground">Why do you want a review?</label>
      <select id="rev-ground" required>
        <option value="">Choose a reason</option>
        <option value="unableToParticipate">I couldn’t take part in the hearing</option>
        <option value="seriousError">The Board made a serious error</option>
        <option value="newEvidence">I have new evidence</option>
        <option value="mereDisagreement">I disagree with the outcome</option>
      </select>
    </div>
  </div>
`;

function checkReview() {
  const reasons = {
    unableToParticipate: "Explain what prevented you from taking part. The Board considers specific reasons, including inadequate notice or a serious emergency.",
    seriousError: "Identify the serious error and how it affected the order.",
    newEvidence: "Show why you couldn’t get the evidence earlier and how it likely would have changed the result.",
    mereDisagreement: "Disagreement alone does not qualify. The Board considers barriers to taking part, serious errors and qualifying new evidence.",
  };
  const reason = id("rev-ground").value;
  const late = number("rev-days") > 15;
  const notes = [reasons[reason]];
  if (late) notes.unshift("If the deadline fell on a weekend or holiday, it moves to the next working day. If you missed the deadline, file an extension request with your reasons.");
  return result(late || reason === "mereDisagreement",
    late ? "The usual 15-day window has passed." : "You’re within the usual 15-day window.",
    notes, "section 209(2)–(4)", [
      link("https://www.ontario.ca/laws/regulation/260178", "Grounds for review (O. Reg. 178/26, section 1)"),
      link(`${board}/Rules/LTB-Rules_of_Procedure.html`, "Counting days and filing for review (rules 1 and 26)"),
      link(`${board}/Brochures/Amendments,%20Reviews%20and%20Appeals.html`, "Board forms and review process"),
    ]);
}

export function wireChecks() {
  const container = id("tab-checks");
  container.innerHTML = [
    check("notice", "Did my landlord give enough notice?", noticeFields, "Check notice"),
    check("ri", "Can my landlord raise my rent this much?", rentFields, "Check increase"),
    check("cov", "Do Ontario’s rental rules cover my home?", coverageFields, "Check coverage"),
    check("rev", "Can I ask the Board to review an order?", reviewFields, "Check review options"),
  ].join("");

  for (const [key, evaluate, update] of [
    ["notice", checkNotice, noticeOptions], ["ri", checkRent, rentOptions],
    ["cov", checkCoverage], ["rev", checkReview],
  ]) {
    const form = id(`check-${key}`);
    const output = id(`out-check-${key}`);
    function resetResult() {
      output.replaceChildren();
      update?.();
    }
    resetResult();
    form.addEventListener("input", resetResult);
    form.addEventListener("change", resetResult);
    form.addEventListener("submit", event => {
      event.preventDefault();
      output.innerHTML = evaluate();
    });
  }
}
