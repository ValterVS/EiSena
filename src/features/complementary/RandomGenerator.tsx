import "../../styles/complementary.css";
import { useEffect, useRef, useState } from "react";
import { saveGame } from "../../domain/games";
import { randomGame } from "../../domain/random-game";
import { ActionFeedback, BookProblem } from "../games/GameFeedback";
import NumberList from "../games/NumberList";
import {
  changeGameBook,
  newGameId,
  useGameBook,
  type GameError,
} from "../games/game-store";

export default function RandomGenerator() {
  const book = useGameBook();
  const [numbers, setNumbers] = useState<number[] | null>(null);
  const [generationError, setGenerationError] = useState(false);
  const [saveError, setSaveError] = useState<GameError | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const saving = useRef(false);

  useEffect(() => {
    if (numbers) heading.current?.focus();
  }, [numbers]);

  function generate() {
    if (saving.current) return;
    try {
      const word = new Uint32Array(1);
      setNumbers(randomGame(() => crypto.getRandomValues(word)[0]!));
      setGenerationError(false);
      setSaved(false);
      setSaveError(null);
    } catch {
      setGenerationError(true);
    }
  }

  async function save() {
    if (!numbers || saved || saving.current) return;
    saving.current = true;
    setPending(true);
    setSaveError(null);
    try {
      const id = newGameId();
      const now = new Date().toISOString();
      const result = await changeGameBook((current) =>
        saveGame(current, numbers, id, now, undefined, { origin: "random" }),
      );
      if (result.ok) setSaved(true);
      else setSaveError(result.reason);
    } catch {
      setSaveError("unavailable");
    } finally {
      saving.current = false;
      setPending(false);
    }
  }

  return (
    <div className="reading game-layout complementary-single">
      <section className="panel game-stack" aria-labelledby="random-title">
        <h2 id="random-title" tabIndex={-1} ref={heading}>
          {numbers ? "Sua combinação aleatória" : "Gerar uma combinação"}
        </h2>
        {numbers && <NumberList numbers={numbers} />}
        <p>
          Cada combinação válida tem a mesma chance de ser sorteada. Uso
          recreativo.
        </p>
        <div className="game-actions">
          <button
            type="button"
            className={numbers ? "game-button game-secondary" : "game-button"}
            disabled={pending}
            onClick={generate}
          >
            Gerar combinação
          </button>
          {numbers && (
            <button
              type="button"
              className="game-button game-secondary"
              aria-disabled={pending || saved || undefined}
              onClick={() => void save()}
            >
              {pending ? "Salvando…" : "Adicionar à lista"}
            </button>
          )}
        </div>
        {generationError && (
          <p className="inline-notice game-error" role="alert">
            Não foi possível sortear as dezenas neste navegador. Tente
            novamente.
          </p>
        )}
        {numbers && !saveError && <BookProblem snapshot={book} />}
        <ActionFeedback
          error={saveError}
          message={saved ? "Combinação salva em Meus jogos." : undefined}
        />
        <a className="game-text-action" href="/meus-jogos/">
          Meus jogos
        </a>
      </section>
    </div>
  );
}
