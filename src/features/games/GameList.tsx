import { useEffect, useRef, useState } from "react";
import {
  clearGames,
  gameCost,
  gameOriginLabel,
  gamesTotal,
  removeGame,
  type Game,
} from "../../domain/games";
import { formatCents } from "../../domain/money";
import { selectGames } from "../../domain/export/game-document";
import { usePdfExport } from "../export/usePdfExport";
import "../../styles/export.css";
import { ActionFeedback, BookProblem } from "./GameFeedback";
import { changeGameBook, useGameBook, type GameError } from "./game-store";
import NumberList from "./NumberList";
import SpendingLimitForm from "./SpendingLimitForm";

type Confirmation =
  | { scope: "all"; games: readonly Game[] }
  | { scope: "one"; game: Game; index: number };

export default function GameList() {
  const snapshot = useGameBook();
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [error, setError] = useState<GameError | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [selection, setSelection] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const pdf = usePdfExport();
  const dialog = useRef<HTMLDialogElement>(null);
  const listTitle = useRef<HTMLHeadingElement>(null);
  const deleting = useRef(false);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("alteracao") === "edicao") {
      setMessage("Edição salva.");
      url.searchParams.delete("alteracao");
      window.history.replaceState(null, "", url);
    }
  }, []);

  useEffect(() => {
    if (confirmation && dialog.current && !dialog.current.open) {
      dialog.current.showModal();
    }
  }, [confirmation]);

  if (!snapshot.ok)
    return (
      <div className="reading">
        <BookProblem snapshot={snapshot} />
      </div>
    );

  const book = snapshot.value;
  const total = gamesTotal(book.games);
  const selectedGames = selectGames(book.games, selection);

  async function confirmDeletion() {
    if (!confirmation || deleting.current) return;
    deleting.current = true;
    setBusy(true);
    setError(null);
    setMessage("");
    const result = await changeGameBook((current) =>
      confirmation.scope === "all"
        ? clearGames(current, confirmation.games)
        : removeGame(current, confirmation.game),
    );
    deleting.current = false;
    setBusy(false);
    dialog.current?.close();
    if (result.ok) {
      setMessage(
        confirmation.scope === "all"
          ? "Todas as combinações foram excluídas."
          : "Combinação excluída.",
      );
      listTitle.current?.focus();
    } else {
      setError(result.reason);
    }
  }

  return (
    <div className="game-layout">
      <section className="panel game-stack" aria-labelledby="saved-title">
        <h2 id="saved-title" tabIndex={-1} ref={listTitle}>
          Combinações locais
        </h2>
        <ActionFeedback error={error} message={message} />
        {book.games.length === 0 && (
          <div className="empty-state">
            <p>Sua lista está vazia.</p>
            <a className="game-button" href="/montar-jogos/">
              Montar combinação
            </a>
          </div>
        )}
        <section className="pdf-tools game-stack" aria-labelledby="pdf-title">
          <h3 id="pdf-title">Exportar em PDF</h3>
          {book.games.length === 0 ? (
            <p className="muted">Adicione uma combinação para exportar.</p>
          ) : (
            <>
              <p>
                Resumo A4 para organização pessoal, com dezenas e valores
                estimados.
              </p>
              {selectedGames.length > 0 && (
                <p>
                  {selectedGames.length}{" "}
                  {selectedGames.length === 1 ? "selecionada" : "selecionadas"}{" "}
                  · {formatCents(gamesTotal(selectedGames))} estimados
                </p>
              )}
              <div className="game-actions">
                <button
                  className="game-button"
                  type="button"
                  aria-disabled={pdf.pending || undefined}
                  onClick={() => void pdf.exportGames(book.games)}
                >
                  Baixar PDF de todas ({book.games.length})
                </button>
                {selectedGames.length > 0 && (
                  <button
                    className="game-button game-secondary"
                    type="button"
                    aria-disabled={pdf.pending || undefined}
                    onClick={() => void pdf.exportGames(selectedGames)}
                  >
                    Baixar seleção
                  </button>
                )}
              </div>
            </>
          )}
          {pdf.pending && <p role="status">Preparando o PDF…</p>}
          {pdf.error && (
            <p role="alert" className="inline-notice game-error">
              {pdf.error}
            </p>
          )}
          {pdf.message && (
            <p role="status" className="inline-notice game-success">
              {pdf.message}
            </p>
          )}
        </section>
        {book.games.length > 0 && (
          <>
            <ol className="game-list">
              {book.games.map((game, index) => (
                <li className="game-entry game-stack" key={game.id}>
                  <h3>Combinação {index + 1}</h3>
                  <NumberList numbers={game.numbers} />
                  <div className="game-entry-summary">
                    <p>
                      {game.numbers.length} dezenas ·{" "}
                      {gameOriginLabel[game.origin]}
                    </p>
                    <strong>{formatCents(gameCost(game))} estimados</strong>
                  </div>
                  <label className="pdf-selection">
                    <input
                      type="checkbox"
                      aria-label={`Selecionar combinação ${index + 1} para PDF`}
                      checked={selection.has(game.id)}
                      onChange={(event) => {
                        const checked = event.currentTarget.checked;
                        setSelection((previous) => {
                          const next = new Set(previous);
                          if (checked) next.add(game.id);
                          else next.delete(game.id);
                          return next;
                        });
                      }}
                    />
                    Selecionar para PDF
                  </label>
                  <div className="game-actions">
                    <a
                      className="game-button game-secondary"
                      href={`/montar-jogos/?editar=${game.id}`}
                      aria-label={`Editar combinação ${index + 1}`}
                    >
                      Editar
                    </a>
                    <button
                      type="button"
                      className="game-button game-secondary"
                      aria-label={`Baixar PDF da combinação ${index + 1}`}
                      aria-disabled={pdf.pending || undefined}
                      onClick={() => void pdf.exportGames([game])}
                    >
                      Baixar PDF
                    </button>
                    <button
                      type="button"
                      className="game-button game-danger"
                      disabled={busy}
                      aria-label={`Excluir combinação ${index + 1}`}
                      onClick={() =>
                        setConfirmation({ scope: "one", game, index })
                      }
                    >
                      Excluir
                    </button>
                  </div>
                </li>
              ))}
            </ol>
            <div className="game-actions">
              <a className="game-button" href="/montar-jogos/">
                Montar combinação
              </a>
              <button
                type="button"
                className="game-button game-danger"
                disabled={busy}
                onClick={() =>
                  setConfirmation({ scope: "all", games: book.games })
                }
              >
                Excluir todas
              </button>
            </div>
          </>
        )}
      </section>

      <section className="panel game-stack" aria-labelledby="list-total">
        <h2 id="list-total">Resumo</h2>
        <dl className="amounts">
          <div>
            <dt>Total estimado da lista</dt>
            <dd className="money">{formatCents(total)}</dd>
          </div>
        </dl>
        <SpendingLimitForm book={book} total={total} />
        <a className="game-button game-secondary" href="/">
          Voltar ao início
        </a>
      </section>

      <dialog
        ref={dialog}
        className="game-dialog panel game-stack"
        aria-labelledby="deletion-title"
        onClose={() => setConfirmation(null)}
        onCancel={(event) => {
          if (busy) event.preventDefault();
        }}
      >
        <h2 id="deletion-title">
          {confirmation?.scope === "one"
            ? `Excluir combinação ${confirmation.index + 1}?`
            : "Excluir todas as combinações?"}
        </h2>
        {confirmation?.scope === "one" && (
          <NumberList numbers={confirmation.game.numbers} />
        )}
        <p>O limite pessoal será mantido.</p>
        <div className="game-actions">
          <button
            className="game-button game-secondary"
            type="button"
            disabled={busy}
            onClick={() => dialog.current?.close()}
          >
            Cancelar
          </button>
          <button
            className="game-button game-danger"
            type="button"
            aria-disabled={busy || undefined}
            onClick={() => void confirmDeletion()}
          >
            Confirmar exclusão
          </button>
        </div>
      </dialog>
    </div>
  );
}
