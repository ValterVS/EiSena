import { describe, expect, it, vi } from "vitest";
import { megaSenaRules } from "../../src/config/lottery-rules";
import {
  buildGameDocument,
  selectGames,
} from "../../src/domain/export/game-document";
import {
  cardFormats,
  cardModel,
  cardTheme,
  shareData,
} from "../../src/domain/export/card";
import type { Game } from "../../src/domain/games";
import { quizAlgorithm } from "../../src/domain/quiz/contract";

const date = new Date("2026-12-09T01:00:00Z");
const manual: Game = {
  id: "1".repeat(32),
  origin: "manual",
  numbers: [1, 2, 3, 4, 5, 6],
  createdAt: "2026-12-08T12:00:00.000Z",
  ruleVersion: megaSenaRules.ruleVersion,
};
const quiz: Game = {
  ...manual,
  id: "2".repeat(32),
  numbers: [2, 8, 12, 34, 45, 60],
  origin: "quiz",
  quizAlgorithmVersion: quizAlgorithm,
};

describe("models a private PDF snapshot", () => {
  it("preserves export order, copies only allowed fields and uses the actual local generation date", () => {
    const extra = {
      ...quiz,
      answer: "RESPOSTA-SINTETICA",
      digest: "HASH-SINTETICO",
      sessionId: "SESSAO-SINTETICA",
    };
    const snapshot = buildGameDocument([extra, manual], date);
    expect(snapshot).toEqual({
      ok: true,
      document: {
        filename: "eisena-combinacoes-2026-12-08.pdf",
        date: "08/12/2026, 22:00",
        ruleVersion: "mega-sena-v1",
        referencePrice: "R$\u00a06,00",
        total: "R$\u00a012,00",
        rows: [
          {
            number: 1,
            labels: ["02", "08", "12", "34", "45", "60"],
            origin: "Quiz",
            estimatedCost: "R$\u00a06,00",
          },
          {
            number: 2,
            labels: ["01", "02", "03", "04", "05", "06"],
            origin: "Manual",
            estimatedCost: "R$\u00a06,00",
          },
        ],
      },
    });
    extra.numbers = [1, 5, 10, 20, 30, 40];
    expect(snapshot).toMatchObject({
      document: {
        rows: [
          { labels: ["02", "08", "12", "34", "45", "60"] },
          { origin: "Manual" },
        ],
      },
    });
  });

  it("restores selected entries from the current list in display order and computes the maximum correctly", () => {
    const maximum = {
      ...manual,
      id: "3".repeat(32),
      numbers: Array.from({ length: 20 }, (_, i) => i + 1),
    };
    const games = selectGames(
      [manual, maximum, quiz],
      new Set([quiz.id, "removed", maximum.id]),
    );
    expect(games).toEqual([maximum, quiz]);
    expect(buildGameDocument(games, date)).toMatchObject({
      ok: true,
      document: {
        total: "R$\u00a0232.566,00",
        rows: [
          {
            labels: maximum.numbers.map((n) => String(n).padStart(2, "0")),
            origin: "Manual",
            estimatedCost: "R$\u00a0232.560,00",
          },
          { origin: "Quiz" },
        ],
      },
    });
    expect(selectGames([manual], new Set())).toEqual([]);
  });

  it("rejects empty, malformed and incompatible input", () => {
    expect(buildGameDocument([], date)).toEqual({ ok: false, reason: "empty" });
    for (const game of [
      null,
      { ...manual, numbers: [1, 1, 3, 4, 5, 6] },
      { ...manual, ruleVersion: "future" },
      { ...quiz, quizAlgorithmVersion: "future" },
    ]) {
      expect(buildGameDocument([manual, game], date)).toEqual({
        ok: false,
        reason: "invalid",
      });
    }
    expect(buildGameDocument([manual], new Date(NaN))).toEqual({
      ok: false,
      reason: "invalid",
    });
  });
});

describe("prepares a quiz card with public fields", () => {
  it("keeps numbers and text fixed in both formats and chooses a safe default theme", () => {
    const square = cardModel(
      [...quiz.numbers].reverse(),
      "square",
      cardTheme(undefined),
    );
    const vertical = cardModel(quiz.numbers, "vertical", cardTheme("green"));
    expect(square).toMatchObject({
      theme: "light",
      width: 1080,
      height: 1080,
      filename: "eisena-cartao-quadrado.png",
    });
    expect(vertical).toMatchObject({
      theme: "green",
      width: 1080,
      height: 1920,
      filename: "eisena-cartao-vertical.png",
    });
    expect(vertical.labels).toEqual(square.labels);
    expect(vertical.summary).toBe(
      "EiSena · Combinação simbólica: 02 · 08 · 12 · 34 · 45 · 60. Registro pessoal. Não constitui aposta registrada.",
    );
    expect(cardTheme("unexpected")).toBe("light");
    expect(Object.keys(cardFormats)).toEqual(["square", "vertical"]);
    expect(() => cardModel([1, 2, 3, 4, 5, 5], "square", "light")).toThrow();
    expect(() => cardModel([1, 2, 3, 4, 5, 6, 7], "square", "light")).toThrow();
  });

  it("prefers a shareable PNG and falls back to text or local actions", () => {
    const file = new File(["synthetic"], "eisena-cartao.png", {
      type: "image/png",
    });
    const share = vi.fn();
    expect(shareData({ share, canShare: () => true }, file, "Texto")).toEqual({
      files: [file],
    });
    expect(
      shareData(
        { share, canShare: (data) => Boolean(data?.text) },
        file,
        "Texto",
      ),
    ).toEqual({ text: "Texto" });
    expect(shareData({ share }, file, "Texto")).toEqual({ text: "Texto" });
    expect(
      shareData({ share, canShare: () => false }, file, "Texto"),
    ).toBeNull();
    expect(shareData({}, file, "Texto")).toBeNull();
    expect(share).not.toHaveBeenCalled();
  });
});
