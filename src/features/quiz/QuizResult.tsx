import { useRef, useState } from "react";
import { gamesTotal, saveGame } from "../../domain/games";
import { estimateForQuantity } from "../../domain/lottery";
import { formatCents } from "../../domain/money";
import { quizAlgorithm } from "../../domain/quiz/contract";
import { ActionFeedback, SpendingContext } from "../games/GameFeedback";
import {
  changeGameBook,
  newGameId,
  useGameBook,
  type GameError,
} from "../games/game-store";
import NumberList from "../games/NumberList";
import CardTools from "../export/CardTools";
import "../../styles/export.css";

export default function QuizResult({
  numbers,
  onRestart,
}: {
  numbers: readonly number[];
  onRestart: () => void;
}) {
  const snapshot = useGameBook();
  const [error, setError] = useState<GameError | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [showCard, setShowCard] = useState(false);
  const cardButton = useRef<HTMLButtonElement>(null);
  const saving = useRef(false);

  async function save() {
    if (saving.current || saved) return;
    saving.current = true;
    setBusy(true);
    setError(null);
    try {
      const id = newGameId();
      const now = new Date().toISOString();
      const result = await changeGameBook((current) =>
        saveGame(current, numbers, id, now, undefined, {
          origin: "quiz",
          quizAlgorithmVersion: quizAlgorithm,
        }),
      );
      if (result.ok) setSaved(true);
      else setError(result.reason);
    } catch {
      setError("unavailable");
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

  const existing =
    snapshot.ok &&
    snapshot.value.games.find(
      (game) => game.numbers.join(",") === numbers.join(","),
    );
  const estimate = estimateForQuantity(numbers.length) ?? 0;
  const projected = snapshot.ok
    ? gamesTotal(snapshot.value.games) + (existing ? 0 : estimate)
    : null;

  return (
    <section className="panel game-stack quiz-panel quiz-result">
      <h2 tabIndex={-1}>Sua combinação personalizada</h2>
      <NumberList numbers={numbers} />
      <p>Uma combinação simbólica criada a partir das suas respostas.</p>
      <p className="muted">
        Suas escolhas não alteram as probabilidades de premiação.
      </p>
      {snapshot.ok && projected !== null && (
        <>
          <dl className="amounts">
            <div>
              <dt>Total estimado {existing ? "da lista" : "após salvar"}</dt>
              <dd className="money">{formatCents(projected)}</dd>
            </div>
          </dl>
          <SpendingContext book={snapshot.value} total={projected} />
        </>
      )}
      <ActionFeedback
        error={error}
        message={saved ? "Combinação salva em Meus jogos." : undefined}
      />
      <div className="game-actions">
        <button
          className="game-button"
          type="button"
          aria-disabled={busy || saved || undefined}
          onClick={() => void save()}
        >
          {busy ? "Salvando…" : "Adicionar à lista"}
        </button>
        <button
          className="game-button game-secondary"
          type="button"
          aria-expanded={showCard}
          ref={cardButton}
          onClick={() => setShowCard(!showCard)}
        >
          Criar cartão
        </button>
      </div>
      {showCard && (
        <CardTools
          numbers={numbers}
          onClose={() => {
            setShowCard(false);
            cardButton.current?.focus();
          }}
        />
      )}
      <div className="game-actions">
        <a className="game-text-action" href="/meus-jogos/">
          Meus jogos
        </a>
        <a className="game-text-action" href="/">
          Voltar ao início
        </a>
        <button
          className="game-text-action"
          type="button"
          onClick={onRestart}
          disabled={busy}
        >
          Reiniciar quiz
        </button>
      </div>
    </section>
  );
}
