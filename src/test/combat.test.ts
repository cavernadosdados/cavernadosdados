import { describe, expect, it } from "vitest";
import { parseSheetHp, sortCombatEntries, stepCombatTurn } from "@/lib/combat";

describe("combat initiative sorting & turn tracker", () => {
  it("sorts combatants by descending initiative then ascending sort_order", () => {
    const sorted = sortCombatEntries([
      { id: "a", initiative: 12, sort_order: 2, created_at: "2026-01-01T00:00:00Z" },
      { id: "b", initiative: 18, sort_order: 1, created_at: "2026-01-01T00:00:00Z" },
      { id: "c", initiative: 12, sort_order: 1, created_at: "2026-01-01T00:00:00Z" },
    ]);
    expect(sorted.map((x) => x.id)).toEqual(["b", "c", "a"]);
  });

  it("advances turns and increments round after the last combatant", () => {
    expect(stepCombatTurn(1, 0, 3, 1)).toEqual({ round: 1, currentIndex: 1 });
    expect(stepCombatTurn(1, 2, 3, 1)).toEqual({ round: 2, currentIndex: 0 });
  });

  it("rewinds turns and decrements round without dropping below round 1", () => {
    expect(stepCombatTurn(2, 0, 3, -1)).toEqual({ round: 1, currentIndex: 2 });
    expect(stepCombatTurn(1, 0, 3, -1)).toEqual({ round: 1, currentIndex: 0 });
  });

  it("parses character sheet health strings into current and max HP", () => {
    expect(parseSheetHp("28/35")).toEqual({ hp: 28, maxHp: 35 });
    expect(parseSheetHp("42 PV")).toEqual({ hp: 42, maxHp: 42 });
    expect(parseSheetHp("")).toEqual({ hp: null, maxHp: null });
  });
});