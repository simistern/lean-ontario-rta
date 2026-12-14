import OnRta.Rules

/-!
# Rules.Operational: executable, kernel-proved Ontario RTA decision procedures

Reflects the Residential Tenancies Act, 2006 (S.O. 2006, c. 17) and its regulations
as consolidated to November 27, 2026 (including Bill 60 / `2025, c. 14, Sched. 12`
and O. Reg. 178/26, 240/26, 308/26 effective September 21, 2026).

Every check is a pure decidable Lean 4 function with kernel-proved theorems.
-/

namespace Rules.Operational

/-! ## 1. Act Coverage & Rent Control Exemption (s. 5, s. 6.1) -/

structure CoverageInput where
  sharesKitchenOrBathWithOwnerFamily : Bool
  seasonalOrVacation : Bool
  commercialPremises : Bool
  firstOccupiedForResidentialAfterNov15_2018 : Bool
  deriving DecidableEq, Repr

inductive CoverageResult where
  | exemptFromAct (reason : String) (citation : String)
  | coveredRentControlExempt (citation : String)
  | coveredFull (citation : String)
  deriving DecidableEq, Repr

def checkCoverage (c : CoverageInput) : CoverageResult :=
  if c.sharesKitchenOrBathWithOwnerFamily then
    .exemptFromAct "Tenant shares a bathroom or kitchen with the owner or owner's immediate family" "RTA s. 5(i)"
  else if c.seasonalOrVacation then
    .exemptFromAct "Living accommodation intended for seasonal or temporary vacation use" "RTA s. 5(a)"
  else if c.commercialPremises then
    .exemptFromAct "Premises occupied for business or agricultural purposes (non-residential)" "RTA s. 5(j)"
  else if c.firstOccupiedForResidentialAfterNov15_2018 then
    .coveredRentControlExempt "RTA s. 6.1 (covered by RTA, exempt from s. 120 guideline rent cap)"
  else
    .coveredFull "RTA s. 3(1) (fully covered, including s. 120 rent control)"

theorem shared_kitchen_exempt :
    checkCoverage { sharesKitchenOrBathWithOwnerFamily := true, seasonalOrVacation := false,
                    commercialPremises := false, firstOccupiedForResidentialAfterNov15_2018 := false }
    = .exemptFromAct "Tenant shares a bathroom or kitchen with the owner or owner's immediate family" "RTA s. 5(i)" := by
  decide

theorem post_nov2018_rent_control_exempt :
    checkCoverage { sharesKitchenOrBathWithOwnerFamily := false, seasonalOrVacation := false,
                    commercialPremises := false, firstOccupiedForResidentialAfterNov15_2018 := true }
    = .coveredRentControlExempt "RTA s. 6.1 (covered by RTA, exempt from s. 120 guideline rent cap)" := by
  decide

/-! ## 2. Notices of Termination (N4, N5, N6, N7, N8, N12, N13) -/

inductive NoticeKind where
  | n4NonPayment        -- s. 59 + O. Reg. 308/26 (7 days, effective Sept 21, 2026)
  | n5First             -- s. 62/64 (20 days, voidable within 7 days)
  | n5SecondWithin6Mo   -- s. 68 (14 days, not voidable)
  | n6IllegalAct        -- s. 61 (10 days for drug/serious or 20 days general)
  | n7ImpairedSafety    -- s. 63/66 (10 days)
  | n8EndOfTerm         -- s. 58 (60 days, end of period/term)
  | n12PersonalUse      -- s. 48/48.1 (60 days min; 1 month comp unless >=120 days notice under s. 48.1(2))
  | n13DemolitionRepair -- s. 50/52/54 (120 days min, end of period/term)
  deriving DecidableEq, Repr

structure NoticeInput where
  kind : NoticeKind
  noticeDaysGiven : Nat
  endsOnLastDayOfPeriodOrTerm : Bool
  compensationMonthsOffered : Nat
  complexHasAtLeastFiveUnits : Bool := false
  isN13RepairRatherThanDemo : Bool := false
  isN6SeriousDrugOffence : Bool := false
  deriving DecidableEq, Repr

structure NoticeVerdict where
  valid : Bool
  minDaysRequired : Nat
  mustEndOnPeriodEnd : Bool
  requiredCompensationMonths : Nat
  issues : List String
  citation : String
  deriving DecidableEq, Repr

def requiredMinDays (k : NoticeKind) (seriousN6 : Bool) : Nat :=
  match k with
  | .n4NonPayment => 7         -- RTA s. 59(1) as amended by 2025, c. 14, Sched. 12, s. 4
  | .n5First => 20             -- RTA s. 62(2)(a) / s. 64(2)
  | .n5SecondWithin6Mo => 14   -- RTA s. 68(2)
  | .n6IllegalAct => if seriousN6 then 10 else 20  -- RTA s. 61(2)
  | .n7ImpairedSafety => 10    -- RTA s. 63(1) / s. 66(2)
  | .n8EndOfTerm => 60         -- RTA s. 58(2)
  | .n12PersonalUse => 60      -- RTA s. 48(2)
  | .n13DemolitionRepair => 120 -- RTA s. 50(2)

