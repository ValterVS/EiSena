import NumberList from "./NumberList";
import { useEffect, useRef, useState } from "react";
import { megaSenaRules } from "../../config/lottery-rules";
import {
  emptyGameBook,
  gameCost,
  gamesTotal,
  isGameId,
  sameGame,
  saveGame,
  type Game,
} from "../../domain/games";
import {
  canonicalNumbers,
  combinationKey,
  estimateForQuantity,
  numberLabel,
} from "../../domain/lottery";
import { formatCents } from "../../domain/money";
import { draftStorage } from "./draft";
import { ActionFeedback, BookProblem, SpendingContext } from "./GameFeedback";
import {
  changeGameBook,
  newGameId,
  useGameBook,
  type GameError,
} from "./game-store";

const { range, selection } = megaSenaRules;
const availableNumbers = Array.from(
  { length: range.max - range.min + 1 },
  (_, i) => i + range.min,
);

export default function GameBuilder() {
  const snapshot = useGameBook();
  const [editId, setEditId] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    setEditId(new URLSearchParams(window.location.search).get("editar"));
  }, []);

  if (editId === undefined || (!snapshot.ok && snapshot.reason === "loading")) {
    return (
      <p className="inline-notice games-loading">Carregando a montagem…</p>
    );
  }
  if (editId !== null) {
    const existing =
      isGameId(editId) && snapshot.ok
        ? snapshot.value.games.find((game) => game.id === editId)
        : undefined;
    if (!existing) {
      return (
        <div className="reading game-stack">
          <BookProblem snapshot={snapshot} />
          <p className="inline-notice game-error">
            A combinação para edição não está disponível.
          </p>
          <a className="button-link" href="/meus-jogos/">
            Voltar a Meus jogos
          </a>
        </div>
      );
    }
    return <SelectionEditor key={existing.id} existing={existing} />;
  }
  return <SelectionEditor />;
}

