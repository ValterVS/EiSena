import type {
  QuestionCatalog,
  QuestionId,
  QuizAnswer,
  QuizQuestion,
} from "../../content/quiz/types";
import { quizAlgorithm, quizQuestionCount } from "./contract";
import { semanticCatalogVersion, type QuizSession } from "./session";

type AnswerIssue = "unanswered" | "empty" | "length" | "text" | "option";
type CanonicalAnswer = readonly ["option" | "custom", string];
type AnswerCheck =
  { ok: true; value: CanonicalAnswer } | { ok: false; reason: AnswerIssue };

const invalidText = /[\p{Cc}\p{Zl}\p{Zp}\p{Bidi_Control}]/u;

function normalizeCustom(text: string, maxCodePoints: number): AnswerCheck {
  if (!text.isWellFormed() || invalidText.test(text)) {
    return { ok: false, reason: "text" };
  }
  if ([...text].length > maxCodePoints) return { ok: false, reason: "length" };
  const normalized = text
    .normalize("NFKC")
    .replace(/\p{White_Space}+/gu, " ")
    .trim()
    .toLowerCase();
  if (!normalized) return { ok: false, reason: "empty" };
  if (invalidText.test(normalized)) return { ok: false, reason: "text" };
  if ([...normalized].length > maxCodePoints)
    return { ok: false, reason: "length" };
  return { ok: true, value: ["custom", normalized] };
}

export function canonicalAnswer(
  question: QuizQuestion,
  answer: QuizAnswer | undefined,
  maxCodePoints: number,
): AnswerCheck {
  if (!answer) return { ok: false, reason: "unanswered" };
  if (
    answer.kind === "option" &&
    question.options.some(({ id }) => id === answer.optionId)
  ) {
    return { ok: true, value: ["option", answer.optionId] };
  }
  if (
    answer.kind === "custom" &&
    question.allowsCustomAnswer &&
    typeof answer.text === "string"
  ) {
    return normalizeCustom(answer.text, maxCodePoints);
  }
  return { ok: false, reason: "option" };
}

export function answerError(
  reason: AnswerIssue,
  maxCodePoints: number,
): string {
  switch (reason) {
    case "unanswered":
    case "option":
      return "Escolha uma alternativa para continuar.";
    case "empty":
      return "Escreva sua resposta para continuar.";
    case "length":
      return `Use até ${maxCodePoints} caracteres, inclusive após o ajuste de espaços e acentos.`;
    case "text":
      return "Escreva em uma única linha e remova caracteres de controle.";
  }
}

export function serializeQuiz(
  catalog: QuestionCatalog,
  session: QuizSession,
): string {
  const version = semanticCatalogVersion(catalog.version);
  if (
    !version ||
    session.catalogVersion !== catalog.version ||
    session.algorithm !== quizAlgorithm
  ) {
    throw new Error("Incompatible quiz versions");
  }
  if (
    session.questions.length !== quizQuestionCount ||
    Object.keys(session.answers).length !== quizQuestionCount
  ) {
    throw new Error("Incomplete quiz session");
  }

  const seen = new Set<QuestionId>();
  const pairs = session.questions.map(({ id }) => {
    const question = catalog.questions.find((entry) => entry.id === id);
    if (!question || seen.has(id)) throw new Error("Invalid quiz question IDs");
    seen.add(id);
    const answer = canonicalAnswer(
      question,
      session.answers[id],
      catalog.customAnswer.maxCodePoints,
    );
    if (!answer.ok) throw new Error("Invalid quiz response");
    return [id, ...answer.value] as const;
  });
  pairs.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return JSON.stringify(["eisena.quiz", quizAlgorithm, version, pairs]);
}
