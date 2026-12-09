import { megaSenaRules } from "../config/lottery-rules";
import {
  combinationKey,
  estimateForQuantity,
  validateNumbers,
} from "./lottery";
import { isCents } from "./money";
import { quizAlgorithm, quizQuestionCount } from "./quiz/contract";

type GameOrigin =
  | { origin: "manual" | "random"; quizAlgorithmVersion?: never }
  | { origin: "quiz"; quizAlgorithmVersion: typeof quizAlgorithm };

export type Game = GameOrigin & {
  id: string;
  numbers: number[];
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
    (value.origin !== "manual" &&
      value.origin !== "random" &&
      (value.origin !== "quiz" ||
        value.quizAlgorithmVersion !== quizAlgorithm)) ||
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
    (value.origin === "manual" ||
      value.updatedAt !== undefined ||
      sorted.length ===
        (value.origin === "quiz"
          ? quizQuestionCount
          : megaSenaRules.selection.min)) &&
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

export const gameOriginLabel = {
  manual: "Manual",
  quiz: "Quiz",
  random: "Aleatória",
} satisfies Record<Game["origin"], string>;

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
    game.origin === expected.origin &&
    game.quizAlgorithmVersion === expected.quizAlgorithmVersion &&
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
  source: GameOrigin = { origin: "manual" },
): BookChange {
  const canonical = validateNumbers(numbers);
  if (
    !canonical ||
    !isGameId(id) ||
    !isIsoDate(now) ||
    (!previous &&
      source.origin === "random" &&
      canonical.length !== megaSenaRules.selection.min) ||
    (!previous &&
      source.origin === "quiz" &&
      (canonical.length !== quizQuestionCount ||
        source.quizAlgorithmVersion !== quizAlgorithm))
  )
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
        ...(source.origin === "quiz"
          ? { origin: "quiz", quizAlgorithmVersion: quizAlgorithm }
          : { origin: source.origin }),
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
