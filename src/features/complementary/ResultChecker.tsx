import "../../styles/complementary.css";
import { useEffect, useRef, useState } from "react";
import { gameOriginLabel } from "../../domain/games";
import { numberLabel } from "../../domain/lottery";
import {
  compareResults,
  parseManualResult,
  resultSize,
} from "../../domain/result-check";
import { BookProblem } from "../games/GameFeedback";
import NumberList from "../games/NumberList";
import { useGameBook } from "../games/game-store";

const emptyFields = () => Array<string>(resultSize).fill("");
const messages = {
  incomplete: "Preencha as seis dezenas.",
  invalid: "Informe números inteiros de 01 a 60.",
  duplicate: "Informe seis dezenas diferentes.",
};

export default function ResultChecker() {
  const book = useGameBook();
  const [fields, setFields] = useState(emptyFields);
  const [result, setResult] = useState<readonly number[] | null>(null);
  const [error, setError] = useState<{ field: number; message: string } | null>(
    null,
  );
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (result) heading.current?.focus();
  }, [result]);

  const rows =
    result && book.ok ? compareResults(book.value.games, result) : null;

  function check() {
    const parsed = parseManualResult(fields);
    if (!parsed.ok) {
      setResult(null);
      setError({ field: parsed.field, message: messages[parsed.reason] });
      inputs.current[parsed.field]?.focus();
      return;
    }
    setError(null);
    setResult(parsed.numbers);
  }

  return (
    <div className="game-layout">
      <form
        className="panel game-stack"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          check();
        }}
      >
        <h2>Informar resultado</h2>
        <p>Digite seis dezenas inteiras e distintas, de 01 a 60.</p>
        <fieldset className="tool-fieldset">
          <legend>Dezenas informadas</legend>
          <div className="result-fields">
            {fields.map((value, index) => (
              <div className="game-field" key={index}>
                <label htmlFor={`result-number-${index}`}>
                  Dezena {index + 1}
                </label>
                <input
                  ref={(input) => {
                    inputs.current[index] = input;
                  }}
                  id={`result-number-${index}`}
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  aria-invalid={error?.field === index || undefined}
                  aria-describedby={
                    error?.field === index ? "result-error" : undefined
                  }
                  value={value}
                  onChange={(event) => {
                    const next = event.target.value;
                    setFields((current) =>
                      current.map((item, position) =>
                        position === index ? next : item,
                      ),
                    );
                    setResult(null);
                    setError(null);
                  }}
                />
              </div>
            ))}
          </div>
        </fieldset>
        {error && (
          <p
            className="inline-notice game-error"
            role="alert"
            id="result-error"
          >
            {error.message}
          </p>
        )}
        <div className="game-actions">
          <button type="submit" className="game-button">
            Conferir registros
          </button>
          <button
            type="button"
            className="game-button game-secondary"
            onClick={() => {
              setFields(emptyFields());
              setResult(null);
              setError(null);
              inputs.current[0]?.focus();
            }}
          >
            Limpar resultado
          </button>
        </div>
        <p className="muted">
          Consulta automática indisponível. Use as dezenas que você deseja
          conferir.
        </p>
      </form>
      <section className="panel game-stack">
        <h2 tabIndex={-1} ref={heading}>
          Coincidências em Meus jogos
        </h2>
        {!result && <p>Informe um resultado para comparar suas combinações.</p>}
        {result && (
          <>
            <p className="inline-notice game-warning">
              Resultado informado pelo usuário — não verificado oficialmente
              pelo EiSena.
            </p>
            <NumberList numbers={result} label="Resultado informado" />
          </>
        )}
        <p className="muted">
          A conferência compara dezenas. Seus registros no EiSena não são
          apostas oficiais.
        </p>
        <BookProblem snapshot={book} />
        {book.ok && book.value.games.length === 0 && (
          <p>Sua lista está vazia.</p>
        )}
        {rows && rows.length > 0 && (
          <ol className="game-list">
            {rows.map(({ game, matches }, index) => (
              <li className="game-entry game-stack" key={game.id}>
                <h3>
                  Combinação {index + 1} · {gameOriginLabel[game.origin]}
                </h3>
                <NumberList numbers={game.numbers} matches={matches} />
                <p>
                  {matches.length === 0
                    ? "Nenhuma dezena coincidente."
                    : matches.length === 1
                      ? "1 dezena coincidente."
                      : `${matches.length} dezenas coincidentes.`}
                </p>
                {matches.length > 0 && (
                  <p>
                    Dezenas coincidentes: {matches.map(numberLabel).join(", ")}.
                  </p>
                )}
              </li>
            ))}
          </ol>
        )}
        <a className="game-button game-secondary" href="/meus-jogos/">
          Meus jogos
        </a>
      </section>
    </div>
  );
}
