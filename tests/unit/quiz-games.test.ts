import { expect, it } from "vitest";
import { megaSenaRules } from "../../src/config/lottery-rules";
import { isGame, saveGame, type Game } from "../../src/domain/games";
import { quizAlgorithm } from "../../src/domain/quiz/contract";
import { gameRepository, gamesKey } from "../../src/features/games/repository";

const date = "2026-01-01T00:00:00.000Z";
const manual: Game = {
  id: "1".repeat(32),
  numbers: [1, 2, 3, 4, 5, 6],
  origin: "manual",
  ruleVersion: megaSenaRules.ruleVersion,
  createdAt: date,
};
const quizId = "2".repeat(32);
const quizSource = {
  origin: "quiz",
  quizAlgorithmVersion: quizAlgorithm,
} as const;
const numbers = [7, 12, 22, 35, 50, 60];
function setup() {
  const original = JSON.stringify({
    version: 1,
    value: { games: [manual], spendingLimit: 900 },
  });
  let stored = original;
  const repository = gameRepository(() => ({
    getItem: (key) => (key === gamesKey ? stored : null),
    setItem(key, value) {
      expect(key).toBe(gamesKey);
      stored = value;
    },
  }));
  return { repository, contents: () => stored, original };
}

it("adds only the quiz metadata while preserving a prior v1 manual book and limit", () => {
  const { repository, contents, original } = setup();
  expect(repository.read()).toEqual({
    ok: true,
    value: { games: [manual], spendingLimit: 900 },
  });
  expect(contents()).toBe(original);

  expect(
    repository.update((book) =>
      saveGame(book, numbers, quizId, date, undefined, quizSource),
    ),
  ).toMatchObject({ ok: true });
  const expected = {
    id: quizId,
    numbers,
    ...quizSource,
    ruleVersion: manual.ruleVersion,
    createdAt: date,
  };
  expect(JSON.parse(contents())).toEqual({
    version: 1,
    value: { games: [manual, expected], spendingLimit: 900 },
  });
  expect(repository.read()).toEqual({
    ok: true,
    value: { games: [manual, expected], spendingLimit: 900 },
  });
  expect(isGame({ ...expected, quizAlgorithmVersion: "future" })).toBe(false);
});

it("shares duplicate detection with manual entries and requires six initial quiz numbers", () => {
  const { repository, original, contents } = setup();
  expect(
    repository.update((book) =>
      saveGame(
        book,
        [...manual.numbers].reverse(),
        quizId,
        date,
        undefined,
        quizSource,
      ),
    ),
  ).toEqual({ ok: false, reason: "duplicate" });
  expect(
    repository.update((book) =>
      saveGame(book, [...numbers, 1], quizId, date, undefined, quizSource),
    ),
  ).toEqual({ ok: false, reason: "invalid" });
  expect(contents()).toBe(original);
});

it("allows later manual edits to a quiz entry without changing its provenance", () => {
  const { repository } = setup();
  const saved = repository.update((book) =>
    saveGame(book, numbers, quizId, date, undefined, quizSource),
  );
  if (!saved.ok) throw new Error("Expected a saved quiz entry");
  const previous = saved.book.games[1]!;
  const edited = repository.update((book) =>
    saveGame(book, [...numbers, 1], quizId, date, previous),
  );
  expect(edited).toMatchObject({ ok: true });
  expect(repository.read()).toMatchObject({
    ok: true,
    value: {
      games: [
        manual,
        { ...quizSource, updatedAt: date, numbers: [1, ...numbers] },
      ],
    },
  });
});