def requiresPeriodEnd : NoticeKind → Bool
  | .n8EndOfTerm | .n12PersonalUse | .n13DemolitionRepair => true
  | _ => false

def requiredCompMonths (inp : NoticeInput) : Nat :=
  match inp.kind with
  | .n12PersonalUse =>
    -- RTA s. 48.1(2) (Bill 60): no compensation required if >= 120 days notice ending at period/term end
    if inp.noticeDaysGiven >= 120 && inp.endsOnLastDayOfPeriodOrTerm then 0 else 1
  | .n13DemolitionRepair =>
    if inp.complexHasAtLeastFiveUnits then 3
    else if inp.isN13RepairRatherThanDemo then 1
    else 1
  | _ => 0

def noticeCitation : NoticeKind → String
  | .n4NonPayment => "RTA s. 59(1); O. Reg. 308/26"
  | .n5First => "RTA ss. 62, 64"
  | .n5SecondWithin6Mo => "RTA s. 68"
  | .n6IllegalAct => "RTA s. 61"
  | .n7ImpairedSafety => "RTA ss. 63, 66"
  | .n8EndOfTerm => "RTA s. 58"
  | .n12PersonalUse => "RTA ss. 48, 48.1; O. Reg. 240/26"
  | .n13DemolitionRepair => "RTA ss. 50, 52, 53, 54"

def checkNotice (inp : NoticeInput) : NoticeVerdict :=
  let minDays := requiredMinDays inp.kind inp.isN6SeriousDrugOffence
  let needEnd := requiresPeriodEnd inp.kind
  let reqComp := requiredCompMonths inp
  let i1 := if inp.noticeDaysGiven < minDays then
      [s!"Insufficient notice period: gave {inp.noticeDaysGiven} days, minimum is {minDays} days"]
    else []
  let i2 := if needEnd && !inp.endsOnLastDayOfPeriodOrTerm then
      ["Termination date must be the last day of a rental period or fixed term"]
    else []
  let i3 := if inp.compensationMonthsOffered < reqComp then
      [s!"Insufficient statutory compensation: offered {inp.compensationMonthsOffered} mo, required {reqComp} mo"]
    else []
  let issues := i1 ++ i2 ++ i3
  {
    valid := issues.isEmpty
    minDaysRequired := minDays
    mustEndOnPeriodEnd := needEnd
    requiredCompensationMonths := reqComp
    issues := issues
    citation := noticeCitation inp.kind
  }

theorem n4_requires_7_days_under_2026_rta (d : Nat) (h : d < 7) :
    (checkNotice { kind := .n4NonPayment, noticeDaysGiven := d,
                   endsOnLastDayOfPeriodOrTerm := false, compensationMonthsOffered := 0 }).valid = false := by
  simp [checkNotice, requiredMinDays, requiresPeriodEnd, requiredCompMonths]
  omega

theorem n12_60_days_requires_1_month_comp :
    (checkNotice { kind := .n12PersonalUse, noticeDaysGiven := 60,
                   endsOnLastDayOfPeriodOrTerm := true, compensationMonthsOffered := 0 }).valid = false := by
  decide

theorem n12_120_days_waives_compensation_s48_1_2 :
    (checkNotice { kind := .n12PersonalUse, noticeDaysGiven := 120,
                   endsOnLastDayOfPeriodOrTerm := true, compensationMonthsOffered := 0 }).valid = true := by
  decide

theorem n13_requires_120_days (d : Nat) (h : d < 120) :
    (checkNotice { kind := .n13DemolitionRepair, noticeDaysGiven := d,
                   endsOnLastDayOfPeriodOrTerm := true, compensationMonthsOffered := 3,
                   complexHasAtLeastFiveUnits := true }).valid = false := by
  simp [checkNotice, requiredMinDays, requiresPeriodEnd, requiredCompMonths]
  omega

/-! ## 3. Rent Increase Validator (ss. 6.1, 116, 119, 120, 126) -/

structure RentIncreaseInput where
  noticeDaysGiven : Nat
  monthsSinceLastIncreaseOrStart : Nat
  proposedIncreaseBps : Nat      -- basis points (e.g. 250 = 2.50%)
  guidelineBps : Nat             -- annual guideline in bps (e.g. 210 = 2.10% for 2026)
  exemptUnderSec6_1 : Bool       -- first occupied for residential purposes after Nov 15, 2018
  hasApprovedAgiOrder : Bool     -- LTB order under s. 126
  usedApprovedForm : Bool        -- Form N1 / N2
  deriving DecidableEq, Repr

