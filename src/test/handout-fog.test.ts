import { describe, expect, it } from "vitest";
import { normalizeFogMask, paintFogCells, revealAllFog, hideAllFog } from "@/lib/handoutFog";

describe("handout fog", () => {
  it("starts every map with all 504 cells hidden", () => {
    expect(normalizeFogMask(null)).toEqual({ cols: 28, rows: 18, revealed: [] });
  });
  it("reveals only painted cells and hides them again", () => {
    const mask = { cols: 4, rows: 4, revealed: [] };
    const next = paintFogCells(mask, 0.125, 0.125, 0.6, "reveal");
    expect(next.revealed).toEqual([0]);
    expect(paintFogCells(next, 0.125, 0.125, 0.6, "hide").revealed).toEqual([]);
  });
  it("reveal-all covers each cell exactly once and hide-all removes every cell", () => {
    const all = revealAllFog({ cols: 4, rows: 4, revealed: [0] });
    expect(all.revealed).toEqual(Array.from({length:16}, (_, i) => i));
    expect(hideAllFog(all).revealed).toEqual([]);
  });
});