import { useRef, useState, type SubmitEvent } from "react";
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
  const updating = useRef(false);
  const originalLimit = useRef<number | null | undefined>(undefined);
  const field = useRef<HTMLInputElement>(null);
  const removeButton = useRef<HTMLButtonElement>(null);

  async function update(limit: number | null, expected: number | null) {
    if (updating.current) return;
    updating.current = true;
    const previousFocus = document.activeElement;
    const removingWithFocus =
      limit === null && previousFocus === removeButton.current;
    setBusy(true);
    setError(null);
    setMessage("");
    const result = await changeGameBook((current) =>
      current.spendingLimit === expected
        ? setSpendingLimit(current, limit)
        : { ok: false, reason: "changed" },
    );
    updating.current = false;
    setBusy(false);
    if (!result.ok) {
      if (result.reason === "changed") {
        originalLimit.current = undefined;
      }
      setError(result.reason);
      return;
    }
    originalLimit.current = undefined;
    setValue("");
    setInvalid(false);
    setMessage(limit === null ? "Limite removido." : "Limite pessoal salvo.");
    if (
      removingWithFocus &&
      (document.activeElement === previousFocus ||
        document.activeElement === document.body)
    ) {
      field.current?.focus();
    }
  }

  function save(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (updating.current) return;
    const cents = parseBrazilianMoney(value);
    if (cents === null) {
      setInvalid(true);
      setError(null);
      setMessage("");
      field.current?.focus();
      return;
    }
    void update(
      cents,
      originalLimit.current === undefined
        ? book.spendingLimit
        : originalLimit.current,
    );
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
          ref={field}
          type="text"
          inputMode="decimal"
          maxLength={28}
          value={value}
          readOnly={busy}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? "limit-help limit-error" : "limit-help"}
          onChange={(event) => {
            if (!value) originalLimit.current = book.spendingLimit;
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
          aria-disabled={busy || undefined}
          type="submit"
        >
          Salvar limite
        </button>
        {book.spendingLimit !== null && (
          <button
            className="game-button game-secondary"
            aria-disabled={busy || undefined}
            ref={removeButton}
            type="button"
            onClick={() => void update(null, book.spendingLimit)}
          >
            Remover limite
          </button>
        )}
      </div>
      <ActionFeedback error={error} message={message} />
    </form>
  );
}
