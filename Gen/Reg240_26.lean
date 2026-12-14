import OnRta.Basic
import OnRta.Index

/-! Auto-generated Lean 4 structural formalization for O. Reg. 240/26 (Prescribed Period of Time). -/

open OnRta

set_option maxRecDepth 100000
set_option maxHeartbeats 2000000

namespace Gen.Reg240_26

def instr : Instr := {
  code := "260240"
  citation := "O. Reg. 240/26"
  title := "Prescribed Period of Time"
  kind := "regulation"
  sections := [
    { ctx := "body", label := "1", headnote := "Period of time under s. 57 (6.1) of the Act", repealed := false, notInForce := false, subs := ["p:1", "p:2"] },
    { ctx := "body", label := "2", headnote := "", repealed := true, notInForce := false, subs := [] },
  ]
  defs := []
  internalRefs := [("body:1", "57", 2)]
  actRefs := [("body:1", "48", 57), ("body:1", "48", 57)]
  externalRefs := []
}

theorem internalFaults_eq : internalFaults instr = [("body:1", "57")] := by decide
theorem actRefFaults_eq : actRefFaults rtaSectionLabels instr = [] := by decide
theorem externalFaults_eq : externalFaults knownInstruments instr = [] := by decide
theorem duplicateSections_eq : duplicateSections instr = [] := by decide
theorem repealedInternalRefs_eq : repealedInternalRefs instr = [] := by decide

end Gen.Reg240_26
