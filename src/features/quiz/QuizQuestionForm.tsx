import type { CustomAnswerPolicy, QuizAnswer } from "../../content/quiz/types";
import type { QuizSession } from "../../domain/quiz/session";

export type QuizProblem = {
  kind: "validation" | "calculation";
  message: string;
};

type Props = {
  session: QuizSession;
  policy: CustomAnswerPolicy;
  busy: boolean;
  error: QuizProblem | null;
  onAnswer: (answer: QuizAnswer) => void;
  onAdvance: () => void;
  onBack: () => void;
  onRestart: () => void;
  onInvalidPaste: () => void;
};

export default function QuizQuestionForm({
  session,
  policy,
  busy,
  error,
  onAnswer,
  onAdvance,
  onBack,
  onRestart,
  onInvalidPaste,
}: Props) {
  const { current, questions } = session;
  const question = questions[current];
  if (!question) return null;
  const answer = session.answers[question.id];
  const custom = answer?.kind === "custom";
  const customText = custom ? answer.text : "";
  const invalid = error?.kind === "validation";
  const progress = `Pergunta ${current + 1} de ${questions.length}`;

  return (
    <>
      {current === 0 && (
        <div className="quiz-intro">
          <p>
            Responda a seis perguntas e descubra uma combinação inspirada nas
            suas escolhas.
          </p>
          <p className="muted">
            Você pode escrever suas respostas. Suas escolhas não alteram as
            chances de premiação.
          </p>
        </div>
      )}
      <div className="quiz-progress">
        <span id="quiz-progress">{progress}</span>
        <progress
          aria-labelledby="quiz-progress"
          value={current + 1}
          max={questions.length}
        />
      </div>
      <section
        className="panel game-stack quiz-panel"
        data-question-id={question.id}
      >
        <h2 tabIndex={-1} id="quiz-prompt">
          <span className="visually-hidden">{progress}. </span>
          {question.prompt}
        </h2>
        <form
          className="game-stack"
          onSubmit={(event) => {
            event.preventDefault();
            onAdvance();
          }}
        >
          <fieldset
            className="quiz-choices"
            disabled={busy}
            aria-describedby={invalid ? "quiz-error" : undefined}
          >
            <legend>Escolha uma resposta</legend>
            {question.options.map((option) => (
              <label className="quiz-choice" key={option.id}>
                <input
                  type="radio"
                  name="quiz-choice"
                  value={option.id}
                  checked={
                    answer?.kind === "option" && answer.optionId === option.id
                  }
                  onChange={() =>
                    onAnswer({ kind: "option", optionId: option.id })
                  }
                />
                <span>{option.label}</span>
              </label>
            ))}
            <label className="quiz-choice">
              <input
                type="radio"
                name="quiz-choice"
                value="custom"
                checked={custom}
                onChange={() => onAnswer({ kind: "custom", text: "" })}
              />
              <span>{policy.label}</span>
            </label>
            {custom && (
              <div className="game-field quiz-custom">
                <label htmlFor="quiz-custom">Sua resposta</label>
                <input
                  id="quiz-custom"
                  type="text"
                  value={customText}
                  placeholder={policy.placeholder}
                  aria-describedby={`quiz-privacy quiz-count${invalid ? " quiz-error" : ""}`}
                  aria-invalid={invalid || undefined}
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  onChange={(event) =>
                    onAnswer({ kind: "custom", text: event.target.value })
                  }
                  onPaste={(event) => {
                    if (
                      /[\r\n]/u.test(event.clipboardData.getData("text/plain"))
                    ) {
                      event.preventDefault();
                      onInvalidPaste();
                    }
                  }}
                />
                <small id="quiz-privacy">{policy.privacyHint}</small>
                <small id="quiz-count">
                  {[...customText].length} de {policy.maxCodePoints} caracteres
                </small>
              </div>
            )}
          </fieldset>
          {error && (
            <p
              id="quiz-error"
              className="inline-notice game-error"
              role="alert"
              tabIndex={error.kind === "calculation" ? -1 : undefined}
            >
              {error.message}
            </p>
          )}
          <div className="game-actions quiz-navigation">
            {current === 0 ? (
              <a className="game-text-action" href="/">
                Voltar
              </a>
            ) : (
              <button
                className="game-text-action"
                type="button"
                disabled={busy}
                onClick={onBack}
              >
                Voltar
              </button>
            )}
            <button className="game-button" type="submit" disabled={busy}>
              {busy
                ? "Calculando…"
                : current + 1 === questions.length
                  ? "Ver resultado"
                  : "Continuar"}
            </button>
          </div>
        </form>
      </section>
      <button
        className="game-text-action quiz-restart"
        type="button"
        disabled={busy}
        onClick={onRestart}
      >
        Reiniciar quiz
      </button>
    </>
  );
}
