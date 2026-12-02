export interface DiceTermResult {
  type: "dice";
  sign: 1 | -1;
  count: number;
  sides: number;
  rolls: number[];
  subtotal: number;
}

export interface ModTermResult {
  type: "mod";
  sign: 1 | -1;
  value: number;
}

export type RollTermResult = DiceTermResult | ModTermResult;

export type CritKind = "crit_success" | "crit_fail" | null;

export interface ParsedDiceTerm {
  type: "dice";
  sign: 1 | -1;
  count: number;
  sides: number;
}

export interface ParsedModTerm {
  type: "mod";
  sign: 1 | -1;
  value: number;
}

export type ParsedFormulaTerm = ParsedDiceTerm | ParsedModTerm;

export type DiceParseResult =
  | { ok: true; formula: string; terms: ParsedFormulaTerm[]; totalDice: number }
  | { ok: false; error: string };

export const MAX_DICE_PER_ROLL = 20;
export const MIN_DIE_SIDES = 2;
export const MAX_DIE_SIDES = 1000;
export const MAX_MODIFIER = 1000;

const MUTE_STORAGE_KEY = "glimer_dice_muted";

/** Extracts a dice formula from chat text if it starts with `/r ` or `/roll `. */
export function extractRollCommand(input: string): string | null {
  const match = input.trim().match(/^\/(?:roll|r)(?:\s+(.+))?$/i);
  if (!match) return null;
  return (match[1] ?? "").trim();
}

/** Parses and validates an RPG dice formula like `1d20+5`, `d20`, `2d6+1d4-1`. */
export function parseDiceFormula(raw: string): DiceParseResult {
  const stripped = raw.replace(/\s+/g, "").toLowerCase().replace(/^\/(?:roll|r)/, "");
  if (!stripped || stripped.length > 64) {
    return { ok: false, error: "Informe uma fórmula válida, como 1d20+5." };
  }
  if (!/^[+-]?(\d*d\d+|\d+)([+-](\d*d\d+|\d+))*$/.test(stripped)) {
    return { ok: false, error: "Fórmula inválida. Use formatos como 1d20+5 ou 2d6+1d4-1." };
  }

  const terms: ParsedFormulaTerm[] = [];
  let totalDice = 0;
  const regex = /([+-]?)(\d*d\d+|\d+)/g;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(stripped)) !== null) {
    const sign: 1 | -1 = match[1] === "-" ? -1 : 1;
    const token = match[2] ?? "";

    if (token.includes("d")) {
      const [cntRaw, sidesRaw] = token.split("d");
      const count = cntRaw ? Number.parseInt(cntRaw, 10) : 1;
      const sides = Number.parseInt(sidesRaw ?? "", 10);

      if (!Number.isInteger(count) || count < 1 || count > MAX_DICE_PER_ROLL) {
        return { ok: false, error: `Role entre 1 e ${MAX_DICE_PER_ROLL} dados por jogada.` };
      }
      if (!Number.isInteger(sides) || sides < MIN_DIE_SIDES || sides > MAX_DIE_SIDES) {
        return { ok: false, error: `Cada dado deve ter entre ${MIN_DIE_SIDES} e ${MAX_DIE_SIDES} lados.` };
      }
      totalDice += count;
      if (totalDice > MAX_DICE_PER_ROLL) {
        return { ok: false, error: `Limite máximo de ${MAX_DICE_PER_ROLL} dados por rolagem.` };
      }
      terms.push({ type: "dice", sign, count, sides });
    } else {
      const value = Number.parseInt(token, 10);
      if (!Number.isInteger(value) || value > MAX_MODIFIER) {
        return { ok: false, error: `Modificador máximo permitido é ${MAX_MODIFIER}.` };
      }
      terms.push({ type: "mod", sign, value });
    }
  }

  if (totalDice < 1) {
    return { ok: false, error: "Inclua pelo menos um dado na fórmula (ex: 1d20)." };
  }

  return { ok: true, formula: stripped.replace(/^\+/, ""), terms, totalDice };
}

/** Detects natural 20 or natural 1 on a positive single d20 term (e.g. 1d20+5, d20). */
export function detectCrit(terms: RollTermResult[]): CritKind {
  for (const t of terms) {
    if (t.type === "dice" && t.sign === 1 && t.count === 1 && t.sides === 20) {
      const first = t.rolls[0];
      if (first === 20) return "crit_success";
      if (first === 1) return "crit_fail";
      return null;
    }
  }
  return null;
}

export function translateDiceRpcError(message: string): string {
  if (message.includes("invalid_formula")) return "Fórmula inválida. Use formatos como 1d20+5 ou 2d6-1.";
  if (message.includes("too_many_dice")) return `Limite máximo de ${MAX_DICE_PER_ROLL} dados por rolagem.`;
  if (message.includes("invalid_sides")) return `Cada dado deve ter entre ${MIN_DIE_SIDES} e ${MAX_DIE_SIDES} lados.`;
  if (message.includes("modifier_out_of_range")) return `Modificador máximo permitido é ${MAX_MODIFIER}.`;
  if (message.includes("no_dice_in_formula")) return "Inclua pelo menos um dado na fórmula (ex: 1d20).";
  if (message.includes("not_table_participant")) return "Apenas participantes aceitos podem rolar dados nesta mesa.";
  return "Não foi possível realizar a rolagem agora.";
}

export function getDiceMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function setDiceMuted(muted: boolean): void {
  try {
    localStorage.setItem(MUTE_STORAGE_KEY, muted ? "1" : "0");
  } catch {
    // ignore storage errors
  }
}

let sharedAudio: HTMLAudioElement | null = null;

export function playDiceSound(): void {
  if (typeof window === "undefined" || getDiceMuted()) return;
  try {
    if (!sharedAudio) {
      sharedAudio = new Audio("/sounds/dice-stone.mp3");
      sharedAudio.volume = 0.55;
    }
    sharedAudio.currentTime = 0;
    void sharedAudio.play().catch(() => {});
  } catch {
    // Audio autoplay blocked or unsupported
  }
}