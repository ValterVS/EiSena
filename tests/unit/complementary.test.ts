import { describe, expect, it } from "vitest";
import { megaSenaRules } from "../../src/config/lottery-rules";
import { buildGameDocument } from "../../src/domain/export/game-document";
import { saveGame, type Game } from "../../src/domain/games";
import {
  groupEntryStatus,
  groupTotal,
  isLocalGroup,
  parseParticipants,
  snapshotGame,
  splitExpense,
  type LocalGroup,
} from "../../src/domain/groups";
import { quizAlgorithm } from "../../src/domain/quiz/contract";
import { randomGame } from "../../src/domain/random-game";
import {
  compareResults,
  parseManualResult,
} from "../../src/domain/result-check";
import { groupRepository } from "../../src/features/complementary/group-repository";
import { gameRepository } from "../../src/features/games/repository";

const createdAt = "2026-12-08T12:00:00.000Z";
const manual: Game = {
  id: "1".repeat(32),
  origin: "manual",
  numbers: [1, 2, 3, 4, 5, 6],
  createdAt,
  ruleVersion: megaSenaRules.ruleVersion,
};
const quiz: Game = {
  ...manual,
  id: "2".repeat(32),
  origin: "quiz",
  quizAlgorithmVersion: quizAlgorithm,
  numbers: [11, 12, 13, 14, 15, 16],
};
const maximum: Game = {
  ...manual,
  id: "3".repeat(32),
  numbers: Array.from({ length: 20 }, (_, i) => i + 1),
};
const group: LocalGroup = {
  id: "a".repeat(32),
  name: "Grupo de teste",
  participants: 4,
  entries: [snapshotGame(manual), snapshotGame(quiz)],
};

function mockStorage(initial: string | null) {
  let raw = initial;
  let deny = false;
  return {
    getItem: () => raw,
    setItem: (_key: string, value: string) => {
      if (deny) throw new Error("Synthetic quota");
      raw = value;
    },
    deny: () => {
      deny = true;
    },
  };
}

describe("random generation and game storage", () => {
  it("reaches each first-draw index and completes six unique ascending numbers", () => {
    for (let first = 0; first < 60; first++) {
      let calls = 0;
      const generated = randomGame(() => (calls++ === 0 ? first : 0));
      expect(generated).toContain(first + 1);
      expect(generated).toHaveLength(6);
      expect(new Set(generated).size).toBe(6);
      expect(generated).toEqual([...generated].sort((a, b) => a - b));
      expect(generated.every((value) => value >= 1 && value <= 60)).toBe(true);
    }
  });

  it("rejects modulo tail values, bounds retries and propagates unavailable randomness", () => {
    let attempts = 0;
    expect(randomGame(() => (attempts++ === 0 ? 0xffffffff : 0))).toEqual([
      1, 56, 57, 58, 59, 60,
    ]);
    expect(attempts).toBe(7);
    attempts = 0;
    expect(() =>
      randomGame(() => {
        attempts++;
        return 0xffffffff;
      }),
    ).toThrow(/unavailable/);
    expect(attempts).toBe(128);
    expect(() =>
      randomGame(() => {
        throw new Error("mock failure");
      }),
    ).toThrow("mock failure");
    expect(() => randomGame(() => -1)).toThrow(/unsigned/);
  });

  it("keeps manual and quiz records and expense limit when adding a distinct random record", () => {
    const book = { games: [manual, quiz], spendingLimit: 18_000 };
    const storage = mockStorage(JSON.stringify({ version: 1, value: book }));
    const repository = gameRepository(() => storage);
    expect(repository.read()).toEqual({ ok: true, value: book });
    const randomId = "9".repeat(32);
    const origin = { origin: "random" } as const;
    expect(
      repository.update((current) =>
        saveGame(
          current,
          manual.numbers,
          randomId,
          createdAt,
          undefined,
          origin,
        ),
      ),
    ).toEqual({ ok: false, reason: "duplicate" });
    expect(
      repository.update((current) =>
        saveGame(
          current,
          maximum.numbers,
          randomId,
          createdAt,
          undefined,
          origin,
        ),
      ),
    ).toEqual({ ok: false, reason: "invalid" });
    const numbers = [24, 25, 26, 27, 28, 29];
    const saved = repository.update((current) =>
      saveGame(current, numbers, randomId, createdAt, undefined, origin),
    );
    expect(saved).toMatchObject({
      ok: true,
      book: {
        spendingLimit: 18_000,
        games: [manual, quiz, { origin: "random", numbers }],
      },
    });
    if (!saved.ok) throw new Error("Expected saved record");
    const added = saved.book.games[2]!;
    expect(buildGameDocument([added], new Date(createdAt))).toMatchObject({
      ok: true,
      document: { rows: [{ origin: "Aleatória" }] },
    });
    expect(
      repository.update((current) =>
        saveGame(current, [...numbers, 30], randomId, createdAt, added),
      ),
    ).toMatchObject({ ok: true });
    expect(repository.read()).toMatchObject({
      ok: true,
      value: {
        games: [manual, quiz, { origin: "random", updatedAt: createdAt }],
      },
    });
    storage.deny();
    expect(
      repository.update((current) =>
        saveGame(
          current,
          [31, 32, 33, 34, 35, 36],
          "f".repeat(32),
          createdAt,
          undefined,
          origin,
        ),
      ),
    ).toEqual({ ok: false, reason: "write" });
  });
});

