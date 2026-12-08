import { createHash, webcrypto } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { quizCatalog } from "../../src/content/quiz/catalog";
import type { OptionId, QuizAnswer } from "../../src/content/quiz/types";
import { canonicalAnswer, serializeQuiz } from "../../src/domain/quiz/answers";
import { quizAlgorithm, unbiasedIndex } from "../../src/domain/quiz/contract";
import { deriveQuizNumbers, webSha256 } from "../../src/domain/quiz/derive";
import {
  answerQuestion,
  createQuizSession,
  moveQuestion,
  type QuizSession,
} from "../../src/domain/quiz/session";
import vectors from "../fixtures/quiz-vectors.json";

const digest = webSha256(webcrypto.subtle);
const question = quizCatalog.questions[0]!;

function sessionFrom(vector: (typeof vectors)[number]): QuizSession {
  const questions = vector.entries.map(([id]) =>
    quizCatalog.questions.find((item) => item.id === id)!,
  );
  const answers = Object.fromEntries(
    vector.entries.map(([id, kind, value]) => {
      const answer: QuizAnswer =
        kind === "custom"
          ? { kind, text: value! }
          : { kind: "option", optionId: value as OptionId };
      return [id, answer];
    }),
  );
  return {
    id: "synthetic",
    algorithm: quizAlgorithm,
    catalogVersion: quizCatalog.version,
    questions,
    answers,
    current: 0,
  };
}

describe("quiz sessions", () => {
  it("samples six distinct questions including the final catalog entry", () => {
    const draw = vi.fn().mockReturnValueOnce(119).mockReturnValue(0);
    const session = createQuizSession(quizCatalog, "sample", draw);
    const ids = session.questions.map(({ id }) => id);
    expect(ids[0]).toBe(quizCatalog.questions.at(-1)?.id);
    expect(new Set(ids).size).toBe(6);
    expect(draw).toHaveBeenCalledTimes(6);
    expect(session.answers).toEqual({});
  });

  it("rejects an invalid catalog and bounds failure of the entropy source", () => {
    const draw = vi.fn(() => 0xffff_ffff);
    expect(() =>
      createQuizSession({ ...quizCatalog, questions: [] }, "sample", draw),
    ).toThrow("catalog");
    expect(() =>
      createQuizSession({ ...quizCatalog, version: "2.0.0" }, "sample", draw),
    ).toThrow("catalog");
    expect(draw).not.toHaveBeenCalled();
    expect(() => createQuizSession(quizCatalog, "sample", draw)).toThrow(
      "entropy",
    );
    expect(draw).toHaveBeenCalledTimes(128);
  });

  it("preserves answers across navigation and replaces an edited answer", () => {
    const session = createQuizSession(quizCatalog, "sample", () => 0);
    expect(moveQuestion(session, -1)).toBe(session);
    const answered = answerQuestion(session, {
      kind: "option",
      optionId: "a01",
    });
    const second = answerQuestion(moveQuestion(answered, 1), {
      kind: "custom",
      text: "Café",
    });
    const edited = answerQuestion(moveQuestion(second, -1), {
      kind: "option",
      optionId: "a02",
    });
    expect(edited.answers[session.questions[0]!.id]).toEqual({
      kind: "option",
      optionId: "a02",
    });
    expect(edited.answers[session.questions[1]!.id]).toEqual({
      kind: "custom",
      text: "Café",
    });
    expect(session.answers).toEqual({});
  });
});

describe("canonical answers", () => {
  it("uses option IDs and distinguishes a custom answer with matching text", () => {
    const option = question.options[0];
    expect(
      canonicalAnswer(question, { kind: "option", optionId: option.id }, 80),
    ).toEqual({ ok: true, value: ["option", option.id] });
    expect(
      canonicalAnswer(question, { kind: "custom", text: option.label }, 80),
    ).toEqual({ ok: true, value: ["custom", option.label.toLowerCase()] });
    expect(
      canonicalAnswer(question, { kind: "option", optionId: "a99" }, 80),
    ).toEqual({ ok: false, reason: "option" });
    expect(canonicalAnswer(question, undefined, 80)).toEqual({
      ok: false,
      reason: "unanswered",
    });
  });

  it.each([
    ["　 ", "empty"],
    ["linha\nextra", "text"],
    ["A\tB", "text"],
    ["A\u2028B", "text"],
    ["A\u202EB", "text"],
    ["\uD800", "text"],
    ["🎨".repeat(81), "length"],
    ["ﬃ".repeat(27), "length"],
    ["İ".repeat(41), "length"],
  ] as const)("rejects invalid or oversized text %#", (value, reason) => {
    expect(
      canonicalAnswer(question, { kind: "custom", text: value! }, 80),
    ).toEqual({ ok: false, reason });
  });

  it("keeps punctuation, accents and emoji, counting code points", () => {
    expect(
      canonicalAnswer(
        question,
        { kind: "custom", text: " CAFE\u0301\u00a0　! 👩‍🎨 " },
        80,
      ),
    ).toEqual({ ok: true, value: ["custom", "café ! 👩‍🎨"] });
    const emoji = "🎨".repeat(80);
    expect(
      canonicalAnswer(question, { kind: "custom", text: emoji }, 80),
    ).toEqual({ ok: true, value: ["custom", emoji] });
  });
});