structure RentIncreaseVerdict where
  valid : Bool
  issues : List String
  citation : String
  deriving DecidableEq, Repr

def checkRentIncrease (r : RentIncreaseInput) : RentIncreaseVerdict :=
  let i1 := if r.noticeDaysGiven < 90 then
      [s!"RTA s. 116(1): at least 90 days written notice required (gave {r.noticeDaysGiven})"]
    else []
  let i2 := if !r.usedApprovedForm then
      ["RTA s. 116(3): notice must be in a form approved by the Board (N1 or N2)"]
    else []
  let i3 := if r.monthsSinceLastIncreaseOrStart < 12 then
      [s!"RTA s. 119(1): at least 12 months must elapse since tenancy start or last increase (only {r.monthsSinceLastIncreaseOrStart} mo)"]
    else []
  let i4 := if !r.exemptUnderSec6_1 && !r.hasApprovedAgiOrder && r.proposedIncreaseBps > r.guidelineBps then
      [s!"RTA s. 120(1): proposed increase ({r.proposedIncreaseBps} bps) exceeds annual guideline ({r.guidelineBps} bps) without s. 126 AGI order"]
    else []
  let issues := i1 ++ i2 ++ i3 ++ i4
  {
    valid := issues.isEmpty
    issues := issues
    citation := if r.exemptUnderSec6_1 then "RTA ss. 6.1, 116, 119" else "RTA ss. 116, 119, 120, 126"
  }

theorem rent_increase_under_90_days_invalid (d : Nat) (h : d < 90) :
    (checkRentIncrease { noticeDaysGiven := d, monthsSinceLastIncreaseOrStart := 12,
                         proposedIncreaseBps := 200, guidelineBps := 210,
                         exemptUnderSec6_1 := false, hasApprovedAgiOrder := false,
                         usedApprovedForm := true }).valid = false := by
  simp [checkRentIncrease]
  omega

theorem rent_increase_above_guideline_valid_when_sec6_1_exempt :
    (checkRentIncrease { noticeDaysGiven := 90, monthsSinceLastIncreaseOrStart := 12,
                         proposedIncreaseBps := 1000, guidelineBps := 210,
                         exemptUnderSec6_1 := true, hasApprovedAgiOrder := false,
                         usedApprovedForm := true }).valid = true := by
  decide

/-! ## 4. Landlord Right of Entry (ss. 26, 27) -/

structure EntryInput where
  isEmergency : Bool
  tenantConsentedAtTime : Bool
  writtenNoticeHours : Nat
  entryHour24 : Nat        -- 0..23
  specifiesReasonAndTime : Bool
  deriving DecidableEq, Repr

def checkEntry (e : EntryInput) : Bool × String :=
  if e.isEmergency then
    (true, "Lawful entry without notice in case of emergency (RTA s. 26(1)(a))")
  else if e.tenantConsentedAtTime then
    (true, "Lawful entry without notice with tenant consent at time of entry (RTA s. 26(1)(b))")
  else if e.writtenNoticeHours >= 24 && e.entryHour24 >= 8 && e.entryHour24 < 20 && e.specifiesReasonAndTime then
    (true, "Lawful entry with >=24h written notice between 8 a.m. and 8 p.m. (RTA s. 27)")
  else
    (false, "Unlawful entry: requires emergency/consent (s. 26) or >=24h written notice stating reason & time between 8 a.m. and 8 p.m. (s. 27)")

theorem entry_at_22h_without_emergency_unlawful :
    (checkEntry { isEmergency := false, tenantConsentedAtTime := false,
                  writtenNoticeHours := 24, entryHour24 := 22,
                  specifiesReasonAndTime := true }).1 = false := by
  decide

/-! ## 5. LTB Request to Review an Order (s. 209(2)-(3) + O. Reg. 178/26) -/

inductive ReviewGround where
  | unableToParticipate
  | seriousError
  | newEvidence
  | mereDisagreement
  deriving DecidableEq, Repr

def checkReviewRequest (daysSinceOrderIssued : Nat) (ground : ReviewGround) : Bool × String :=
  if daysSinceOrderIssued > 15 then
    (false, "Out of time: RTA s. 209(3) (effective 2026) requires submission within 15 days of order issuance unless extended")
  else
    match ground with
    | .mereDisagreement =>
      (false, "Not a prescribed ground under O. Reg. 178/26 s. 1(1): review is limited to inability to participate, serious error, or qualifying new evidence")
    | _ =>
      (true, "Timely (<=15 days under RTA s. 209(3)) and states a prescribed review ground under O. Reg. 178/26 s. 1(1)")

theorem review_after_15_days_out_of_time (d : Nat) (h : d > 15) :
    (checkReviewRequest d .seriousError).1 = false := by
  unfold checkReviewRequest
  simp [h]

theorem review_mere_disagreement_rejected :
    (checkReviewRequest 5 .mereDisagreement).1 = false := by
  decide

end Rules.Operational
