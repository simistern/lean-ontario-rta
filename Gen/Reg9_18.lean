import OnRta.Basic
import OnRta.Index

/-! Auto-generated Lean 4 structural formalization for O. Reg. 9/18 (Tenancy Agreements for Tenancies of a Prescribed Class). -/

open OnRta

set_option maxRecDepth 100000
set_option maxHeartbeats 2000000

namespace Gen.Reg9_18

def instr : Instr := {
  code := "180009"
  citation := "O. Reg. 9/18"
  title := "Tenancy Agreements for Tenancies of a Prescribed Class"
  kind := "regulation"
  sections := [
    { ctx := "body", label := "1", headnote := "Prescribed class of tenancies", repealed := false, notInForce := false, subs := ["p:1", "sp:i", "sp:ii", "sp:iii", "sp:iv", "sp:v", "sp:vi", "sp:vii"] },
    { ctx := "body", label := "2", headnote := "Prescribed date", repealed := false, notInForce := false, subs := [] },
    { ctx := "body", label := "3", headnote := "Prescribed form of tenancy agreement", repealed := false, notInForce := false, subs := ["p:1", "sp:i", "sp:ii", "sp:iii", "sp:iv", "p:2", "sp:i", "sp:ii"] },
    { ctx := "body", label := "4", headnote := "Prescribed requirements for tenancy agreement", repealed := false, notInForce := false, subs := ["p:1", "sp:i", "sp:ii", "sp:iii", "p:2"] },
    { ctx := "body", label := "5", headnote := "Clarification", repealed := false, notInForce := false, subs := [] },
    { ctx := "body", label := "6", headnote := "", repealed := true, notInForce := false, subs := [] },
  ]
  defs := []
  internalRefs := [("body:1", "6", 5), ("body:2", "1", 0), ("body:3", "1", 0), ("body:4", "1", 0), ("body:4", "3", 2), ("body:4", "3", 2)]
  actRefs := [("body:1", "12.1", 15), ("body:1", "6", 7), ("body:1", "7", 9), ("body:2", "12.1", 15), ("body:3", "12.1", 15), ("body:4", "12.1", 15)]
  externalRefs := [("body:1", "O. Reg. 516/06", 50)]
}

theorem internalFaults_eq : internalFaults instr = [] := by decide
theorem actRefFaults_eq : actRefFaults rtaSectionLabels instr = [] := by decide
theorem externalFaults_eq : externalFaults knownInstruments instr = [] := by decide
theorem duplicateSections_eq : duplicateSections instr = [] := by decide
theorem repealedInternalRefs_eq : repealedInternalRefs instr = [("body:1", "6")] := by decide

end Gen.Reg9_18
