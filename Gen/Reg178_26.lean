import OnRta.Basic
import OnRta.Index

/-! Auto-generated Lean 4 structural formalization for O. Reg. 178/26 (Limits on Board's Review Powers). -/

open OnRta

set_option maxRecDepth 100000
set_option maxHeartbeats 2000000

namespace Gen.Reg178_26

def instr : Instr := {
  code := "260178"
  citation := "O. Reg. 178/26"
  title := "Limits on Board's Review Powers"
  kind := "regulation"
  sections := [
    { ctx := "body", label := "1", headnote := "When review on request is permissible", repealed := false, notInForce := false, subs := ["ss:(1)", "p:1", "p:2", "p:3", "sp:i", "sp:ii", "sp:iii", "ss:(2)", "p:1", "p:2", "p:3", "p:4", "sp:i", "sp:ii", "p:5", "p:6", "ss:(3)", "p:1", "p:2", "p:3", "p:4"] },
    { ctx := "body", label := "2", headnote := "", repealed := true, notInForce := false, subs := [] },
  ]
  defs := []
  internalRefs := []
  actRefs := [("body:1", "209", 257)]
  externalRefs := []
}

theorem internalFaults_eq : internalFaults instr = [] := by decide
theorem actRefFaults_eq : actRefFaults rtaSectionLabels instr = [] := by decide
theorem externalFaults_eq : externalFaults knownInstruments instr = [] := by decide
theorem duplicateSections_eq : duplicateSections instr = [] := by decide
theorem repealedInternalRefs_eq : repealedInternalRefs instr = [] := by decide

end Gen.Reg178_26