describe("deterministic derivation", () => {
  it.each(vectors)(
    "reproduces the independent vector $name",
    async (vector) => {
      const session = sessionFrom(vector);
      const canonical = serializeQuiz(quizCatalog, session);
      expect(canonical).toBe(vector.canonical);
      expect(JSON.parse(canonical)).toEqual([
        "eisena.quiz",
        vector.algorithm,
        vector.catalogVersion,
        vector.pairs,
      ]);
      const bytes = new TextEncoder().encode(canonical);
      expect(createHash("sha256").update(bytes).digest("hex")).toBe(
        vector.digest,
      );
      expect(Buffer.from(await digest(bytes)).toString("hex")).toBe(
        vector.digest,
      );
      expect(await deriveQuizNumbers(canonical, digest)).toEqual(
        vector.numbers,
      );
      expect(new Set(vector.numbers).size).toBe(6);
      expect(
        vector.numbers.every((number) => number >= 1 && number <= 60),
      ).toBe(true);
    },
  );

  it("ignores presentation order, answer insertion order, session ID and position", async () => {
    const session = sessionFrom(vectors[1]!);
    const replay = {
      ...session,
      id: "other-id",
      current: 5,
      questions: [...session.questions].reverse(),
      answers: Object.fromEntries(Object.entries(session.answers).reverse()),
    };
    expect(serializeQuiz(quizCatalog, replay)).toBe(vectors[1]!.canonical);
    expect(
      await deriveQuizNumbers(serializeQuiz(quizCatalog, replay), digest),
    ).toEqual(vectors[1]!.numbers);
  });

  it("keeps results stable when only the patch version or normalized spellings change", () => {
    const session = sessionFrom(vectors[1]!);
    const catalog = { ...quizCatalog, version: "1.0.4" } as const;
    const alternate = {
      ...session,
      catalogVersion: catalog.version,
      answers: {
        ...session.answers,
        "personality-001": {
          kind: "custom",
          text: "cafe\u0301 com LEITE",
        } as const,
      },
    };
    expect(serializeQuiz(catalog, alternate)).toBe(vectors[1]!.canonical);
  });

  it("rejects duplicate or foreign questions, missing answers, invalid options and incompatible versions", () => {
    const session = sessionFrom(vectors[0]!);
    const first = session.questions[0]!;
    const rest = session.questions.slice(2);
    expect(() =>
      serializeQuiz(quizCatalog, {
        ...session,
        questions: [first, first, ...rest],
      }),
    ).toThrow("IDs");
    expect(() =>
      serializeQuiz(quizCatalog, {
        ...session,
        questions: [{ ...first, id: "personality-999" }, first, ...rest],
      }),
    ).toThrow("IDs");
    expect(() =>
      serializeQuiz(quizCatalog, { ...session, answers: {} }),
    ).toThrow("Incomplete");
    expect(() =>
      serializeQuiz(quizCatalog, {
        ...session,
        answers: {
          ...session.answers,
          [first.id]: { kind: "option", optionId: "a99" },
        },
      }),
    ).toThrow("response");
    expect(() =>
      serializeQuiz(quizCatalog, { ...session, catalogVersion: "1.0.1" }),
    ).toThrow("versions");
  });

  it("rejects the modulo tail, expands blocks and cannot emit repeats", async () => {
    const rejected = new Uint8Array(32).fill(255);
    const zeros = new Uint8Array(32);
    const blockInputs: Uint8Array[] = [];
    const scripted = vi.fn(async (bytes: Uint8Array) => {
      blockInputs.push(bytes.slice());
      return blockInputs.length === 2 ? rejected : zeros;
    });
    expect(unbiasedIndex(0xffff_ffff, 60)).toBeNull();
    expect(unbiasedIndex(4_294_967_279, 60)).toBe(59);
    expect(await deriveQuizNumbers("fixture", scripted)).toEqual([
      1, 56, 57, 58, 59, 60,
    ]);
    expect(scripted).toHaveBeenCalledTimes(3);
    expect(blockInputs[2]!.at(-1)).toBe(1);
    expect(new TextDecoder().decode(blockInputs[2]!.slice(0, 21))).toBe(
      "eisena.quiz.v1/block\0",
    );
  });

  it("surfaces digest and platform errors and bounds block expansion", async () => {
    await expect(
      deriveQuizNumbers("fixture", webSha256(undefined)),
    ).rejects.toThrow("unavailable");
    await expect(
      deriveQuizNumbers("fixture", async () => {
        throw new Error("digest failed");
      }),
    ).rejects.toThrow("digest failed");
    await expect(
      deriveQuizNumbers("fixture", async () => new Uint8Array(16)),
    ).rejects.toThrow("Invalid SHA-256");
    const blocked = vi.fn(async () => new Uint8Array(32).fill(255));
    await expect(deriveQuizNumbers("fixture", blocked)).rejects.toThrow(
      "exhausted",
    );
    expect(blocked).toHaveBeenCalledTimes(33);
  });
});
