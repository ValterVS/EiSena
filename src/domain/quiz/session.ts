import type {
  CatalogVersion,
  QuestionCatalog,
  QuestionId,
  QuizAnswer,
  QuizQuestion,
} from "../../content/quiz/types";
import { validateQuizCatalog } from "../../content/quiz/validate";
import { quizAlgorithm, quizQuestionCount, unbiasedIndex } from "./contract";

export type QuizSession = {
  readonly id: string;
  readonly catalogVersion: CatalogVersion;
  readonly algorithm: typeof quizAlgorithm;
  readonly questions: readonly QuizQuestion[];
  readonly answers: Readonly<Partial<Record<QuestionId, QuizAnswer>>>;
  readonly current: number;
};

export function semanticCatalogVersion(version: string): string | null {
  // Patch versions preserve question and option identities.
  return /^1\.0\.(0|[1-9][0-9]*)$/.test(version) ? "1.0.0" : null;
}

export function createQuizSession(
  catalog: QuestionCatalog,
  id: string,
  randomWord: () => number,
): QuizSession {
  if (
    !semanticCatalogVersion(catalog.version) ||
    validateQuizCatalog(catalog).length
  ) {
    throw new Error("Invalid or unsupported quiz catalog");
  }

  const questions = [...catalog.questions];
  let selected = 0;
  // Partial Fisher–Yates over the full catalog. A faulty entropy source
  // cannot leave the browser stuck in a rejection loop.
  for (
    let attempt = 0;
    attempt < 128 && selected < quizQuestionCount;
    attempt++
  ) {
    const index = unbiasedIndex(randomWord(), questions.length - selected);
    if (index === null) continue;
    const target = selected + index;
    [questions[selected], questions[target]] = [
      questions[target]!,
      questions[selected]!,
    ];
    selected++;
  }
  if (selected !== quizQuestionCount) throw new Error("Quiz entropy exhausted");

  return {
    id,
    catalogVersion: catalog.version,
    algorithm: quizAlgorithm,
    questions: questions.slice(0, selected),
    answers: {},
    current: 0,
  };
}

export function answerQuestion(
  session: QuizSession,
  answer: QuizAnswer,
): QuizSession {
  const question = session.questions[session.current];
  if (!question) return session;
  const id = question.id;
  return { ...session, answers: { ...session.answers, [id]: answer } };
}

export function moveQuestion(session: QuizSession, step: -1 | 1): QuizSession {
  const current = session.current + step;
  return current < 0 || current >= session.questions.length
    ? session
    : { ...session, current };
}
