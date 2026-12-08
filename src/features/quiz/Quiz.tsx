import { useCallback, useEffect, useRef, useState } from "react";
import type { QuestionCatalog, QuizAnswer } from "../../content/quiz/types";
import {
  answerError,
  canonicalAnswer,
  serializeQuiz,
} from "../../domain/quiz/answers";
import { deriveQuizNumbers, webSha256 } from "../../domain/quiz/derive";
import {
  answerQuestion,
  createQuizSession,
  moveQuestion,
  type QuizSession,
} from "../../domain/quiz/session";
import QuizQuestionForm, { type QuizProblem } from "./QuizQuestionForm";
import QuizResult from "./QuizResult";

type View =
  | { kind: "loading" | "closed" | "unavailable" }
  | { kind: "question"; catalog: QuestionCatalog; session: QuizSession }
  | { kind: "result"; numbers: readonly number[] };
type QuestionView = Extract<View, { kind: "question" }>;

export default function Quiz() {
  const [view, setView] = useState<View>({ kind: "loading" });
  const [error, setError] = useState<QuizProblem | null>(null);
  const [busy, setBusy] = useState(false);
  const region = useRef<HTMLDivElement>(null);
  const sequence = useRef(0);
  const finishing = useRef(false);
  const focusPending = useRef(false);

  const begin = useCallback(async (focus: boolean) => {
    const request = ++sequence.current;
    setView({ kind: "loading" });
    setError(null);
    setBusy(false);
    finishing.current = false;
    try {
      const { quizCatalog } = await import("../../content/quiz/catalog");
      if (sequence.current !== request) return;
      const id = crypto.getRandomValues(new Uint32Array(4)).join("-");
      const word = new Uint32Array(1);
      const session = createQuizSession(
        quizCatalog,
        id,
        () => crypto.getRandomValues(word)[0]!,
      );
      focusPending.current = focus;
      setView({ kind: "question", catalog: quizCatalog, session });
    } catch {
      if (sequence.current !== request) return;
      focusPending.current = focus;
      setView({ kind: "unavailable" });
    }
  }, []);

  useEffect(() => {
    void begin(false);
    function discard() {
      sequence.current++;
      finishing.current = false;
      setBusy(false);
      setError(null);
      setView({ kind: "closed" });
    }
    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) discard();
    }
    window.addEventListener("pagehide", discard);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      sequence.current++;
      window.removeEventListener("pagehide", discard);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [begin]);

  const step = view.kind === "question" ? view.session.current : undefined;
  const sessionId = view.kind === "question" ? view.session.id : undefined;
  useEffect(() => {
    if (focusPending.current) {
      focusPending.current = false;
      region.current?.querySelector<HTMLElement>("h2")?.focus();
    }
  }, [step, sessionId, view.kind]);

  useEffect(() => {
    if (error?.kind === "calculation") {
      region.current?.querySelector<HTMLElement>("#quiz-error")?.focus();
    }
  }, [error]);

  function move(current: QuestionView, amount: -1 | 1) {
    if (finishing.current) return;
    setError(null);
    focusPending.current = true;
    setView({ ...current, session: moveQuestion(current.session, amount) });
  }

  function choose(current: QuestionView, answer: QuizAnswer) {
    if (finishing.current) return;
    setError(null);
    setView({ ...current, session: answerQuestion(current.session, answer) });
  }

  async function advance(current: QuestionView) {
    const { catalog, session } = current;
    const question = session.questions[session.current];
    if (finishing.current || !question) return;
    const limit = catalog.customAnswer.maxCodePoints;
    const answer = canonicalAnswer(
      question,
      session.answers[question.id],
      limit,
    );
    if (!answer.ok) {
      setError({
        kind: "validation",
        message: answerError(answer.reason, limit),
      });
      region.current
        ?.querySelector<HTMLInputElement>(
          session.answers[question.id]?.kind === "custom"
            ? "#quiz-custom"
            : 'input[type="radio"]',
        )
        ?.focus();
      return;
    }
    if (session.current + 1 < session.questions.length) {
      move(current, 1);
      return;
    }

    setError(null);
    if (!globalThis.crypto?.subtle) {
      setError({
        kind: "calculation",
        message:
          "O cálculo precisa de um navegador com Web Crypto em uma conexão segura ou localhost.",
      });
      return;
    }
    finishing.current = true;
    setBusy(true);
    const request = sequence.current;
    try {
      const canonical = serializeQuiz(catalog, session);
      const numbers = await deriveQuizNumbers(
        canonical,
        webSha256(crypto.subtle),
      );
      if (sequence.current !== request) return;
      focusPending.current = true;
      setView({ kind: "result", numbers });
    } catch {
      if (sequence.current === request) {
        setError({
          kind: "calculation",
          message:
            "Não foi possível calcular a combinação. Suas respostas continuam nesta sessão. Tente novamente.",
        });
      }
    } finally {
      if (sequence.current === request) {
        finishing.current = false;
        setBusy(false);
      }
    }
  }

  return (
    <div className="reading quiz" ref={region}>
      {view.kind === "loading" && (
        <p className="inline-notice quiz-loading" role="status">
          Carregando perguntas…
        </p>
      )}
      {view.kind === "unavailable" && (
        <section className="panel game-stack">
          <h2 tabIndex={-1}>Quiz indisponível</h2>
          <p role="alert">
            Não foi possível preparar as perguntas neste navegador.
          </p>
          <button
            className="game-button"
            type="button"
            onClick={() => void begin(true)}
          >
            Tentar novamente
          </button>
        </section>
      )}
      {view.kind === "closed" && (
        <section className="panel game-stack">
          <h2 tabIndex={-1}>Sessão encerrada</h2>
          <p>As respostas eram mantidas apenas durante a sessão.</p>
          <button
            className="game-button"
            type="button"
            onClick={() => void begin(true)}
          >
            Iniciar quiz
          </button>
        </section>
      )}
      {view.kind === "question" && (
        <QuizQuestionForm
          session={view.session}
          policy={view.catalog.customAnswer}
          busy={busy}
          error={error}
          onAnswer={(answer) => choose(view, answer)}
          onAdvance={() => void advance(view)}
          onBack={() => move(view, -1)}
          onRestart={() => void begin(true)}
          onInvalidPaste={() =>
            setError({
              kind: "validation",
              message: "Cole apenas uma linha de texto.",
            })
          }
        />
      )}
      {view.kind === "result" && (
        <QuizResult numbers={view.numbers} onRestart={() => void begin(true)} />
      )}
    </div>
  );
}
