import { useState, type SubmitEvent } from "react";
import { setSpendingLimit, type GameBook } from "../../domain/games";
import { parseBrazilianMoney } from "../../domain/money";
import { changeGameBook, type GameError } from "./game-store";
import { ActionFeedback, SpendingContext } from "./GameFeedback";

export default function SpendingLimitForm({
  book,
  total,
}: {
  book: GameBook;
  total: number;
}) {
  const [value, setValue] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [error, setError] = useState<GameError | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function update(limit: number | null) {
    setBusy(true);
    setError(null);
    setMessage("");
    const result = await changeGameBook((current) =>
      setSpendingLimit(current, limit),
    );
    setBusy(false);
    if (!result.ok) {
      setError(result.reason);
      return;
    }
    setValue("");
    setInvalid(false);
    setMessage(limit === null ? "Limite removido." : "Limite pessoal salvo.");
  }

  function save(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const cents = parseBrazilianMoney(value);
    if (cents === null) {
      setInvalid(true);
      setError(null);
      setMessage("");
      return;
    }
    void update(cents);
  }

  return (
    <form className="game-stack" onSubmit={save} noValidate>
      <SpendingContext book={book} total={total} />
      <div className="game-field">
        <label htmlFor="spending-limit">
          Novo limite pessoal (R$, opcional)
        </label>
        <input
          id="spending-limit"
          type="text"
          inputMode="decimal"
          maxLength={28}
          value={value}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? "limit-help limit-error" : "limit-help"}
          onChange={(event) => {
            setValue(event.currentTarget.value);
            setInvalid(false);
          }}
        />
        <small id="limit-help">Use vírgula para os centavos, como 50,00.</small>
      </div>
      {invalid && (
        <p className="inline-notice game-error" role="alert" id="limit-error">
          Informe um valor válido em reais.
        </p>
      )}
      <div className="game-actions">
        <button
          className="game-button game-secondary"
          disabled={busy}
          type="submit"
        >
          Salvar limite
        </button>
        {book.spendingLimit !== null && (
          <button
            className="game-button game-secondary"
            disabled={busy}
            type="button"
            onClick={() => void update(null)}
          >
            Remover limite
          </button>
        )}
      </div>
      <ActionFeedback error={error} message={message} />
    </form>
  );
}
