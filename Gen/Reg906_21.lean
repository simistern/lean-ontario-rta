import OnRta.Basic
import OnRta.Index

/-! Auto-generated Lean 4 structural formalization for O. Reg. 906/21 (Form of Production Order). -/

open OnRta

set_option maxRecDepth 100000
set_option maxHeartbeats 2000000

namespace Gen.Reg906_21

def instr : Instr := {
  code := "210906"
  citation := "O. Reg. 906/21"
  title := "Form of Production Order"
  kind := "regulation"
  sections := [
    { ctx := "body", label := "1", headnote := "Prescribed form", repealed := false, notInForce := false, subs := ["p:a", "p:b", "p:c"] },
    { ctx := "body", label := "2", headnote := "", repealed := true, notInForce := false, subs := [] },
  ]
  defs := []
  internalRefs := []
  actRefs := [("body:1", "231.1", 285), ("body:1", "231.1", 285)]
  externalRefs := [("body:1", "Residential Tenancies Act, 2006", 69)]
}

theorem internalFaults_eq : internalFaults instr = [] := by decide
theorem actRefFaults_eq : actRefFaults rtaSectionLabels instr = [] := by decide
theorem externalFaults_eq : externalFaults knownInstruments instr = [] := by decide
theorem duplicateSections_eq : duplicateSections instr = [] := by decide
theorem repealedInternalRefs_eq : repealedInternalRefs instr = [] := by decide

end Gen.Reg906_21
