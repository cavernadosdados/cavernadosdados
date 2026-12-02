export interface CombatEntryItem {
  id: string;
  tracker_id: string;
  table_id: string;
  name: string;
  initiative: number;
  hp: number | null;
  max_hp: number | null;
  is_hidden: boolean;
  is_player: boolean;
  conditions: string[];
  sheet_id: string | null;
  sort_order: number;
  created_at: string;
}

export const COMBAT_CONDITIONS = [
  "Atordoado",
  "Caído",
  "Envenenado",
  "Cego",
  "Amedrontado",
  "Agarrado",
  "Paralisado",
  "Invisível",
  "Inconsciente",
  "Concentrando",
] as const;

/** Sorts entries by descending initiative, then ascending sort_order, then created_at. */
export function sortCombatEntries<
  T extends { initiative: number; sort_order: number; created_at: string }
>(entries: T[]): T[] {
  return [...entries].sort((a, b) => {
    if (b.initiative !== a.initiative) return b.initiative - a.initiative;
    if (a.sort_order !== b.sort_order) return a.sort_order - b.sort_order;
    return a.created_at.localeCompare(b.created_at);
  });
}

/** Advances or rewinds the turn pointer, wrapping rounds safely (min round 1). */
export function stepCombatTurn(
  round: number,
  currentIndex: number,
  entryCount: number,
  direction: 1 | -1
): { round: number; currentIndex: number } {
  const safeRound = Math.max(1, round);
  if (entryCount <= 0) return { round: safeRound, currentIndex: 0 };

  const clampedIndex = Math.max(0, Math.min(currentIndex, entryCount - 1));
  if (direction === 1) {
    if (clampedIndex + 1 >= entryCount) {
      return { round: safeRound + 1, currentIndex: 0 };
    }
    return { round: safeRound, currentIndex: clampedIndex + 1 };
  }

  if (clampedIndex - 1 < 0) {
    if (safeRound <= 1) return { round: 1, currentIndex: 0 };
    return { round: safeRound - 1, currentIndex: entryCount - 1 };
  }
  return { round: safeRound, currentIndex: clampedIndex - 1 };
}

/** Parses free-text character sheet health like "34/42", "28 PV", or "45". */
export function parseSheetHp(health: string | null | undefined): { hp: number | null; maxHp: number | null } {
  if (!health) return { hp: null, maxHp: null };
  const slash = health.match(/(-?\d+)\s*\/\s*(\d+)/);
  if (slash) {
    const cur = Number.parseInt(slash[1] ?? "", 10);
    const max = Number.parseInt(slash[2] ?? "", 10);
    if (Number.isInteger(cur) && Number.isInteger(max) && max > 0) {
      return { hp: cur, maxHp: max };
    }
  }
  const single = health.match(/(\d+)/);
  if (single) {
    const val = Number.parseInt(single[1] ?? "", 10);
    if (Number.isInteger(val) && val > 0) return { hp: val, maxHp: val };
  }
  return { hp: null, maxHp: null };
}