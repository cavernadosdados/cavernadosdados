export interface FogMask {
  cols: number;
  rows: number;
  revealed: number[];
  source_path?: string;
}

export const DEFAULT_FOG_MASK: FogMask = {
  cols: 28,
  rows: 18,
  revealed: [],
};

export function normalizeFogMask(raw: unknown): FogMask {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_FOG_MASK, revealed: [] };
  const obj = raw as Record<string, unknown>;
  const cols = typeof obj.cols === "number" && obj.cols >= 4 && obj.cols <= 64 ? Math.floor(obj.cols) : DEFAULT_FOG_MASK.cols;
  const rows = typeof obj.rows === "number" && obj.rows >= 4 && obj.rows <= 64 ? Math.floor(obj.rows) : DEFAULT_FOG_MASK.rows;
  const maxCell = cols * rows - 1;
  const list = Array.isArray(obj.revealed)
    ? Array.from(
        new Set(
          obj.revealed.filter(
            (n): n is number => typeof n === "number" && Number.isInteger(n) && n >= 0 && n <= maxCell
          )
        )
      )
    : [];
  return { cols, rows, revealed: list, ...(typeof obj.source_path === "string" ? { source_path: obj.source_path } : {}) };
}

/** Paints (reveals or hides) cells within `radius` grid cells around normalized coordinates (nx, ny in 0..1). */
export function paintFogCells(
  mask: FogMask,
  nx: number,
  ny: number,
  radius: number,
  mode: "reveal" | "hide"
): FogMask {
  const set = new Set(mask.revealed);
  const cx = nx * mask.cols;
  const cy = ny * mask.rows;
  const r2 = radius * radius;

  const minCol = Math.max(0, Math.floor(cx - radius));
  const maxCol = Math.min(mask.cols - 1, Math.ceil(cx + radius));
  const minRow = Math.max(0, Math.floor(cy - radius));
  const maxRow = Math.min(mask.rows - 1, Math.ceil(cy + radius));

  for (let row = minRow; row <= maxRow; row++) {
    for (let col = minCol; col <= maxCol; col++) {
      const dx = col + 0.5 - cx;
      const dy = row + 0.5 - cy;
      if (dx * dx + dy * dy <= r2) {
        const idx = row * mask.cols + col;
        if (mode === "reveal") set.add(idx);
        else set.delete(idx);
      }
    }
  }
  return { ...mask, revealed: Array.from(set).sort((a, b) => a - b) };
}

export function revealAllFog(mask: FogMask): FogMask {
  const total = mask.cols * mask.rows;
  return { ...mask, revealed: Array.from({ length: total }, (_, i) => i) };
}

export function hideAllFog(mask: FogMask): FogMask {
  return { ...mask, revealed: [] };
}