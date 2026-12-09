import { megaSenaRules } from "../config/lottery-rules";
import type { Game } from "./games";
import { isLotteryNumber, validateNumbers } from "./lottery";

export const resultSize = megaSenaRules.selection.min;

export function parseManualResult(fields: readonly string[]) {
  if (fields.length !== resultSize)
    return { ok: false, reason: "incomplete", field: 0 } as const;
  const seen = new Set<number>();
  const numbers: number[] = [];
  for (const [field, value] of fields.entries()) {
    const text = value.trim();
    if (!text) return { ok: false, reason: "incomplete", field } as const;
    const number = Number(text);
    if (!/^\d{1,2}$/.test(text) || !isLotteryNumber(number)) {
      return { ok: false, reason: "invalid", field } as const;
    }
    if (seen.has(number))
      return { ok: false, reason: "duplicate", field } as const;
    seen.add(number);
    numbers.push(number);
  }
  return { ok: true, numbers: validateNumbers(numbers)! } as const;
}

export function compareResults(
  games: readonly Game[],
  result: readonly number[],
) {
  if (result.length !== resultSize || !validateNumbers(result)) return null;
  const selected = new Set(result);
  return games.map((game) => ({
    game,
    matches: game.numbers.filter((number) => selected.has(number)),
  }));
}