function SelectionEditor({ existing }: { existing?: Game }) {
  const snapshot = useGameBook();
  const [draft] = useState(() => draftStorage(existing?.id ?? null));
  const [initial] = useState(() => draft.read());
  const [previous] = useState(() => initial.previous ?? existing);
  const [numbers, setNumbers] = useState(() =>
    initial.previous || !existing ? initial.numbers : existing.numbers,
  );
  const [error, setError] = useState<GameError | null>(null);
  const [minimumError, setMinimumError] = useState(false);
  const [draftFailed, setDraftFailed] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const saving = useRef(false);

  const book = snapshot.ok ? snapshot.value : emptyGameBook;
  const total = gamesTotal(book.games);
  const estimate = estimateForQuantity(numbers.length);
  const key = combinationKey(numbers);
  const duplicate =
    estimate !== null &&
    book.games.some(
      (game) => game.id !== previous?.id && game.numbers.join(",") === key,
    );
  const stale =
    previous !== undefined &&
    !book.games.some((game) => sameGame(game, previous));
  const projected =
    snapshot.ok && estimate !== null && !duplicate && !stale
      ? total + estimate - (previous ? gameCost(previous) : 0)
      : null;
  const atMaximum = numbers.length === selection.max;

  function updateNumbers(next: number[]) {
    setError(null);
    setMinimumError(false);
    setMessage("");
    setNumbers(next);
    if (next.length === 0 && !previous) {
      draft.clear();
      setDraftFailed(false);
    } else {
      setDraftFailed(
        !draft.write({ numbers: next, previous: previous ?? null }),
      );
    }
  }

  function toggle(number: number) {
    if (numbers.includes(number)) {
      updateNumbers(numbers.filter((item) => item !== number));
    } else if (!atMaximum) {
      updateNumbers(canonicalNumbers([...numbers, number]));
    }
  }

  async function save() {
    if (saving.current) return;
    setError(null);
    setMessage("");
    if (estimate === null) {
      setMinimumError(true);
      return;
    }
    saving.current = true;
    setBusy(true);
    try {
      const id = previous?.id ?? newGameId();
      const result = await changeGameBook((current) =>
        saveGame(current, numbers, id, new Date().toISOString(), previous),
      );
      if (!result.ok) {
        setError(result.reason);
        return;
      }
      draft.clear();
      setDraftFailed(false);
      if (previous) {
        window.location.assign("/meus-jogos/?alteracao=edicao");
      } else {
        setNumbers([]);
        setMessage("Combinação salva em Meus jogos.");
      }
    } catch {
      setError("unavailable");
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

  return (
    <div className="game-layout builder-layout">
      <section className="panel game-stack" aria-labelledby="selection-title">
        <div className="selection-heading">
          <div>
            <h2 id="selection-title">
              {previous ? "Editar combinação" : "Dezenas"}
            </h2>
            <p className="muted">
              {numbers.length} de {selection.max} selecionadas
            </p>
          </div>
          <button
            className="game-button game-secondary"
            type="button"
            disabled={busy || numbers.length === 0}
            onClick={() => updateNumbers([])}
          >
            Limpar seleção
          </button>
        </div>
        {atMaximum && (
          <p className="inline-notice game-warning">
            Limite de {selection.max} dezenas atingido. Desmarque uma para
            trocar.
          </p>
        )}
        <div
          className="number-grid"
          role="group"
          aria-label="Dezenas disponíveis"
        >
          {availableNumbers.map((number) => {
            const selected = numbers.includes(number);
            return (
              <button
                key={number}
                type="button"
                className="number-button"
                disabled={busy}
                aria-disabled={atMaximum && !selected ? true : undefined}
                aria-label={`Dezena ${numberLabel(number)}`}
                aria-pressed={selected}
                onClick={() => toggle(number)}
              >
                {numberLabel(number)}
                {selected && (
                  <svg
                    className="selection-mark"
                    aria-hidden="true"
                    viewBox="0 0 12 12"
                  >
                    <path
                      d="m2 6 3 3 5-6"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
        {draftFailed && (
          <p className="inline-notice game-warning">
            O rascunho fica nesta página. O navegador não permitiu guardá-lo
            nesta aba.
          </p>
        )}
      </section>
      <section className="panel game-stack" aria-labelledby="estimate-title">
        <h2 id="estimate-title">Sua seleção</h2>
        <p className="muted">
          Selecione de {selection.min} a {selection.max} dezenas.
        </p>
        {numbers.length > 0 && <NumberList numbers={numbers} />}
        <dl className="amounts">
          <div>
            <dt>Custo estimado</dt>
            <dd className="money">
              {estimate === null ? "—" : formatCents(estimate)}
            </dd>
          </div>
          {snapshot.ok && (
            <div>
              <dt>Total atual da lista</dt>
              <dd>{formatCents(total)}</dd>
            </div>
          )}
          {projected !== null && (
            <div>
              <dt>Total após salvar</dt>
              <dd>{formatCents(projected)}</dd>
            </div>
          )}
        </dl>
        {snapshot.ok && (
          <SpendingContext book={book} total={projected ?? total} />
        )}
        <p className="muted">
          Valores estimados. O EiSena não realiza apostas.
        </p>
        <BookProblem snapshot={snapshot} />
        {stale && snapshot.ok && (
          <p className="inline-notice game-warning">
            Esta combinação mudou em outra aba. Cancele a edição e abra a versão
            atual.
          </p>
        )}
        {duplicate && error !== "duplicate" && (
          <p className="inline-notice game-warning">
            Já existe uma combinação idêntica na lista.
          </p>
        )}
        {minimumError && (
          <p className="inline-notice game-error" role="alert">
            Selecione pelo menos {selection.min} dezenas para salvar.
          </p>
        )}
        <ActionFeedback error={error} message={message} />
        <div className="game-actions">
          <button
            className="game-button"
            type="button"
            disabled={!snapshot.ok || stale}
            aria-disabled={busy || undefined}
            onClick={save}
          >
            {previous ? "Salvar edição" : "Adicionar à lista"}
          </button>
          <a
            className="game-button game-secondary"
            href="/meus-jogos/"
            onClick={previous ? () => draft.clear() : undefined}
          >
            {previous ? "Cancelar edição" : "Meus jogos"}
          </a>
        </div>
      </section>
    </div>
  );
}
