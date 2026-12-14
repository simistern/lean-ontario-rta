import OnRta.Basic
import OnRta.Index

/-! Auto-generated Lean 4 structural formalization for O. Reg. 308/26 (Notice to End Tenancy for Non-Payment of Rent). -/

open OnRta

set_option maxRecDepth 100000
set_option maxHeartbeats 2000000

namespace Gen.Reg308_26

def instr : Instr := {
  code := "260308"
  citation := "O. Reg. 308/26"
  title := "Notice to End Tenancy for Non-Payment of Rent"
  kind := "regulation"
  sections := [
    { ctx := "body", label := "1", headnote := "Form of notice", repealed := false, notInForce := false, subs := [] },
    { ctx := "body", label := "2", headnote := "", repealed := true, notInForce := false, subs := [] },
  ]
  defs := []
  internalRefs := []
  actRefs := [("body:1", "59", 72)]
  externalRefs := []
}

theorem internalFaults_eq : internalFaults instr = [] := by decide
theorem actRefFaults_eq : actRefFaults rtaSectionLabels instr = [] := by decide
theorem externalFaults_eq : externalFaults knownInstruments instr = [] := by decide
theorem duplicateSections_eq : duplicateSections instr = [] := by decide
theorem repealedInternalRefs_eq : repealedInternalRefs instr = [] := by decide

end Gen.Reg308_26
