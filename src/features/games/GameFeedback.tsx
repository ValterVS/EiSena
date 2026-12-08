import type { GameBook } from "../../domain/games";
import { formatCents } from "../../domain/money";
import { isOverLimit } from "../../domain/games";
import { gameErrorMessage, type GameError, useGameBook } from "./game-store";

export function BookProblem({
  snapshot,
}: {
  snapshot: ReturnType<typeof useGameBook>;
}) {
  if (snapshot.ok) return null;
  if (snapshot.reason === "loading")
    return (
      <p className="inline-notice games-loading">Carregando a lista local…</p>
    );
  return (
    <p className="inline-notice game-error" role="alert">
      {gameErrorMessage(snapshot.reason)}
    </p>
  );
}

export function ActionFeedback({
  error,
  message,
}: {
  error: GameError | null;
  message?: string;
}) {
  return (
    <>
      {error && (
        <p className="inline-notice game-error" role="alert">
          {gameErrorMessage(error)}
        </p>
      )}
      {message && (
        <p className="inline-notice game-success" role="status">
          {message}
        </p>
      )}
    </>
  );
}

export function SpendingContext({
  book,
  total,
}: {
  book: GameBook;
  total: number;
}) {
  return (
    <div className="spending-context">
      <p>
        Limite pessoal:{" "}
        {book.spendingLimit === null
          ? "não definido"
          : formatCents(book.spendingLimit)}
      </p>
      {isOverLimit(total, book.spendingLimit) && (
        <p className="inline-notice game-warning">
          O total estimado está acima do limite pessoal.
        </p>
      )}
    </div>
  );
}
