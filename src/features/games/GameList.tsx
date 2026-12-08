import { useEffect, useRef, useState } from "react";
import {
  clearGames,
  gameCost,
  gamesTotal,
  removeGame,
  type Game,
} from "../../domain/games";
import { formatCents } from "../../domain/money";
import { ActionFeedback, BookProblem } from "./GameFeedback";
import { changeGameBook, useGameBook, type GameError } from "./game-store";
import NumberList from "./NumberList";
import SpendingLimitForm from "./SpendingLimitForm";

export default function GameList() {
  const snapshot = useGameBook();
  const [confirmation, setConfirmation] = useState<readonly Game[] | null>(
    null,
  );
  const [error, setError] = useState<GameError | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const listTitle = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("alteracao") === "edicao") {
      setMessage("Edição salva.");
      url.searchParams.delete("alteracao");
      window.history.replaceState(null, "", url);
    }
  }, []);

  if (!snapshot.ok)
    return (
      <div className="reading">
        <BookProblem snapshot={snapshot} />
      </div>
    );

  const book = snapshot.value;
  const total = gamesTotal(book.games);

  async function remove(game: Game) {
    setBusy(true);
    setError(null);
    setMessage("");
    const result = await changeGameBook((current) => removeGame(current, game));
    setBusy(false);
    if (result.ok) {
      setMessage("Combinação excluída.");
      listTitle.current?.focus();
    } else {
      setError(result.reason);
    }
  }

  async function clear() {
    if (!confirmation) return;
    setBusy(true);
    setError(null);
    setMessage("");
    const result = await changeGameBook((current) =>
      clearGames(current, confirmation),
    );
    setBusy(false);
    dialog.current?.close();
    if (result.ok) {
      setMessage("Todas as combinações foram excluídas.");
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
        {book.games.length === 0 ? (
          <>
            <p>Sua lista está vazia.</p>
            <a className="game-button" href="/montar-jogos/">
              Montar combinação
            </a>
          </>
        ) : (
          <>
            <ol className="game-list">
              {book.games.map((game, index) => (
                <li className="game-entry game-stack" key={game.id}>
                  <h3>Combinação {index + 1}</h3>
                  <NumberList numbers={game.numbers} />
                  <p>
                    {game.numbers.length} dezenas ·{" "}
                    {formatCents(gameCost(game))} estimados
                  </p>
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
                      disabled={busy}
                      aria-label={`Excluir combinação ${index + 1}`}
                      onClick={() => void remove(game)}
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
                className="game-button game-secondary"
                disabled={busy}
                onClick={() => {
                  setConfirmation(book.games);
                  dialog.current?.showModal();
                }}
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
        <p className="muted">Exportação em PDF em preparação.</p>
        <a className="game-button game-secondary" href="/">
          Voltar ao início
        </a>
      </section>

      <dialog
        ref={dialog}
        className="game-dialog panel game-stack"
        aria-labelledby="clear-title"
        onClose={() => setConfirmation(null)}
        onCancel={(event) => {
          if (busy) event.preventDefault();
        }}
      >
        <h2 id="clear-title">Excluir todas as combinações?</h2>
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
            className="game-button"
            type="button"
            disabled={busy}
            onClick={() => void clear()}
          >
            Confirmar exclusão
          </button>
        </div>
      </dialog>
    </div>
  );
}
