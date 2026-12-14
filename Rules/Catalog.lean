import OnRta.Rules

/-!
# Rules.Catalog: typed statutory rules catalog for Ontario's Residential Tenancies Act

Encodes core operational provisions across the RTA (S.O. 2006, c. 17), its regulations
(O. Reg. 516/06, 517/06, 9/18, 178/26, 240/26, 308/26), and LTB Rules of Procedure
as typed `RtaRule` values with override edges and verbatim quotes.
Kernel-checked proofs ensure every override edge resolves and all rule IDs are unique.
-/

open OnRta.Rules

namespace Rules.Catalog

def catalog : List RtaRule := [
  {
    id := "RTA-1"
    instrument := "S.O. 2006, c. 17"
    provision := "s. 1"
    kind := .definition
    summary := "Purposes of the Act: protect residential tenants from unlawful rent increases and unlawful evictions, balance rights and responsibilities."
    conditions := ["Applies to residential tenancies (except Part V.1 co-op housing)"]
    verbatimQuote := "The purposes of this Act are to provide protection for residential tenants from unlawful rent increases and unlawful evictions"
  },
  {
    id := "RTA-3-1"
    instrument := "S.O. 2006, c. 17"
    provision := "s. 3(1)"
    kind := .applicationGate
    summary := "Act applies to rental units in residential complexes despite any agreement or waiver to the contrary."
    conditions := ["Rental unit in a residential complex"]
    overrides := [{ targetRuleId := "RTA-5", relation := .subjectTo, quote := "except as otherwise provided in this Act" }]
    verbatimQuote := "This Act, except Part V.1, applies with respect to rental units in residential complexes, despite any other Act and despite any agreement or waiver to the contrary."
  },
  {
    id := "RTA-5"
    instrument := "S.O. 2006, c. 17"
    provision := "s. 5"
    kind := .applicationGate
    summary := "Full exemptions from the Act, including shared bathroom/kitchen with owner or owner's immediate family (s. 5(i)), seasonal vacation units (s. 5(a)), and commercial premises (s. 5(j))."
    conditions := ["Exempt accommodation listed in s. 5(a)-(n)"]
    verbatimQuote := "This Act does not apply with respect to, ... (i) living accommodation whose occupant or occupants are required to share a bathroom or kitchen facility with the owner"
  },
  {
    id := "RTA-6-1"
    instrument := "S.O. 2006, c. 17"
    provision := "s. 6.1"
    kind := .applicationGate
    summary := "Partial exemption from rent control (s. 120 guideline cap) for new buildings, additions, and qualifying new basement/secondary units first occupied for residential purposes after November 15, 2018."
    conditions := ["First occupied for residential purposes after November 15, 2018", "Meets s. 6.1(2) or (3) criteria"]
    overrides := [{ targetRuleId := "RTA-120", relation := .exceptionTo, quote := "Sections 120, 121, 122, 126, 127, 129, 131, 132 and 133 do not apply" }]
    verbatimQuote := "Sections 120, 121, 122, 126, 127, 129, 131, 132, 133, 165 and 167 do not apply on and after the commencement date with respect to a rental unit if the requirements set out in one of the following paragraphs are met"
  },
  {
    id := "RTA-12-1"
    instrument := "S.O. 2006, c. 17"
    provision := "s. 12.1"
    formCode := "2229E"
    kind := .duty
    summary := "Written tenancy agreements for prescribed classes must use the Ontario Standard Form of Lease (2229E); tenant may demand one and withhold up to 1 month's rent if not provided within 21 days."
    conditions := ["Tenancy agreement entered into on or after April 30, 2018 for a prescribed class under O. Reg. 9/18"]
    quantities := [("landlordResponseDays", .days 21), ("maxWithholdRent", .rentMonths 1)]
    overrides := [{ targetRuleId := "OREG-9-18-1", relation := .prescribesDetailFor, quote := "prescribed class" }]
    verbatimQuote := "Every tenancy agreement that is entered into in respect of a tenancy of a prescribed class on or after the date prescribed for that class of tenancies shall comply with the following requirements"
  },
  {
    id := "OREG-9-18-1"
    instrument := "O. Reg. 9/18"
    provision := "s. 1-2"
    formCode := "2229E"
    kind := .definition
    summary := "Prescribes private residential tenancies (excluding care homes, mobile home sites, social housing, etc.) that must use the Standard Form of Lease."
    conditions := ["Tenancy entered on or after April 30, 2018"]
    verbatimQuote := "Tenancy agreements for tenancies of a prescribed class"
  },
  {
    id := "RTA-20"
    instrument := "S.O. 2006, c. 17"
    provision := "s. 20(1)"
    formCode := "T6"
    kind := .duty
    summary := "Landlord is responsible for providing and maintaining a residential complex and rental units in a good state of repair and fit for habitation, complying with health, safety, housing and maintenance standards."
    conditions := ["Applies even if tenant was aware of state of non-repair before entering tenancy"]
    overrides := [{ targetRuleId := "OREG-517-06-1", relation := .prescribesDetailFor, quote := "maintenance standards" }]
    verbatimQuote := "A landlord is responsible for providing and maintaining a residential complex, including the rental units in it, in a good state of repair and fit for habitation and for complying with health, safety, housing and maintenance standards."
  },
  {
    id := "OREG-517-06-1"
    instrument := "O. Reg. 517/06"
    provision := "ss. 1-51"
    kind := .duty
    summary := "Provincial maintenance standards (heat >=20C Sept 1 to June 15, hot/cold water, structural soundness, pest control, locks) where no municipal property standards by-law applies."
    conditions := ["Municipality has no property standards by-law or provincial enforcement applies under RTA s. 224"]
    verbatimQuote := "Maintenance Standards"
  },
  {
    id := "RTA-26"
    instrument := "S.O. 2006, c. 17"
    provision := "s. 26"
    kind := .permission
    summary := "Landlord may enter a rental unit without written notice only in an emergency, with tenant consent at the time of entry, for housekeeping under the agreement, or to show the unit to prospective tenants after notice of termination."
    conditions := ["Emergency, contemporaneous consent, agreed cleaning, or post-termination showing (8am-8pm with reasonable effort to inform)"]
    verbatimQuote := "A landlord may enter a rental unit at any time without written notice, (a) in cases of emergency; or (b) if the tenant consents to the entry at the time of entry."
  },
  {
    id := "RTA-27"
    instrument := "S.O. 2006, c. 17"
    provision := "s. 27"
    kind := .noticeRequirement
    summary := "Landlord may enter a rental unit upon at least 24 hours written notice specifying the reason, day, and time of entry between 8 a.m. and 8 p.m."
    conditions := ["Reason listed in s. 27(1)-(2)", "Written notice >= 24 hours", "Entry window 8 a.m. to 8 p.m."]
    quantities := [("minNoticeHours", .hours 24)]
    verbatimQuote := "A landlord may enter a rental unit in accordance with written notice given to the tenant at least 24 hours before the time of entry"
  },
  {
    id := "RTA-48"
    instrument := "S.O. 2006, c. 17"
    provision := "s. 48"
    formCode := "N12"
    kind := .noticeRequirement
    summary := "Landlord's own use termination (N12): requires good-faith residential occupation for at least 1 year by landlord, spouse, child/parent, or caregiver; minimum 60 days notice ending on last day of rental period or fixed term."
    conditions := ["Good faith personal residential occupation >= 1 year", "Notice >= 60 days", "Ends on last day of period/term"]
    quantities := [("minNoticeDays", .days 60), ("minOccupancyYears", .years 1)]
    overrides := [
      { targetRuleId := "RTA-48-1", relation := .subjectTo, quote := "compensate a tenant" },
      { targetRuleId := "RTA-57", relation := .subjectTo, quote := "bad faith" }
    ]
    verbatimQuote := "A landlord may, by notice, terminate a tenancy if the landlord in good faith requires possession of the rental unit for the purpose of residential occupation for a period of at least one year"
  },
  {
    id := "RTA-48-1"
    instrument := "S.O. 2006, c. 17"
    provision := "s. 48.1(1)-(2)"
    formCode := "N12"
    kind := .compensation
    summary := "N12 compensation: 1 month's rent or acceptable alternative unit, EXCEPT under s. 48.1(2) (Bill 60, effective 2026) no compensation is required if the landlord gives >=120 days notice ending at the end of a period or fixed term."
    conditions := ["Notice given under s. 48", "Waived if >= 120 days notice ending at period/term end under s. 48.1(2)"]
    quantities := [("defaultCompensation", .rentMonths 1), ("waiverNoticeDays", .days 120)]
    verbatimQuote := "Subject to subsection (2), a landlord shall compensate a tenant in an amount equal to one month's rent or offer the tenant another rental unit acceptable to the tenant"
  },
  {
    id := "RTA-49"
    instrument := "S.O. 2006, c. 17"
    provision := "s. 49"
    formCode := "N12"
    kind := .noticeRequirement
    summary := "Purchaser's own use termination (N12): applies to residential complexes with <=3 units (or a condominium unit) under a binding agreement of purchase and sale; minimum 60 days notice + 1 month compensation (s. 49.1)."
    conditions := ["Complex <= 3 units or condo unit", "Agreement of purchase and sale", "Purchaser good-faith occupancy", "Notice >= 60 days"]
    quantities := [("minNoticeDays", .days 60), ("compensation", .rentMonths 1)]
    verbatimQuote := "A landlord of a residential complex that contains no more than three residential units who has entered into an agreement of purchase and sale"
  },
  {
    id := "RTA-50"
    instrument := "S.O. 2006, c. 17"
    provision := "s. 50"
    formCode := "N13"
    kind := .noticeRequirement
    summary := "Demolition, conversion, or extensive repairs requiring building permit and vacant possession (N13): minimum 120 days notice ending on last day of period/term, statutory compensation (ss. 52, 54), and tenant right of first refusal (s. 53)."
    conditions := ["Demolition, non-residential conversion, or permit-requiring extensive repairs", "Notice >= 120 days", "Ends on last day of period/term"]
    quantities := [("minNoticeDays", .days 120), ("compFivePlusUnits", .rentMonths 3), ("compUnderFiveUnits", .rentMonths 1)]
    verbatimQuote := "The date for termination specified in the notice shall be at least 120 days after the notice is given and shall be the day a period of the tenancy ends or, where the tenancy is for a fixed term, the end of the term."
  },
  {
    id := "RTA-57"
    instrument := "S.O. 2006, c. 17"
    provision := "s. 57"
    formCode := "T5"
    kind := .saving
    summary := "Former tenant's bad-faith application (T5) for N12/N13 notices where landlord/purchaser fails to occupy within the prescribed period (O. Reg. 240/26) or re-lists/demolishes in bad faith."
    conditions := ["Former tenant vacated due to s. 48, 49, or 50 notice", "Application within 1 year of vacating"]
    quantities := [("limitationYears", .years 1)]
    overrides := [{ targetRuleId := "OREG-240-26-1", relation := .prescribesDetailFor, quote := "prescribed period" }]
    verbatimQuote := "The Board may make an order described in subsection (3) if, on application by a former tenant of a rental unit, the Board determines that, (a) the landlord gave a notice of termination under section 48 in bad faith"
  },
  {
    id := "OREG-240-26-1"
    instrument := "O. Reg. 240/26"
    provision := "s. 1"
    kind := .deadline
    summary := "Prescribes the occupancy window under RTA s. 57(6.1): 60 days after the termination date specified in an N12 notice when the tenant vacates on or before that date."
    conditions := ["Applies to s. 48(1) N12 notices for s. 57(6.1) bad-faith presumption"]
    quantities := [("prescribedOccupancyDays", .days 60)]
    verbatimQuote := "In the case that the tenant vacates the rental unit on or before the date specified in the notice of termination given by the landlord under subsection 48 (1) of the Act, 60 days after the date specified in the notice."
  },
  {
    id := "RTA-58"
    instrument := "S.O. 2006, c. 17"
    provision := "s. 58"
    formCode := "N8"
    kind := .noticeRequirement
    summary := "Termination at end of term or period (N8) for persistent late payment of rent, ceasing to qualify for subsidized/employment housing, or failed condo purchase; minimum 60 days notice."
    conditions := ["Ground in s. 58(1)", "Notice >= 60 days", "Ends on last day of period/term"]
    quantities := [("minNoticeDays", .days 60)]
    verbatimQuote := "The tenant has persistently failed to pay rent on the date it becomes due and payable."
  },
  {
    id := "RTA-59"
    instrument := "S.O. 2006, c. 17"
    provision := "s. 59"
    formCode := "N4"
    kind := .noticeRequirement
    summary := "Non-payment of rent termination (N4): as amended by Bill 60 (2025, c. 14, Sched. 12, s. 4), effective not earlier than the 7th day after notice is given; tenant may void by paying arrears on or before termination date."
    conditions := ["Rent lawfully owing unpaid", "Notice >= 7 days", "Voidable by paying arrears on or before termination date"]
    quantities := [("minNoticeDays", .days 7)]
    overrides := [{ targetRuleId := "OREG-308-26-1", relation := .implementsFormFor, quote := "form" }]
    verbatimQuote := "If a tenant fails to pay rent lawfully owing under a tenancy agreement, the landlord may give the tenant notice of termination of the tenancy effective not earlier than the 7th day after the notice is given."
  },
  {
    id := "OREG-308-26-1"
    instrument := "O. Reg. 308/26"
    provision := "s. 1"
    formCode := "N4"
    kind := .duty
    summary := "Prescribes Version 1 of Form N4 ('Notice to End Your Tenancy Early for Non-payment of Rent (N4)') for notices under RTA s. 59."
    conditions := ["Notice given under RTA s. 59 on or after September 21, 2026"]
    verbatimQuote := "A notice of termination given by a landlord under section 59 of the Act for the failure of a tenant to pay rent lawfully owing under a tenancy agreement shall be in version 1 of the form titled"
  },
  {
    id := "RTA-61"
    instrument := "S.O. 2006, c. 17"
    provision := "s. 61"
    formCode := "N6"
    kind := .noticeRequirement
    summary := "Termination for illegal act or illegal business (N6): 10 days notice for serious drug production/trafficking or 20 days general."
    conditions := ["Illegal act or illegal trade/business in unit or complex"]
    quantities := [("seriousMinDays", .days 10), ("generalMinDays", .days 20)]
    verbatimQuote := "A landlord may give a tenant notice of termination of the tenancy if the tenant or another occupant of the rental unit commits an illegal act"
  },
  {
    id := "RTA-62-64"
    instrument := "S.O. 2006, c. 17"
    provision := "ss. 62, 64, 68"
    formCode := "N5"
    kind := .noticeRequirement
    summary := "Damage or substantial interference with reasonable enjoyment (N5): 20 days notice on 1st notice (voidable if corrected within 7 days); 14 days on 2nd notice within 6 months (not voidable)."
    conditions := ["Undue damage (s. 62) or substantial interference (s. 64)"]
    quantities := [("firstNoticeDays", .days 20), ("voidWindowDays", .days 7), ("secondNoticeDays", .days 14), ("repeatWindowMonths", .months 6)]
    verbatimQuote := "A landlord may give a tenant notice of termination of the tenancy if the conduct of the tenant, another occupant of the rental unit or a person permitted in the residential complex by the tenant is such that it substantially interferes with the reasonable enjoyment"
  },
  {
    id := "RTA-63-66"
    instrument := "S.O. 2006, c. 17"
    provision := "ss. 63, 66"
    formCode := "N7"
    kind := .noticeRequirement
    summary := "Wilful undue damage or serious impairment of safety (N7): 10 days notice, not voidable."
    conditions := ["Wilful undue damage (s. 63) or serious safety impairment (s. 66)"]
    quantities := [("minNoticeDays", .days 10)]
    verbatimQuote := "Despite section 62, a landlord may give a tenant notice of termination of the tenancy that provides a termination date not earlier than the 10th day after the notice is given"
  },
  {
    id := "RTA-116"
    instrument := "S.O. 2006, c. 17"
    provision := "s. 116"
    formCode := "N1"
    kind := .noticeRequirement
    summary := "Rent increase notice: at least 90 days written notice in a Board-approved form (N1 or N2)."
    conditions := ["Written notice >= 90 days", "Board-approved form"]
    quantities := [("minNoticeDays", .days 90)]
    verbatimQuote := "A landlord shall not increase the rent charged to a tenant for a rental unit without first giving the tenant at least 90 days written notice of the landlord's intention to do so."
  },
  {
    id := "RTA-119"
    instrument := "S.O. 2006, c. 17"
    provision := "s. 119"
    kind := .prohibition
    summary := "12-month rent increase rule: rent may only be increased once every 12 months from tenancy start or last increase."
    conditions := ["At least 12 months elapsed"]
    quantities := [("minIntervalMonths", .months 12)]
    verbatimQuote := "A landlord who is lawfully entitled to increase the rent charged to a tenant for a rental unit may do so only if at least 12 months have elapsed"
  },
  {
    id := "RTA-120"
    instrument := "S.O. 2006, c. 17"
    provision := "s. 120"
    formCode := "N1"
    kind := .prohibition
    summary := "Annual rent increase guideline cap: landlord cannot exceed the provincial guideline without an LTB Above Guideline Increase (AGI) order (s. 126) or s. 121/123 agreement, unless unit is exempt under s. 6.1."
    conditions := ["Covered unit not exempt under s. 6.1"]
    quantities := [("guidelineCapMaxBps", .percentBps 250)]
    overrides := [{ targetRuleId := "RTA-6-1", relation := .subjectTo, quote := "section 6.1" }]
    verbatimQuote := "No landlord may increase the rent charged to a tenant, or to an assignee under section 95, during the term of their tenancy by more than the guideline"
  },
  {
    id := "RTA-209"
    instrument := "S.O. 2006, c. 17"
    provision := "s. 209(2)-(3)"
    kind := .deadline
    summary := "Request to review an LTB decision or order must be submitted within 15 days of issuance (amended by Bill 60) and is subject to prescribed limitations in O. Reg. 178/26."
    conditions := ["Submitted within 15 days of order issuance", "Meets a prescribed ground in O. Reg. 178/26"]
    quantities := [("reviewDeadlineDays", .days 15)]
    overrides := [{ targetRuleId := "OREG-178-26-1", relation := .subjectTo, quote := "prescribed limitations or conditions" }]
    verbatimQuote := "A request to review all or part of a decision or order of the Board shall be submitted within 15 days of the issuance of the decision or order"
  },
  {
    id := "OREG-178-26-1"
    instrument := "O. Reg. 178/26"
    provision := "s. 1"
    kind := .applicationGate
    summary := "Limits LTB review on request under s. 209(2) to three exclusive grounds: (1) party unable to participate for listed reasons, (2) serious error, or (3) qualifying new evidence."
    conditions := ["One of the 3 enumerated grounds in s. 1(1)"]
    verbatimQuote := "For the purposes of subsection 209 (2) of the Act, the power of the Board to review all or part of its decision or order on a person's request applies only if the Board determines that one of the following circumstances applies"
  }
]

theorem catalog_overrides_resolved : unresolvedOverrides catalog = [] := by decide
theorem catalog_ids_unique : duplicateRuleIds catalog = [] := by decide

end Rules.Catalog