describe("local group and exact money splitting", () => {
  it("splits into floor shares and residual cents with exact totals", () => {
    expect(splitExpense(1200, 4)).toEqual({
      base: 300,
      baseCount: 4,
      residual: 0,
    });
    expect(splitExpense(1000, 3)).toEqual({
      base: 333,
      baseCount: 2,
      residual: 1,
    });
    expect(splitExpense(0, 5)).toEqual({ base: 0, baseCount: 5, residual: 0 });
    const total = Number.MAX_SAFE_INTEGER;
    const split = splitExpense(total, 113)!;
    expect(
      BigInt(split.baseCount) * BigInt(split.base) +
        BigInt(split.residual) * BigInt(split.base + 1),
    ).toBe(BigInt(total));
    for (const value of [0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1]) {
      expect(splitExpense(1000, value)).toBeNull();
    }
    expect(splitExpense(-1, 2)).toBeNull();
    expect(parseParticipants(" 004 ")).toBe(4);
    for (const text of ["", "0", "-1", "1e2", "1.5", "9007199254740992"]) {
      expect(parseParticipants(text)).toBeNull();
    }
  });

  it("retains a snapshot while explicitly identifying edited or removed source records", () => {
    expect(groupTotal(group.entries)).toBe(1200);
    const entry = snapshotGame(manual);
    const changed = { ...manual, numbers: [1, 2, 3, 4, 5, 9, 10] };
    expect(groupEntryStatus(entry, manual)).toBe("current");
    expect(groupEntryStatus(entry, changed)).toBe("changed");
    expect(groupEntryStatus(entry, undefined)).toBe("removed");
    expect(entry.numbers).toEqual([1, 2, 3, 4, 5, 6]);
    expect(groupTotal([snapshotGame(maximum)])).toBe(23_256_000);
  });

  it("rejects empty, duplicate, unordered and incompatible snapshots and invalid group fields", () => {
    expect(isLocalGroup(group)).toBe(true);
    for (const malformed of [
      { ...group, entries: [] },
      { ...group, entries: [group.entries[0], group.entries[0]] },
      {
        ...group,
        entries: [{ ...group.entries[0], numbers: [6, 5, 4, 3, 2, 1] }],
      },
      { ...group, entries: [{ ...group.entries[0], ruleVersion: "future" }] },
      { ...group, name: "x".repeat(61) },
      { ...group, name: "nome\nsegunda linha" },
      { ...group, participants: 0 },
    ])
      expect(isLocalGroup(malformed)).toBe(false);
  });

  it("creates, reads, edits and removes through a separate versioned envelope", () => {
    const storage = mockStorage(null);
    const repository = groupRepository(() => storage);
    expect(repository.read()).toEqual({ ok: true, value: null });
    expect(repository.replace(null, group)).toEqual({ ok: true, value: group });
    expect(JSON.parse(storage.getItem()!)).toEqual({
      version: 1,
      value: group,
    });
    const changed = { ...group, participants: 5 };
    expect(repository.replace(group, changed)).toEqual({
      ok: true,
      value: changed,
    });
    expect(repository.replace(group, null)).toEqual({
      ok: false,
      reason: "changed",
    });
    expect(repository.read()).toEqual({ ok: true, value: changed });
    expect(repository.replace(changed, null)).toEqual({
      ok: true,
      value: null,
    });
  });

  it("preserves unsupported or corrupt data and does not confirm failed writes", () => {
    for (const [raw, reason] of [
      ["{", "corrupt"],
      ['{"version":2,"value":null}', "unknown-version"],
    ]) {
      const storage = mockStorage(raw!);
      const repository = groupRepository(() => storage);
      expect(repository.replace(null, group)).toEqual({ ok: false, reason });
      expect(storage.getItem()).toBe(raw);
    }
    const storage = mockStorage(null);
    const repository = groupRepository(() => storage);
    storage.deny();
    expect(repository.replace(null, group)).toEqual({
      ok: false,
      reason: "write",
    });
    expect(storage.getItem()).toBeNull();
    expect(
      groupRepository(() => {
        throw new Error("blocked");
      }).read(),
    ).toEqual({ ok: false, reason: "unavailable" });
  });
});

describe("manual result checking", () => {
  it("accepts six distinct integers, orders them and indicates the first invalid field", () => {
    expect(parseManualResult(["60", "10", "02", "4", "01", " 32 "])).toEqual({
      ok: true,
      numbers: [1, 2, 4, 10, 32, 60],
    });
    expect(parseManualResult(["01", " 1 ", "3", "4", "5", "6"])).toEqual({
      ok: false,
      reason: "duplicate",
      field: 1,
    });
    for (const invalid of ["1e1", "3.5", "+9", "61", "0", "x"]) {
      expect(parseManualResult(["1", "2", invalid, "4", "5", "6"])).toEqual({
        ok: false,
        reason: "invalid",
        field: 2,
      });
    }
    expect(parseManualResult(["1", "2", "", "4", "5", "6"])).toEqual({
      ok: false,
      reason: "incomplete",
      field: 2,
    });
    expect(parseManualResult(["1", "2"])).toMatchObject({
      ok: false,
      reason: "incomplete",
    });
  });

  it("reports zero, partial and six coincidences, including twenty-number records", () => {
    const noMatch: Game = { ...manual, numbers: [41, 42, 43, 44, 45, 46] };
    expect(
      compareResults([noMatch, manual, maximum], [1, 5, 7, 12, 13, 20])?.map(
        ({ matches }) => matches,
      ),
    ).toEqual([[], [1, 5], [1, 5, 7, 12, 13, 20]]);
    expect(compareResults([manual], [1, 1, 2, 3, 4, 5])).toBeNull();
    expect(compareResults([manual], [1, 2, 3, 4, 5, 6, 7])).toBeNull();
  });
});
