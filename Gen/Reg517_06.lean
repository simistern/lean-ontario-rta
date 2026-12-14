import OnRta.Basic
import OnRta.Index

/-! Auto-generated Lean 4 structural formalization for O. Reg. 517/06 (Maintenance Standards). -/

open OnRta

set_option maxRecDepth 100000
set_option maxHeartbeats 2000000

namespace Gen.Reg517_06

def instr : Instr := {
  code := "060517"
  citation := "O. Reg. 517/06"
  title := "Maintenance Standards"
  kind := "regulation"
  sections := [
    { ctx := "PART_I", label := "1", headnote := "Definitions", repealed := false, notInForce := false, subs := ["def:exterior common areas", "def:guard", "def:habitable space"] },
    { ctx := "PART_I", label := "2", headnote := "Maintenance standards and compliance", repealed := false, notInForce := false, subs := ["ss:(1)", "ss:(2)"] },
    { ctx := "PART_I", label := "3", headnote := "Good workmanship", repealed := false, notInForce := false, subs := [] },
    { ctx := "PART_I", label := "4", headnote := "Municipal property standards by-laws applicable to exterior", repealed := false, notInForce := false, subs := [] },
    { ctx := "PART_II", label := "5", headnote := "Maintenance", repealed := false, notInForce := false, subs := [] },
    { ctx := "PART_II", label := "6", headnote := "Structural soundness, etc.", repealed := false, notInForce := false, subs := ["ss:(1)", "ss:(2)"] },
    { ctx := "PART_II", label := "7", headnote := "Roofs", repealed := false, notInForce := false, subs := ["ss:(1)", "ss:(2)", "p:a", "p:b"] },
    { ctx := "PART_II", label := "8", headnote := "Retaining walls, guards and fences", repealed := false, notInForce := false, subs := [] },
    { ctx := "PART_III", label := "9", headnote := "Maintenance", repealed := false, notInForce := false, subs := ["ss:(1)", "ss:(2)", "ss:(3)"] },
    { ctx := "PART_III", label := "10", headnote := "Required fixtures", repealed := false, notInForce := false, subs := ["ss:(1)", "p:1", "p:2", "p:3", "p:4", "ss:(2)", "p:a", "p:b", "p:c", "ss:(3)", "p:a", "p:b", "p:c", "ss:(4)", "ss:(5)"] },
    { ctx := "PART_III", label := "11", headnote := "Hot and cold running water", repealed := false, notInForce := false, subs := ["ss:(1)", "ss:(2)"] },
    { ctx := "PART_III", label := "12", headnote := "Washroom requirements", repealed := false, notInForce := false, subs := ["ss:(1)", "p:a", "p:b", "cl:i", "cl:ii", "ss:(2)", "ss:(3)", "def:washroom"] },
    { ctx := "PART_III", label := "13", headnote := "Toilets and urinals", repealed := false, notInForce := false, subs := [] },
    { ctx := "PART_III", label := "14", headnote := "Supply of electrical power", repealed := false, notInForce := false, subs := ["ss:(1)", "ss:(2)", "ss:(3)", "ss:(4)", "ss:(5)"] },
    { ctx := "PART_III", label := "15", headnote := "Maintenance of room temperature", repealed := false, notInForce := false, subs := ["ss:(1)", "ss:(2)", "ss:(3)", "ss:(4)", "ss:(5)"] },
    { ctx := "PART_III", label := "16", headnote := "Fuel and utilities", repealed := false, notInForce := false, subs := ["ss:(1)", "ss:(2)", "ss:(3)", "ss:(4)"] },
    { ctx := "PART_III", label := "17", headnote := "Maintenance of heating systems", repealed := false, notInForce := false, subs := [] },
    { ctx := "PART_III", label := "18", headnote := "Air supply and fuel storage", repealed := false, notInForce := false, subs := ["ss:(1)", "ss:(2)"] },
    { ctx := "PART_III", label := "19", headnote := "Artificial lighting", repealed := false, notInForce := false, subs := ["ss:(1)", "ss:(2)", "ss:(3)", "ss:(4)", "ss:(5)"] },
    { ctx := "PART_III", label := "20", headnote := "Ventilation", repealed := false, notInForce := false, subs := [] },
    { ctx := "PART_III", label := "21", headnote := "Smoke, gases and toxic fumes", repealed := false, notInForce := false, subs := ["ss:(1)", "ss:(2)"] },
    { ctx := "PART_III", label := "22", headnote := "Rooms that require windows", repealed := false, notInForce := false, subs := ["ss:(1)", "ss:(2)", "ss:(3)", "p:a", "p:b", "p:c"] },
    { ctx := "PART_III", label := "23", headnote := "Doors, windows and skylights", repealed := false, notInForce := false, subs := ["ss:(1)", "ss:(2)", "p:a", "p:b"] },
    { ctx := "PART_IV", label := "24", headnote := "Guards", repealed := false, notInForce := false, subs := ["ss:(1)", "p:a", "p:b", "ss:(2)"] },
    { ctx := "PART_IV", label := "25", headnote := "Window safety devices", repealed := false, notInForce := false, subs := ["ss:(1)", "p:a", "p:b", "ss:(2)", "ss:(3)"] },
    { ctx := "PART_IV", label := "26", headnote := "Exterior common areas", repealed := false, notInForce := false, subs := ["ss:(1)", "p:1", "p:2", "p:3", "p:4", "p:5", "ss:(2)", "ss:(3)"] },
    { ctx := "PART_IV", label := "27", headnote := "Abandoned refrigerators, etc.", repealed := false, notInForce := false, subs := ["ss:(1)", "ss:(2)"] },
    { ctx := "PART_IV", label := "28", headnote := "Surface of driveways, etc.", repealed := false, notInForce := false, subs := [] },
    { ctx := "PART_IV", label := "29", headnote := "Locking windows and doors", repealed := false, notInForce := false, subs := ["ss:(1)", "ss:(2)", "ss:(3)", "ss:(4)", "ss:(5)", "ss:(6)", "ss:(7)"] },
    { ctx := "PART_V", label := "30", headnote := "Application", repealed := false, notInForce := false, subs := ["ss:(1)", "ss:(2)"] },
    { ctx := "PART_V", label := "31", headnote := "Water supply", repealed := false, notInForce := false, subs := ["ss:(1)", "ss:(2)", "ss:(3)"] },
    { ctx := "PART_V", label := "32", headnote := "Roads", repealed := false, notInForce := false, subs := ["ss:(1)", "p:a", "p:b", "p:c", "ss:(2)"] },
    { ctx := "PART_V", label := "33", headnote := "Mailboxes", repealed := false, notInForce := false, subs := [] },
    { ctx := "PART_V", label := "34", headnote := "Distance between mobile homes", repealed := false, notInForce := false, subs := [] },
    { ctx := "PART_V", label := "35", headnote := "Sewage", repealed := false, notInForce := false, subs := ["ss:(1)", "ss:(2)", "ss:(3)", "def:sewage system"] },
    { ctx := "PART_V", label := "36", headnote := "Electrical supply", repealed := false, notInForce := false, subs := [] },
    { ctx := "PART_VI", label := "37", headnote := "Floors, etc.", repealed := false, notInForce := false, subs := [] },
    { ctx := "PART_VI", label := "38", headnote := "Cabinets, etc.", repealed := false, notInForce := false, subs := [] },
    { ctx := "PART_VI", label := "39", headnote := "Walls and ceilings", repealed := false, notInForce := false, subs := ["ss:(1)", "ss:(2)"] },
    { ctx := "PART_VI", label := "40", headnote := "Appliances", repealed := false, notInForce := false, subs := ["ss:(1)", "ss:(2)", "def:appliances"] },
    { ctx := "PART_VI", label := "41", headnote := "Heat loss", repealed := false, notInForce := false, subs := [] },
    { ctx := "PART_VI", label := "42", headnote := "Locker and storage rooms", repealed := false, notInForce := false, subs := [] },
    { ctx := "PART_VI", label := "43", headnote := "Elevators", repealed := false, notInForce := false, subs := [] },
    { ctx := "PART_VI", label := "44", headnote := "Common areas", repealed := false, notInForce := false, subs := ["ss:(1)", "ss:(2)", "def:interior common areas"] },
    { ctx := "PART_VI", label := "45", headnote := "Garbage", repealed := false, notInForce := false, subs := ["ss:(1)", "ss:(2)", "ss:(3)"] },
    { ctx := "PART_VI", label := "46", headnote := "Rodents, etc.", repealed := false, notInForce := false, subs := ["ss:(1)", "ss:(2)", "ss:(3)"] },
    { ctx := "PART_VI", label := "47", headnote := "Interior doors", repealed := false, notInForce := false, subs := [] },
    { ctx := "PART_VII", label := "48", headnote := "Inspection charge", repealed := false, notInForce := false, subs := [] },
    { ctx := "PART_VII", label := "49", headnote := "Invoice", repealed := false, notInForce := false, subs := [] },
    { ctx := "PART_VII", label := "50", headnote := "", repealed := true, notInForce := false, subs := [] },
    { ctx := "PART_VII", label := "51", headnote := "", repealed := true, notInForce := false, subs := [] },
  ]
  defs := ["exterior common areas", "guard", "habitable space", "washroom", "sewage system", "appliances", "interior common areas"]
  internalRefs := []
  actRefs := [("PART_I:2", "224", 272), ("PART_VII:48", "224", 272), ("PART_VII:48", "225", 274)]
  externalRefs := [("PART_IV:24", "Building Code Act, 1992", 5), ("PART_IV:26", "Weed Control Act", 79), ("PART_V:35", "Building Code Act, 1992", 5), ("PART_V:35", "Ontario Water Resources Act", 55)]
}

theorem internalFaults_eq : internalFaults instr = [] := by decide
theorem actRefFaults_eq : actRefFaults rtaSectionLabels instr = [] := by decide
theorem externalFaults_eq : externalFaults knownInstruments instr = [] := by decide
theorem duplicateSections_eq : duplicateSections instr = [] := by decide
theorem repealedInternalRefs_eq : repealedInternalRefs instr = [] := by decide

end Gen.Reg517_06
