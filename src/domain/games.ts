import { megaSenaRules } from "../config/lottery-rules";
import {
  combinationKey,
  estimateForQuantity,
  validateNumbers,
} from "./lottery";
import { isCents } from "./money";

export type Game = {
  id: string;
  numbers: number[];
  origin: "manual";
  ruleVersion: typeof megaSenaRules.ruleVersion;
  createdAt: string;
  updatedAt?: string;
};

export type GameBook = {
  games: Game[];
  spendingLimit: number | null;
};

export const emptyGameBook: GameBook = { games: [], spendingLimit: null };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isGameId(value: unknown): value is string {
  return typeof value === "string" && /^[\da-f]{32}$/.test(value);
}

function isIsoDate(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value) &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString() === value
  );
}

export function isGame(value: unknown): value is Game {
  if (
    !isRecord(value) ||
    !isGameId(value.id) ||
    value.origin !== "manual" ||
    value.ruleVersion !== megaSenaRules.ruleVersion ||
    !isIsoDate(value.createdAt) ||
    (value.updatedAt !== undefined &&
      (!isIsoDate(value.updatedAt) || value.updatedAt < value.createdAt))
  )
    return false;
  const numbers = value.numbers;
  const sorted = validateNumbers(numbers);
  return (
    sorted !== null &&
    Array.isArray(numbers) &&
    sorted.every((number, index) => number === numbers[index])
  );
}

export function isGameBook(value: unknown): value is GameBook {
  if (
    !isRecord(value) ||
    !Array.isArray(value.games) ||
    (value.spendingLimit !== null && !isCents(value.spendingLimit))
  )
    return false;
  const ids = new Set<string>();
  const keys = new Set<string>();
  for (const game of value.games) {
    if (!isGame(game) || ids.has(game.id)) return false;
    const key = combinationKey(game.numbers);
    if (keys.has(key)) return false;
    keys.add(key);
    ids.add(game.id);
  }
  return true;
}

export function gameCost(game: Game): number {
  return estimateForQuantity(game.numbers.length)!;
}

export function gamesTotal(games: readonly Game[]): number {
  return games.reduce((total, game) => total + gameCost(game), 0);
}

export function isOverLimit(total: number, limit: number | null): boolean {
  return limit !== null && total > limit;
}

export function sameGame(game: Game, expected: Game): boolean {
  return (
    game.id === expected.id &&
    game.createdAt === expected.createdAt &&
    game.updatedAt === expected.updatedAt &&
    combinationKey(game.numbers) === combinationKey(expected.numbers)
  );
}

export type BookChange =
  | { ok: true; book: GameBook }
  | { ok: false; reason: "invalid" | "duplicate" | "changed" };

export function saveGame(
  book: GameBook,
  numbers: unknown,
  id: string,
  now: string,
  previous?: Game,
): BookChange {
  const canonical = validateNumbers(numbers);
  if (!canonical || !isGameId(id) || !isIsoDate(now))
    return { ok: false, reason: "invalid" };
  if (previous) {
    if (
      previous.id !== id ||
      !book.games.some((game) => sameGame(game, previous))
    )
      return { ok: false, reason: "changed" };
  } else if (book.games.some((game) => game.id === id)) {
    return { ok: false, reason: "changed" };
  }
  const key = combinationKey(canonical);
  if (
    book.games.some(
      (game) => game.id !== id && combinationKey(game.numbers) === key,
    )
  ) {
    return { ok: false, reason: "duplicate" };
  }
  const next: Game = previous
    ? {
        ...previous,
        numbers: canonical,
        updatedAt: now < previous.createdAt ? previous.createdAt : now,
      }
    : {
        id,
        numbers: canonical,
        origin: "manual",
        ruleVersion: megaSenaRules.ruleVersion,
        createdAt: now,
      };
  const games = previous
    ? book.games.map((game) => (game.id === id ? next : game))
    : [...book.games, next];
  return { ok: true, book: { ...book, games } };
}

export function removeGame(book: GameBook, expected: Game): BookChange {
  if (!book.games.some((game) => sameGame(game, expected)))
    return { ok: false, reason: "changed" };
  return {
    ok: true,
    book: {
      ...book,
      games: book.games.filter((game) => game.id !== expected.id),
    },
  };
}

export function clearGames(
  book: GameBook,
  expected: readonly Game[],
): BookChange {
  if (
    book.games.length !== expected.length ||
    !expected.every((game, index) => {
      const current = book.games[index];
      return current !== undefined && sameGame(current, game);
    })
  )
    return { ok: false, reason: "changed" };
  return { ok: true, book: { ...book, games: [] } };
}

export function setSpendingLimit(
  book: GameBook,
  limit: number | null,
): BookChange {
  if (limit !== null && !isCents(limit))
    return { ok: false, reason: "invalid" };
  return { ok: true, book: { ...book, spendingLimit: limit } };
}
