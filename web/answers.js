// Each short explanation cites the provisions it covers.
// Unrecognized questions fall back to a search of the full source collection.
const topics = [
  {
    title: "Rent while waiting for repairs",
    match: /^(?=.*\b(?:repairs?|maintenance|fix\w*|broken|heat)\b)(?=.*\b(?:withhold\w*|hold back|deduct|stop paying|refuse to pay|skip)\b)/,
    text: "A repair problem alone doesn’t let you stop paying rent. You can ask the Landlord and Tenant Board to order repairs or reduce the rent using form T6.",
    sections: "20 29 30", guides: [5],
    source: ["Maintenance and repairs", "https://tribunalsontario.ca/documents/ltb/Brochures/Maintenance%20and%20Repairs%20%28EN%29.pdf"],
  },
  {
    title: "How much rent can go up",
    match: /^(?!.*\b(?:notice|how often|how long|days|months)\b)(?=.*\brent\b)(?=.*\b(?:increas\w*|rais\w*|hik\w*|go up|guideline|how much more)\b)(?=.*\b(?:how much|maximum|limit|guideline|percent\w*|2026|2027|by \d+)\b)/,
    text: "Ontario’s rent increase guideline is 2.1% for 2026 and 1.9% for 2027. It generally limits increases for rent-controlled homes. Some increases above the guideline are allowed, for example with a Board order.",
    sections: "120 6.1 126 121 123", forms: "N1 N10 L5", guides: [14],
    source: ["Ontario’s annual rent increase guideline", "https://www.ontario.ca/page/residential-rent-increases"],
  },
  {
    title: "Rent increases", primary: ["N1", "N2"],
    match: /\b(?:rent (?:(?:is |was |being ){0,2}(?:increas\w*|rais\w*|hik\w*)|go(?:es|ing)? up|went up|guideline)|(?:increas\w*|rais\w*|hik\w*|upping) (?:\w+ ){0,3}rent|above (?:the )?guideline|agi)\b/,
    text: "A landlord can usually raise your rent once every 12 months, starting one year after your tenancy begins. They must give at least 90 days’ written notice on the proper form.",
    lead: q => /\b(how often|12 months|once a year|twice|frequency)\b/.test(q) ? "119"
      : /\b(above|agi)\b/.test(q) ? "126" : "116(1)",
    sections: "116 119 120 6.1 126", forms: "N1 N2 N10 L5", guides: [14],
    source: ["Ontario’s annual rent increase guideline", "https://www.ontario.ca/page/residential-rent-increases"],
  },
  {
    title: "Rent control",
    match: /\b(?:rent control\w*|rent cap|(?:built|after|post) 2018|rent exempt\w*)\b/,
    text: "New buildings and additions first used as homes after November 15, 2018 are generally exempt from the rent increase limit. New units in older houses have extra conditions. The date you moved in alone doesn’t decide this.",
    lead: () => "6.1(2)",
    sections: "6.1 120 116 119", forms: "N2",
    source: ["Ontario’s rent control rules", "https://www.ontario.ca/page/residential-rent-increases"],
  },
  {
    title: "Showing a rental home",
    match: /\b(?:showings?|show (?:my|the|our) (?:apartment|home|unit|place|house|room)|prospective (?:tenants?|buyers?))\b/,
    text: "To show your home to a buyer, a landlord needs at least 24 hours’ written notice. To show it to prospective tenants after either side gives notice to end the tenancy or both agree to end it, the landlord must first make a reasonable effort to tell you. Both kinds of visits must be between 8 a.m. and 8 p.m.",
    lead: q => /\b(buyers?|purchasers?)\b/.test(q) ? "27(2)" : "26(3)",
    sections: "26 27", guides: [19],
  },
  {
    title: "When a landlord can enter",
    match: /\b(?:enter(?:s|ed|ing)?(?! (?:into )?(?:a |an |the )?(?:lease|agreement|contract|tenancy))|entry|access (?:my|the) (?:unit|apartment|home)|(?:comes?|coming|came|walk\w*|let themselves) (?:in|into|inside|over)|inspection\w*|showing\w*)\b/,
    text: "For repairs or an inspection, your landlord must give at least 24 hours’ written notice with the reason, date and time. They must come between 8 a.m. and 8 p.m. Emergencies, your permission at the time, agreed cleaning and some showings are exceptions.",
    lead: q => /\b(without|no notice|emergenc\w*|permission)\b/.test(q) ? "26(1)" : "27(1)",
    sections: "27 26", guides: [19],
  },
  {
    title: "Sharing a kitchen or bathroom",
    match: /\bshar\w*\b.*\b(?:kitchen|bathroom|washroom|bath)\b|\b(?:kitchen|bathroom|washroom|bath)\b.*\b(?:shar\w*|owner|landlord)\b/,
    text: "Ontario’s rental law generally doesn’t apply if you must share a kitchen or bathroom with the owner or certain close relatives who live in the building. Sharing with another tenant alone doesn’t trigger this exception.",
    lead: () => "5(i)",
    sections: "5 3", forms: "A1",
  },
  {
    title: "An eviction notice given in bad faith", primary: ["T5"],
    match: /\b(?:bad faith|relisted|re listed|fake eviction)\b/,
    text: "If you moved out because of an N12 or N13 you believe was given in bad faith, you can ask the Landlord and Tenant Board to investigate using form T5. The usual deadline for a bad-faith claim is one year after moving out.",
    sections: "57 240/26:1", forms: "T5 N12 N13", guides: [12],
    source: ["T5 reasons and deadlines", "https://tribunalsontario.ca/documents/ltb/Tenant%20Applications%20%26%20Instructions/T5_Instructions.html"],
  },
  {
    title: "When a landlord or buyer wants to move in", primary: ["N12"],
    match: /\b(?:own use|personal use|(?:landlord|buyer|purchaser|owner|family) (?:wants? to |needs? to |is |will )?(?:mov\w* in|occup\w*|live (?:there|here|in)))\b/,
    text: "An N12 requires at least 60 days’ notice ending on the last day of a rental period or fixed term. Usually the tenant gets one month’s rent or another home they accept. For a landlord’s own use, this payment or offer is optional with at least 120 days’ notice given on or after September 21, 2026. The exception never applies to a buyer’s own use.",
    lead: q => {
      const buyer = /\b(buyer|purchaser)\b/.test(q);
      if (/\b(compensation|compensate|pay|payment|120)\b/.test(q)) return buyer ? "49.1" : "48.1";
      if (/\b(notice|days)\b/.test(q)) return buyer ? "49(3)" : "48(2)";
      return buyer ? "49" : "48";
    },
    sections: "48 48.1 49 49.1", forms: "N12", guides: [12],
    source: ["N12 instructions", "https://tribunalsontario.ca/documents/ltb/Notices%20of%20Termination%20%26%20Instructions/N12_Instructions.html"],
  },
  {
    title: "Notice for major renovations or demolition", primary: ["N13"],
    match: /\b(?:renoviction\w*|demoli\w*|extensive repairs|vacant possession|n13)\b/,
    text: "An N13 requires at least 120 days’ notice ending on the last day of a rental period or fixed term. Compensation depends on the work and the number of units. For repairs or renovations, tell your landlord in writing before you leave if you want to move back.",
    lead: q => /\b(move back|return)\b/.test(q) ? "53" : "50(2)",
    sections: "50 52 53 54", forms: "N13", guides: [12],
  },
  {
    title: "Notice for unpaid rent", primary: ["N4"],
    match: /\b(?:rent arrears|unpaid rent|behind (?:on|in) (?:my )?rent|missed (?:a )?rent|non payment of rent|owe rent|(?:didn t|haven t|can t|cannot|couldn t) pay (?:my |the )?rent)\b/,
    text: "An N4 for unpaid rent must give at least 7 days’ notice if served on or after September 21, 2026. Paying all rent due before the day the landlord files for eviction cancels the notice. An N4 alone cannot evict you.",
    sections: "59 69 308/26:1", forms: "N4 L1", guides: [11],
    source: ["N4 instructions", "https://tribunalsontario.ca/documents/ltb/Notices%20of%20Termination%20%26%20Instructions/N4_Instructions.html"],
  },
  {
    title: "Damage, disruption or overcrowding",
    match: /\bn5\b/,
    text: "A first N5 gives at least 20 days’ notice. Correcting the problem within 7 days can cancel it. A second qualifying notice within six months can give as little as 14 days without another chance to correct the problem.",
    sections: "62 64 67 68", forms: "N5",
  },
  {
    title: "Illegal activity or false income information",
    match: /\bn6\b/,
    text: "An N6 usually requires at least 20 days’ notice. Some drug offences allow 10 days. A previous N5 can also change the deadline.",
    sections: "61 60 68", forms: "N6", guides: [9],
  },
  {
    title: "Notice for serious problems",
    match: /\bn7\b/,
    text: "An N7 gives at least 10 days’ notice. Reasons can include serious safety risks or intentional damage. A landlord still needs an eviction order to make you leave.",
    sections: "63 65 66 69", forms: "N7",
  },
  {
    title: "Notice at the end of a rental period", primary: ["N8"],
    match: /\b(?:persistent\w* late|repeatedly late|late rent payments)\b/,
    text: "For an N8, the landlord must give at least 60 days’ notice, or 28 days for a daily or weekly tenancy. The end date must fall on the last day of a rental period or fixed term.",
    sections: "58 44", forms: "N8",
  },
  {
    title: "Asking the Board to review an order",
    match: /^(?=.*\b(?:review|reviewing|reconsider\w*)\b)(?=.*\b(?:ltb|board|order|decision|ruling|deadline)\b)|^review *$/,
    text: "For orders issued on or after July 1, 2026, request a review within 15 days of the issue date. If you’re late, you can ask for an extension. The Landlord and Tenant Board only considers specific reasons, such as a serious error.",
    lead: () => "209(3-4)",
    sections: "209 178/26:1", guides: [8],
    source: ["Request a review", "https://tribunalsontario.ca/documents/ltb/Other%20Forms/Request_to_Review_an_Order_Instructions.html"],
  },
  {
    title: "Getting a standard lease", primary: ["2229E"],
    match: /\b(?:standard (?:form of )?lease|lease form|copy of (?:my |the )?lease)\b/,
    text: "If you’re entitled to a standard lease, you can request it in writing. If your landlord hasn’t provided it after 21 days, you can withhold up to one month’s rent. You owe that money if they comply within 30 days of the first withheld payment.",
    lead: q => /\b(withhold\w*|hold back|stop paying)\b/.test(q) ? "12.1(5-7)" : "12.1",
    sections: "12.1 9/18:1 9/18:2", forms: "2229E",
  },
  {
    title: "Rent and damage deposits",
    match: /\b(?:(?:rent|damage|security|pet) deposits?|last month s rent)\b/,
    text: "A landlord can ask for a deposit for the last rental period. The limit is one rental period or one month, whichever is less. They can’t charge a separate damage deposit or use your rent deposit to pay for repairs.",
    lead: q => /\b(last month|rent deposit)\b/.test(q) ? "106(1-2)" : "105",
    sections: "105 106",
  },
  {
    title: "Water, electricity and other essential services",
    match: /^(?=.*\b(?:water|electricity|power|gas|heat|utilities|vital service\w*)\b)(?=.*\b(?:shut|off|disconnect\w*|cut|interfer\w*|withhold\w*)\b)/,
    text: "A landlord can’t deliberately cut off essential services such as water or electricity to collect unpaid rent. You can ask the Landlord and Tenant Board for help using form T2.",
    sections: "21 29 31", forms: "T2", guides: [6],
    source: ["The Board’s guide to tenant rights", "https://tribunalsontario.ca/documents/ltb/Interpretation%20Guidelines/06%20-%20Tenants%20Rights.html"],
  },
  {
    title: "Minimum heat in rental homes",
    match: /\b(?:heat|heating|temperature|too cold)\b/,
    text: "When your landlord supplies heat, Ontario generally requires at least 20°C from September 1 to June 15. If you control the heat, the main heating system must be able to reach 20°C. Local rules can be stricter. Toronto requires 21°C from October 1 to May 15 when the landlord normally pays for heat.",
    sections: "516/06:4 21 20 517/06:15 224",
    source: ["Toronto’s heating bylaw", "https://www.toronto.ca/legdocs/municode/1184_497.pdf#page=2"],
  },
  {
    title: "Subletting your home",
    match: /\b(?:sublet\w*|subleas\w*|subtenants?)\b/,
    text: "Most tenants can sublet with their landlord’s permission. The landlord needs a good reason to reject a proposed subtenant. You remain responsible for the rent while you’re away.",
    lead: () => "97(1-2)",
    sections: "97 98", forms: "A2",
  },
  {
    title: "Guests and roommates",
    match: /\b(?:guests?|roommates?|visitors?)\b/,
    text: "You generally don’t need permission to have guests. A landlord can’t charge extra for a visit. You’re responsible for your guests’ behaviour, and local limits on the number of occupants still apply.",
    sections: "22 34 67", guides: [21],
    source: ["Ontario’s guide to the standard lease", "https://files.ontario.ca/mmah-guide-to-standard-lease-for-rental-housing-en-2021-03-30.pdf#page=17"],
  },
  {
    title: "Repairs and maintenance", primary: ["T6"],
    match: /\b(?:repairs?|maintenance|damage|fix(?:es|ing|ed)?|pests?|mou?ld|leak\w*|bed ?bugs?|cockroaches|broken)\b/,
    text: "Your landlord pays for normal wear and tear and must keep the home safe. You may have to pay if you, someone you live with or a guest caused damage on purpose or through carelessness.",
    lead: q => /\bdamage\b/.test(q) ? "34" : "20",
    sections: "20 34", forms: "T6", guides: [5],
  },
  {
    title: "Changing the locks",
    match: /\b(?:locks|locked (?:me )?out|lock out|lockout)\b/,
    text: "During your tenancy your landlord must give you replacement keys if they change the locks. You need your landlord’s consent to change the locks yourself.",
    sections: "24 35", forms: "T2 L8",
  },
  {
    title: "Pets in a rental home",
    match: /\b(?:pets?|dogs?|pupp(?:y|ies)|cats?|kittens?|animals?)\b/,
    text: "A landlord can’t enforce a no-pets clause in a lease covered by this Act. In an eviction case, the Board can consider serious allergies, substantial interference or danger under section 76. Condos may have separate pet rules.",
    lead: q => /\b(evict\w*|kick\w*|allerg\w*|danger\w*|bark\w*|bite\w*|bit|safety|noise|aggressive|attack\w*|disrupt\w*)\b/.test(q) ? "76" : "14",
    sections: "14 76",
    extraSource: ["Condo rules about pets", "https://www.condoauthorityontario.ca/issues-and-solutions/pets-and-animals/step-2-legal-considerations/"],
    source: ["Ontario’s guide to the standard lease", "https://files.ontario.ca/mmah-guide-to-standard-lease-for-rental-housing-en-2021-03-30.pdf#page=17"],
  },
  {
    title: "What an eviction notice means",
    match: /\b(?:evict\w*|kick(?:ed|ing)? (?:me |us |(?:my |a )?tenant )?out|forced? (?:me |us )?to (?:leave|move))\b/,
    text: "A landlord’s notice alone can’t force you out. For a tenancy covered by Ontario’s rental law, the landlord needs an eviction order from the Landlord and Tenant Board. Only the Sheriff can enforce it.",
    lead: () => "39",
    sections: "37 39 69 85", guides: [7, 10],
    source: ["How a landlord can end a tenancy", "https://tribunalsontario.ca/documents/ltb/Brochures/How%20a%20Landlord%20Can%20End%20a%20Tenancy%20%28EN%29.html"],
  },
  {
    title: "Ending a lease early", primary: ["N11"],
    match: /\b(?:(?:leave|move out|end (?:my |the |a )?(?:lease|tenancy)) early|break(?:ing)? (?:my |the |a )?lease|(?:get out of|cancel) (?:my |a )?lease)\b/,
    text: "You can ask your landlord to agree in writing to an earlier end date using form N11. If they don’t agree, you may have other options, such as asking to transfer the lease to another tenant. Moving out on its own may leave you owing rent.",
    lead: () => "37(2-3)",
    sections: "37 95 96", forms: "N11 N9",
    source: ["The Board’s guide to ending a tenancy early", "https://tribunalsontario.ca/documents/ltb/Brochures/How%20a%20Tenant%20Can%20End%20their%20Tenancy%20%28EN%29.html"],
  },
  {
    title: "Giving notice to move out", primary: ["N9"],
    match: /\b(?:i|we|tenant|notice to)\b.*\b(?:mov(?:e|ing) out|end (?:my|the|a) (?:lease|tenancy)|give (?:my |the )?landlord notice)\b|\bnotice (?:do|should|must) (?:i|we) (?:have to |need to )?give (?:my |our |the )?landlord\b/,
    text: "If you rent month to month, you usually give at least 60 days’ notice ending on the last day of a rental month. Daily and weekly tenants usually need 28 days. For a fixed lease, the usual end date is the last day of the term.",
    lead: q => /\b(week\w*|daily)\b/.test(q) ? "44(1)"
      : /\b(fixed|year\w*)\b/.test(q) ? "44(3-4)" : "44(2)",
    sections: "44 47", forms: "N9",
  },
];

