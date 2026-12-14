/-!
# OnRta.Basic: core types for formalized Ontario Residential Tenancies Law

Mirrors the architecture of `richardsondx/lean-canadian-law` and
`lexifina/lean-us-law`: every Ontario RTA instrument (Act, regulations,
and LTB Rules of Procedure) is encoded as plain Lean 4 structural data,
and cross-reference / structural integrity checks are decidable functions
proved by the Lean kernel via `decide`. Core Lean 4 only — no Mathlib.
-/

namespace OnRta

/-- One numbered subdivision inside a section.
    Encoded as `"kind:label"`, e.g. `"ss:(1)"` (subsection), `"p:a"` (paragraph/clause),
    `"sp:i"` (subparagraph), `"cl:1"` (subclause), `"def:Board"` (definition). -/
abbrev Sub := String

/-- One section or rule of an Ontario tenancy instrument.
    `ctx` is the Part (e.g. `"PART_V"`), `"SCHEDULE"`, or `"RULE_1"`.
    `repealed` marks repealed/revoked/omitted placeholder sections.
    `notInForce` marks e-Laws grey-background not-yet-in-force provisions. -/
structure Section where
  ctx : String
  label : String
  headnote : String
  repealed : Bool
  notInForce : Bool
  subs : List Sub
  deriving DecidableEq, Repr

/-- One consolidated instrument (statute, regulation, or LTB Rules of Procedure)
    as structural data.

    Each cross-reference is a `(site, target, pos)` triple where `pos` is the
    claimed index of `target` in its target list (or `list.length` when absent).
    This position-indexed representation lets the Lean kernel check resolution
    in O(1) lookup + string equality per reference via `decide`.
    - `internalRefs`: section/rule references within the same instrument.
    - `actRefs`: references from regulations or LTB Rules to `"section X of the Act"`
      (checked against `rtaSectionLabels` of S.O. 2006, c. 17).
    - `externalRefs`: references to other Ontario/federal statutes or regulations
      (checked against `knownInstruments`). -/
structure Instr where
  code : String
  citation : String
  title : String
  kind : String
  sections : List Section
  defs : List String
  internalRefs : List (String × String × Nat)
  actRefs : List (String × String × Nat)
  externalRefs : List (String × String × Nat)
  deriving DecidableEq, Repr

/-- Flat list of section labels in an instrument. -/
def labels (i : Instr) : List String :=
  i.sections.map fun s => s.label

/-- Live (non-repealed) section labels in an instrument. -/
def liveLabels (i : Instr) : List String :=
  (i.sections.filter fun s => !s.repealed).map fun s => s.label

/-- Safe list lookup by Nat index (compatible across Lean 4.x). -/
def getAt? {α : Type} : List α → Nat → Option α
  | [], _ => none
  | x :: _, 0 => some x
  | _ :: xs, n + 1 => getAt? xs n

/-- Internal references that point to no section of this instrument.
    An empty list is a clean pass. Kernel-proved per instrument. -/
def internalFaults (i : Instr) : List (String × String) :=
  let ls := labels i
  i.internalRefs.filterMap fun r =>
    if getAt? ls r.2.2 == some r.2.1 then none else some (r.1, r.2.1)

/-- References to "section X of the Act" that point to no section of the
    Residential Tenancies Act, 2006 (S.O. 2006, c. 17). Kernel-proved. -/
def actRefFaults (actLabels : List String) (i : Instr) : List (String × String) :=
  i.actRefs.filterMap fun r =>
    if getAt? actLabels r.2.2 == some r.2.1 then none else some (r.1, r.2.1)

/-- External instrument references that do not resolve against `knownInstruments`.
    Kernel-proved per instrument. -/
def externalFaults (known : List String) (i : Instr) : List (String × String) :=
  i.externalRefs.filterMap fun r =>
    if getAt? known r.2.2 == some r.2.1 then none else some (r.1, r.2.1)

/-- Helper to detect duplicate `(ctx, label)` pairs in a list of sections. -/
def findDupsAux (seen : List (String × String)) : List Section → List (String × String)
  | [] => []
  | s :: rest =>
    let key := (s.ctx, s.label)
    if seen.contains key then
      key :: findDupsAux seen rest
    else
      findDupsAux (key :: seen) rest

/-- Duplicate section numbers within the same Part/Rule context of an instrument.
    Kernel-proved per instrument. -/
def duplicateSections (i : Instr) : List (String × String) :=
  findDupsAux [] i.sections

/-- Internal references that resolve, but only to a repealed placeholder section.
    Useful for flagging stale statutory pointers. Kernel-proved per instrument. -/
def repealedInternalRefs (i : Instr) : List (String × String) :=
  let ls := labels i
  let live := liveLabels i
  i.internalRefs.filterMap fun r =>
    if getAt? ls r.2.2 == some r.2.1 && !(live.contains r.2.1) then
      some (r.1, r.2.1)
    else
      none

end OnRta
