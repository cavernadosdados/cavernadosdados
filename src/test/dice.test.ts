import { describe, expect, it } from "vitest";
import { detectCrit, extractRollCommand, parseDiceFormula } from "@/lib/dice";

describe("dice formula parser & command detection", () => {
  it("extracts /r and /roll commands from chat input", () => {
    expect(extractRollCommand("/r 1d20+5")).toBe("1d20+5");
    expect(extractRollCommand("/ROLL 2d6-1")).toBe("2d6-1");
    expect(extractRollCommand("ola pessoal")).toBeNull();
  });

  it("parses simple, implicit-count, and multi-term formulas", () => {
    expect(parseDiceFormula("1d20+5")).toEqual({
      ok: true,
      formula: "1d20+5",
      totalDice: 1,
      terms: [
        { type: "dice", sign: 1, count: 1, sides: 20 },
        { type: "mod", sign: 1, value: 5 },
      ],
    });

    const d20 = parseDiceFormula("d20");
    expect(d20.ok).toBe(true);
    if (d20.ok) {
      expect(d20.terms).toEqual([{ type: "dice", sign: 1, count: 1, sides: 20 }]);
    }

    const multi = parseDiceFormula("2d6 + 1d4 - 1");
    expect(multi.ok).toBe(true);
    if (multi.ok) {
      expect(multi.formula).toBe("2d6+1d4-1");
      expect(multi.totalDice).toBe(3);
    }
  });

  it("rejects empty, non-dice, over-20-dice, and out-of-range sides formulas", () => {
    expect(parseDiceFormula("").ok).toBe(false);
    expect(parseDiceFormula("10+5").ok).toBe(false);
    expect(parseDiceFormula("21d6").ok).toBe(false);
    expect(parseDiceFormula("10d6+11d4").ok).toBe(false);
    expect(parseDiceFormula("1d1").ok).toBe(false);
    expect(parseDiceFormula("1d1001").ok).toBe(false);
    expect(parseDiceFormula("1d20+foo").ok).toBe(false);
  });

  it("detects natural 20 critical success and natural 1 critical failure on 1d20", () => {
    expect(
      detectCrit([
        { type: "dice", sign: 1, count: 1, sides: 20, rolls: [20], subtotal: 20 },
        { type: "mod", sign: 1, value: 5 },
      ])
    ).toBe("crit_success");

    expect(
      detectCrit([
        { type: "dice", sign: 1, count: 1, sides: 20, rolls: [1], subtotal: 1 },
        { type: "mod", sign: 1, value: 5 },
      ])
    ).toBe("crit_fail");

    expect(
      detectCrit([
        { type: "dice", sign: 1, count: 1, sides: 20, rolls: [14], subtotal: 14 },
      ])
    ).toBeNull();

    expect(
      detectCrit([
        { type: "dice", sign: 1, count: 2, sides: 6, rolls: [6, 6], subtotal: 12 },
      ])
    ).toBeNull();
  });
});