function escape(value) {
  return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

function link(title, url) {
  if (!/^https:\/\//i.test(url)) return escape(title);
  return `<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(title)} ↗</a>`;
}

// Several original links point to a companion PDF. Keep both links.
export function renderFormLink(form) {
  const { name, pdfUrl, code } = form;
  const companion = /schedule of parties/i.test(pdfUrl) ? "Schedule of parties"
    : /instructions[^/]*$/i.test(pdfUrl) ? "Instructions" : "";
  const main = companion ? pdfUrl.replace(/[^/]+$/, code + ".pdf") : pdfUrl;
  return `<p class="form-link">${link(name, main)}${companion ? ` · ${link(companion, pdfUrl)}` : ""}</p>`;
}

function details(title, items) {
  return items.length ? `<details><summary>${escape(title)}</summary>${items.join("")}</details>` : "";
}

export function sectionName(s) {
  if (s.label === "Schedule") return s.label;
  const status = s.notInForce ? " (not in force)" : !s.repealed ? ""
    : /\bOmitted\b/i.test(s.text) ? " (omitted)" : /\bRevoked\b/i.test(s.text) ? " (revoked)" : " (repealed)";
  const number = s.text.match(/^(\d+)-(\d+) Omitted/) || s.text.match(/^(\d+)\., (\d+)\. Revoked/);
  const label = number && number[1] !== number[2] ? number.slice(1).join("–") : s.label;
  return (s.kind === "rules" ? "Rule " : "Section ") + label + status;
}

export function pendingChanges(s) {
  return s.pendingText ? details("Changes not yet in force", [
    `<p class="pre-wrap">${escape(s.pendingText)}</p>`,
  ]) : "";
}

function sectionTitle(s) {
  const prefix = s.kind === "statute" ? "" : s.instrument + " · ";
  return prefix + sectionName(s) + (s.headnote ? " — " + s.headnote : "");
}

function sourceLink(s) {
  const name = s.kind === "statute" ? "Residential Tenancies Act, 2006" : s.instrument;
  return `<p class="source-link">${link(name + " · " + sectionName(s), s.url)}</p>`;
}

function quote(text) {
  return `<blockquote class="law-text">${escape(text)}</blockquote>`;
}

function sectionRow(s) {
  return details(sectionTitle(s), [quote(s.text), sourceLink(s), pendingChanges(s)]);
}

// Show only complete subsections. If the requested passage can't be located,
// keep the whole section on screen rather than guessing at a boundary.
function passage(s, sub, topic) {
  if (s.kind !== "statute" || s.notInForce || s.repealed) return s.text;
  if (s.label === "5" && sub === "i") {
    const lines = s.text.split("\n");
    const kitchen = lines.find(line => line.startsWith("(i) living accommodation whose occupant"));
    return kitchen ? [lines[0], "[…]", kitchen].join("\n") : s.text;
  }
  if (!sub && (!topic || s.text.length < 800 || ["48.1", "76"].includes(s.label))) return s.text;
  const parts = s.text.split(/\n(?=\(\d+(?:\.\d+)*\) )/);
  const [start, end = start] = (sub || "1").split("-");
  const index = number => parts.findIndex((line, i) =>
    (i ? line : line.slice(s.label.length).trimStart()).startsWith("(" + number + ")"));
  const first = index(start), last = index(end);
  return first >= 0 && last >= first ? parts.slice(first, last + 1).join("\n") : s.text;
}

function leadPassage(s, sub, topic) {
  const text = passage(s, sub, topic);
  const heading = topic ? "" : `<h4>${escape(sectionTitle(s))}</h4>`;
  const more = text === s.text ? "" : details("Read all of section " + s.label, [quote(s.text)]);
  return heading + sourceLink(s) + quote(text) + more + pendingChanges(s);
}

function ruleRow(r) {
  return details(`${r.instrument} · ${r.provision}${r.formCode ? " · " + r.formCode : ""}`, [
    `<p>${escape(r.summary)}</p>`,
    `<ul>${r.conditions.map(c => `<li>${escape(c)}</li>`).join("")}</ul>`,
    `<blockquote>${escape(r.verbatimQuote)}</blockquote>`,
    `<small>${escape(r.id)}${r.quoteVerified ? " · Quote checked against e-Laws" : ""}</small>`,
    ...r.overrides.map(o => `<p>${escape(o.relation)} → ${escape(o.targetRuleId)}</p>`),
  ]);
}

function sectionKey(s) {
  const reg = s.instrument.match(/\d+\/\d+/)?.[0];
  return reg ? reg + ":" + s.label : s.kind === "rules" ? "rule:" + s.label : s.label;
}

// Match whole terms. Short codes such as N1 must never match N12 or N13.
const stop = new Set("a an the in on of by at for from what why is are was were how many does do did to about i we no my our your me if have has can would should could will it this that also am or and as into apply when much landlord landlords tenant tenants ontario tenancy rta ltb apartment rental home unit".split(" "));
function terms(text) {
  return (text.toLowerCase().match(/[a-z0-9]+/g) || [])
    .filter(t => t.length > 1 && !stop.has(t))
    .map(t => t.length > 4 ? t.replace(/s$/, "") : t);
}

function ranked(items, words, title, body, limit) {
  if (!words.length) return [];
  return items.map(item => {
    const heading = new Set(terms(title(item))), content = new Set(terms(body(item)));
    let score = 0, matched = 0;
    for (const word of words) {
      if (heading.has(word)) score += 5;
      else if (content.has(word)) score += 1;
      else continue;
      matched++;
    }
    return { item, score: matched >= words.length / 2 ? score : 0 };
  }).filter(x => x.score).sort((a, b) => b.score - a.score).slice(0, limit).map(x => x.item);
}

export function renderAnswer(bundle, question) {
  const raw = question.trim().toLowerCase();
  if (!raw) return "";
  const query = raw.replace(/\b([nlt])[- ](\d+)\b/g, "$1$2").replace(/[^a-z0-9]+/g, " ");
  const codes = [...new Set(query.toUpperCase().match(/\b(?:[NALT]\d+|2229E)\b/g))];
  const reg = raw.match(/\b\d{1,3}\/\d{2}\b/)?.[0];
  const citation = raw.match(/(?:\b(section|subsection|(?<![’\x27])s\.?|rule|rta)|§)\s*(\d+(?:\.\d+)*)\b(?!\/)(?:\s*\(([\da-z.]+)\))?/)
    || raw.match(/^(\s*)(\d+(?:\.\d+)*)(?:\s*\(([\da-z.]+)\))?$/);
  const label = citation?.[2] || "";
  const key = reg ? reg + ":" + label : (citation?.[1] === "rule" ? "rule:" : "") + label;
  const direct = !!reg || !!label;
  let topic;
  if (!direct) {
    // A related form may cover many subjects. Only choose a short explanation
    // when the question or form code identifies the subject on its own.
    const byText = topics.find(t => t.match.test(query) && codes.every(code => t.forms?.split(" ").includes(code)));
    if (byText) topic = byText;
    else if (codes.length === 1) {
      topic = topics.find(t => t.primary?.includes(codes[0]));
    }
  }
  const collection = [...bundle.sections, ...(bundle.supplements || [])];
  const lead = topic?.lead?.(query);
  const sub = citation?.[3] || lead?.match(/\((.+)\)/)?.[1];
  let sections, rules, forms, guides;
  if (topic || direct || codes.length) {
    const keys = topic ? topic.sections.split(" ") : direct ? [key] : [];
    if (lead) {
      const first = lead.split("(")[0];
      keys.sort((a, b) => Number(b === first) - Number(a === first));
    }
    sections = reg && !label ? collection.filter(s => sectionKey(s).startsWith(key))
      : keys.flatMap(k => collection.filter(s => sectionKey(s) === k));
    rules = bundle.rules.filter(r => codes.includes(r.formCode) || sections.some(s =>
      r.instrument === s.instrument && r.provision.replace(/\([^)]*\)/g, "").match(/\d+(?:\.\d+)*/g)?.includes(s.label)));
    const formCodes = [...new Set([...codes, ...(topic?.forms?.split(" ") || []), ...rules.map(r => r.formCode)])];
    forms = formCodes.map(code => bundle.forms.find(f => f.code === code)).filter(Boolean);
    guides = bundle.companions.filter(d => topic?.guides?.includes(Number(d.title.match(/Guideline (\d+)$/)?.[1])));
  } else {
    const words = [...new Set(terms(raw))].slice(0, 16);
    sections = ranked(collection.filter(s => !s.repealed && !s.notInForce), words, s => s.headnote, s => s.text, 6);
    rules = ranked(bundle.rules, words, r => r.summary, r => r.conditions.join(" ") + " " + r.verbatimQuote, 3);
    forms = ranked(bundle.forms, words, f => f.name, () => "", 3);
    guides = ranked(bundle.companions, words, d => d.title, d => d.excerpt, 2);
  }

  let title = "No close match";
  let body = "Try a topic like rent increases, a form like N4 or a section like 48.1.";
  if (topic) {
    title = topic.title;
    body = "";
  } else if (direct && sections.length) {
    title = bundle.summary.instruments.find(i => i.slug === sections[0].slug)?.title || sections[0].instrument;
    body = "";
  } else if (codes.length && forms.length) {
    title = forms[0].name;
    body = "";
  } else if (sections.length || rules.length || forms.length || guides.length) {
    title = "Related sources";
    body = "Choose a source below to check whether it covers your situation.";
  }
  const primary = (topic || (direct && label)) && sections[0];
  const sources = sections.slice(primary ? 1 : 0).map(sectionRow);
  const explanation = topic ? details("In plain language", [
    `<p>${escape(topic.text)}</p>`,
    ...[topic.source, topic.extraSource].filter(Boolean).map(source => `<p>${link(...source)}</p>`),
  ]) : "";
  const formLinks = forms.map(renderFormLink);
  if (forms.some(f => f.code !== "2229E")) formLinks.unshift(`<p>${link("Current Board forms and instructions", "https://tribunalsontario.ca/ltb/forms-filing-and-fees/")}</p>`);
  return `<div class="answer-box">
    <h3>${escape(title)}</h3>
    ${body ? `<p>${escape(body)}</p>` : ""}
    ${primary ? leadPassage(primary, sub, !!topic) : ""}
    ${explanation}
    ${sources.join("")}
    ${details("Forms and instructions", formLinks)}
    ${details("Board guidelines", guides.map(d => details(d.title, [`<p class="pre-wrap">${escape(d.excerpt)}</p>`])))}
    ${details("Rule summaries and conditions", rules.map(ruleRow))}
  </div>`;
}
