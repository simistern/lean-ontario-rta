import OnRta.Basic
import OnRta.Index

/-! Auto-generated Lean 4 structural formalization for O. Reg. 394/10 (Suite Meters and Apportionment of Utility Costs). -/

open OnRta

set_option maxRecDepth 100000
set_option maxHeartbeats 2000000

namespace Gen.Reg394_10

def instr : Instr := {
  code := "100394"
  citation := "O. Reg. 394/10"
  title := "Suite Meters and Apportionment of Utility Costs"
  kind := "regulation"
  sections := [
    { ctx := "body", label := "1", headnote := "Definitions", repealed := false, notInForce := false, subs := ["def:distributor"] },
    { ctx := "body", label := "2", headnote := "Notice of interruption in supply of electricity — s. 137 (2) (c) of the Act", repealed := false, notInForce := false, subs := ["p:1", "p:2", "p:3"] },
    { ctx := "body", label := "3", headnote := "Notice of termination of obligation to supply electricity — s. 137 (3) (b) of the Act", repealed := false, notInForce := false, subs := ["p:1", "p:2"] },
    { ctx := "body", label := "4", headnote := "Rent reduction re termination of obligation to supply electricity — s. 137 (3) (c) of the Act", repealed := false, notInForce := false, subs := ["ss:(1)", "def:additional charges and taxes", "def:electricity consumption cost", "ss:(2)", "def:electricity consumption cost", "ss:(3)", "p:1", "p:2", "p:3", "p:4", "p:5", "p:6", "ss:(4)", "ss:(5)", "p:a", "p:b", "ss:(6)", "p:1", "p:2", "p:3", "p:4", "p:5", "p:6", "ss:(7)", "ss:(8)", "p:a", "p:b"] },
    { ctx := "body", label := "5", headnote := "Information for tenants — s. 137 (4) of the Act", repealed := false, notInForce := false, subs := ["ss:(1)", "ss:(2)", "ss:(3)", "ss:(4)", "p:1", "p:2", "p:3", "p:4", "p:5", "p:6", "p:7", "ss:(5)", "ss:(6)", "ss:(7)"] },
    { ctx := "body", label := "6", headnote := "Termination of obligation where primary heat source is electricity — s. 137 (5) of the Act", repealed := false, notInForce := false, subs := ["p:1", "p:2"] },
    { ctx := "body", label := "7", headnote := "Tenant's request to adjust the rent reduction — s. 137 (6) of the Act", repealed := false, notInForce := false, subs := [] },
    { ctx := "body", label := "8", headnote := "", repealed := false, notInForce := false, subs := [] },
    { ctx := "body", label := "10", headnote := "Electricity conservation and efficiency duties of landlord — s. 137 (9) of the Act", repealed := false, notInForce := false, subs := ["ss:(1)", "ss:(2)", "ss:(3)", "ss:(4)"] },
    { ctx := "body", label := "11", headnote := "Electricity conservation and efficiency duties in other prescribed circumstances — s. 137 (10) of the Act", repealed := false, notInForce := false, subs := ["p:1"] },
    { ctx := "body", label := "12", headnote := "Tenant's application for order re breach of landlord's obligations — s. 137 (11) of the Act", repealed := false, notInForce := false, subs := ["p:1", "p:2"] },
    { ctx := "body", label := "13", headnote := "Calculation of the tenant's portion of utility cost — s. 138 (1) of the Act", repealed := false, notInForce := false, subs := ["ss:(1)", "p:1", "p:2", "p:3", "ss:(2)", "ss:(3)", "ss:(4)"] },
    { ctx := "body", label := "14", headnote := "Notice of apportionment of utility cost — s. 138 (1) (a) of the Act", repealed := false, notInForce := false, subs := ["ss:(1)", "p:1", "p:2", "p:3", "ss:(2)"] },
    { ctx := "body", label := "15", headnote := "Rent reduction re apportionment of utility cost — s. 138 (1) (b) of the Act", repealed := false, notInForce := false, subs := ["ss:(1)", "p:1", "p:2", "p:3", "ss:(2)", "ss:(3)", "p:1", "p:2", "p:3"] },
    { ctx := "body", label := "16", headnote := "Information for prospective tenants — s. 138 (4) of the Act", repealed := false, notInForce := false, subs := ["ss:(1)", "ss:(2)"] },
    { ctx := "body", label := "17", headnote := "Utility conservation and efficiency obligations of landlord — s. 138 (5) of the Act", repealed := false, notInForce := false, subs := ["ss:(1)", "ss:(2)", "ss:(3)", "ss:(4)"] },
    { ctx := "body", label := "18", headnote := "Tenant's application for order re breach of landlord's obligations — s. 138 (6) of the Act", repealed := false, notInForce := false, subs := ["p:1", "p:2"] },
    { ctx := "body", label := "19", headnote := "Exemptions from obligation to reduce rent", repealed := false, notInForce := false, subs := ["ss:(1)", "p:1", "p:2", "p:3", "sp:i", "sp:ii", "sp:iii", "cl:A", "cl:B", "cl:C", "cl:D", "cl:E", "p:4", "p:5", "p:6", "p:7", "sp:i", "sp:ii", "sp:iii", "sp:iv", "sp:v", "ss:(2)", "p:1", "sp:i", "sp:ii", "sp:iii", "sp:iv", "sp:v", "p:2", "sp:i", "sp:ii", "p:3"] },
    { ctx := "body", label := "20", headnote := "", repealed := true, notInForce := false, subs := [] },
  ]
  defs := ["distributor", "additional charges and taxes", "electricity consumption cost"]
  internalRefs := [("body:4", "5", 4), ("body:4", "5", 4), ("body:4", "5", 4), ("body:4", "5", 4)]
  actRefs := [("body:2", "137", 174), ("body:3", "137", 174), ("body:4", "137", 174), ("body:4", "137", 174), ("body:4", "137", 174), ("body:4", "137", 174), ("body:4", "137", 174), ("body:5", "137", 174), ("body:6", "137", 174), ("body:7", "137", 174), ("body:7", "137", 174), ("body:10", "137", 174), ("body:10", "137", 174), ("body:11", "137", 174), ("body:11", "137", 174), ("body:12", "137", 174), ("body:12", "137", 174), ("body:12", "137", 174), ("body:12", "137", 174), ("body:13", "138", 175), ("body:13", "138", 175), ("body:14", "138", 175), ("body:14", "138", 175), ("body:15", "138", 175), ("body:15", "138", 175), ("body:15", "138", 175), ("body:16", "138", 175), ("body:16", "2", 1), ("body:17", "138", 175), ("body:17", "138", 175), ("body:18", "138", 175), ("body:18", "138", 175), ("body:18", "138", 175), ("body:18", "138", 175), ("body:19", "137", 174), ("body:19", "3", 2), ("body:19", "137", 174)]
  externalRefs := [("body:1", "Ontario Energy Board Act, 1998", 54), ("body:1", "Ontario Energy Board Act, 1998", 54), ("body:4", "Professional Engineers Act", 59), ("body:4", "Professional Engineers Act", 59), ("body:19", "Housing Services Act, 2011", 30), ("body:19", "Housing Services Act, 2011", 30), ("body:19", "Housing Services Act, 2011", 30), ("body:19", "Housing Services Act, 2011", 30), ("body:19", "Housing Services Act, 2011", 30), ("body:19", "Housing Services Act, 2011", 30), ("body:19", "National Housing Act", 43), ("body:19", "Housing Services Act, 2011", 30), ("body:19", "Housing Services Act, 2011", 30)]
}

theorem internalFaults_eq : internalFaults instr = [] := by decide
theorem actRefFaults_eq : actRefFaults rtaSectionLabels instr = [] := by decide
theorem externalFaults_eq : externalFaults knownInstruments instr = [] := by decide
theorem duplicateSections_eq : duplicateSections instr = [] := by decide
theorem repealedInternalRefs_eq : repealedInternalRefs instr = [] := by decide

end Gen.Reg394_10
