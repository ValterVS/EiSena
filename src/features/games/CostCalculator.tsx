import { useState } from "react";
import { megaSenaRules } from "../../config/lottery-rules";
import { gameCost, gamesTotal } from "../../domain/games";
import { estimateForQuantity, simpleCombinations } from "../../domain/lottery";
import { formatCents } from "../../domain/money";
import { BookProblem } from "./GameFeedback";
import { useGameBook } from "./game-store";
import SpendingLimitForm from "./SpendingLimitForm";

const { selection, priceInCents } = megaSenaRules;
const quantities = Array.from(
  { length: selection.max - selection.min + 1 },
  (_, index) => index + selection.min,
);

export default function CostCalculator() {
  const [quantity, setQuantity] = useState<number>(selection.min);
  const snapshot = useGameBook();
  const loading = !snapshot.ok && snapshot.reason === "loading";
  const combinations = simpleCombinations(quantity);
  const cost = estimateForQuantity(quantity);

  return (
    <div className="game-layout">
      <section className="panel game-stack" aria-labelledby="simulate-title">
        <h2 id="simulate-title">Simular despesa</h2>
        <div className="game-field">
          <label htmlFor="quantity">Quantidade de dezenas</label>
          <select
            id="quantity"
            value={quantity}
            disabled={loading}
            onChange={(event) => setQuantity(Number(event.currentTarget.value))}
          >
            {quantities.map((value) => (
              <option key={value} value={value}>
                {value} dezenas
              </option>
            ))}
          </select>
        </div>
        {cost !== null && combinations !== null && (
          <>
            <dl className="amounts">
              <div>
                <dt>Custo estimado da seleção</dt>
                <dd className="money">{formatCents(cost)}</dd>
              </div>
            </dl>
            <p>
              {combinations.toLocaleString("pt-BR")}{" "}
              {combinations === 1
                ? "combinação simples"
                : "combinações simples"}{" "}
              × {formatCents(priceInCents.simple)}
            </p>
            <p className="muted">
              O cálculo conta os grupos distintos de {selection.min} dezenas
              presentes na seleção, sem gerar esses grupos.
            </p>
          </>
        )}
        <p className="muted">
          A simulação não adiciona combinações à sua lista. O EiSena não realiza
          apostas.
        </p>
      </section>

      <section className="panel game-stack" aria-labelledby="saved-costs">
        <h2 id="saved-costs">Despesas da lista pessoal</h2>
        <BookProblem snapshot={snapshot} />
        {snapshot.ok && (
          <>
            {snapshot.value.games.length > 0 ? (
              <ol className="cost-list">
                {snapshot.value.games.map((game, index) => (
                  <li key={game.id}>
                    <span>
                      Combinação {index + 1} · {game.numbers.length} dezenas
                    </span>
                    <strong>{formatCents(gameCost(game))}</strong>
                  </li>
                ))}
              </ol>
            ) : (
              <p>Sua lista está vazia.</p>
            )}
            <dl className="amounts">
              <div>
                <dt>Total estimado da lista</dt>
                <dd className="money">
                  {formatCents(gamesTotal(snapshot.value.games))}
                </dd>
              </div>
            </dl>
            <SpendingLimitForm
              book={snapshot.value}
              total={gamesTotal(snapshot.value.games)}
            />
          </>
        )}
        <a className="game-button game-secondary" href="/meus-jogos/">
          Meus jogos
        </a>
      </section>
    </div>
  );
}
