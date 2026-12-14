/-!
# OnRta.Rules: typed operational rules layer for Ontario's Residential Tenancies Act

Inspired by `CaLaw.Rules` in `richardsondx/lean-canadian-law`, extended with
executable Ontario RTA domain types (notice periods, rent increases, exemptions,
right of entry, and LTB review/filing deadlines) so both Lean kernel proofs and
the zero-API-call local web frontend share one verified specification.
-/

namespace OnRta.Rules

/-- Normative category of an encoded RTA / Regulation / LTB provision. -/
inductive RuleKind where
  | duty
  | prohibition
  | permission
  | definition
  | applicationGate
  | saving
  | noticeRequirement
  | compensation
  | deadline
  deriving DecidableEq, Repr

/-- Relationship for a statutory override or cross-rule dependency edge. -/
inductive OverrideRelation where
  | subjectTo
  | notwithstanding
  | exceptionTo
  | prescribesDetailFor
  | implementsFormFor
  deriving DecidableEq, Repr

/-- Typed statutory quantity (notice days, months, rent-month compensation, percentages). -/
inductive Quantity where
  | days (n : Nat)
  | months (n : Nat)
  | years (n : Nat)
  | hours (n : Nat)
  | rentMonths (n : Nat)
  | percentBps (bps : Nat) -- basis points: e.g. 250 = 2.50%
  deriving DecidableEq, Repr

/-- Directed edge from one encoded rule to another ("subject to", "notwithstanding", etc.). -/
structure OverrideEdge where
  targetRuleId : String
  relation : OverrideRelation
  quote : String
  targetEncoded : Bool := true
  deriving DecidableEq, Repr

/-- One typed operational rule grounded in a specific RTA/Regulation/LTB provision. -/
structure RtaRule where
  id : String
  instrument : String
  provision : String
  formCode : String := ""
  kind : RuleKind
  summary : String
  conditions : List String
  quantities : List (String × Quantity) := []
  overrides : List OverrideEdge := []
  verbatimQuote : String
  deriving DecidableEq, Repr

/-- Check that every override edge marked `targetEncoded = true` resolves to an encoded rule ID. -/
def unresolvedOverrides (rules : List RtaRule) : List (String × String) :=
  let ids := rules.map fun r => r.id
  rules.foldl (fun acc r =>
    let bad := r.overrides.filterMap fun e =>
      if e.targetEncoded && !(ids.contains e.targetRuleId) then
        some (r.id, e.targetRuleId)
      else
        none
    acc ++ bad) []

/-- Check that all rule IDs in the catalog are unique. -/
def duplicateRuleIdsAux (seen : List String) : List RtaRule → List String
  | [] => []
  | r :: rest =>
    if seen.contains r.id then r.id :: duplicateRuleIdsAux seen rest
    else duplicateRuleIdsAux (r.id :: seen) rest

def duplicateRuleIds (rules : List RtaRule) : List String :=
  duplicateRuleIdsAux [] rules

end OnRta.Rules
