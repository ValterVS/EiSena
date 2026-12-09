import "../../styles/complementary.css";
import { useEffect, useRef, useState } from "react";
import {
  groupEntryStatus,
  groupNameLimit,
  groupTotal,
  parseParticipants,
  snapshotGame,
  splitExpense,
  validGroupName,
  type GroupEntry,
  type LocalGroup,
} from "../../domain/groups";
import { formatCents } from "../../domain/money";
import { BookProblem } from "../games/GameFeedback";
import NumberList from "../games/NumberList";
import { newGameId, useGameBook } from "../games/game-store";
import { groupKey, groupRepository } from "./group-repository";

const repository = groupRepository(() => window.localStorage);

const storageErrors = {
  unavailable: "O armazenamento local da organização está indisponível.",
  corrupt:
    "A organização local contém dados inválidos. O conteúdo foi preservado.",
  "unknown-version":
    "A organização foi criada em uma versão incompatível. O conteúdo foi preservado.",
  changed:
    "A organização mudou em outra aba. Recarregue para consultar a versão atual.",
  invalid: "Confira os dados da organização e tente novamente.",
  write: "O navegador não conseguiu salvar a alteração. Tente novamente.",
};

export default function GroupOrganizer() {
  const book = useGameBook();
  const [stored, setStored] = useState<ReturnType<
    typeof repository.read
  > | null>(null);
  const [name, setName] = useState("");
  const [participantText, setParticipantText] = useState("2");
  const [entries, setEntries] = useState<readonly GroupEntry[]>([]);
  const [feedback, setFeedback] = useState<{
    text: string;
    error?: boolean;
    field?: string;
  } | null>(null);
  const [pending, setPending] = useState(false);
  const busy = useRef(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const nameField = useRef<HTMLInputElement>(null);
  const participantField = useRef<HTMLInputElement>(null);
  const entryField = useRef<HTMLFieldSetElement>(null);
  const title = useRef<HTMLHeadingElement>(null);

  function loadFields(record: LocalGroup | null) {
    setName(record?.name ?? "");
    setParticipantText(String(record?.participants ?? 2));
    setEntries(record?.entries ?? []);
  }

  useEffect(() => {
    const record = repository.read();
    setStored(record);
    if (record.ok) loadFields(record.value);
  }, []);

  const participants = parseParticipants(participantText);
  const total = groupTotal(entries);
  const split =
    participants === null ? null : splitExpense(total, participants);
  const selected = new Map(entries.map((entry) => [entry.gameId, entry]));
  const games = book.ok ? book.value.games : [];
  const gameIds = new Set(games.map(({ id }) => id));
  const detached = entries.filter(({ gameId }) => !gameIds.has(gameId));

  function changeEntry(entry: GroupEntry, include: boolean) {
    setFeedback(null);
    setEntries((current) =>
      include
        ? [...current, entry]
        : current.filter(({ gameId }) => gameId !== entry.gameId),
    );
  }

  function showError(text: string, field?: string) {
    setFeedback({ text, error: true, field });
    if (field === "name") nameField.current?.focus();
    if (field === "participants") participantField.current?.focus();
    if (field === "games") entryField.current?.focus();
  }

  async function commit(next: LocalGroup | null) {
    if (!stored?.ok || busy.current) return;
    const previous = stored.value;
    busy.current = true;
    setPending(true);
    setFeedback(null);
    try {
      const write = () => repository.replace(previous, next);
      const outcome = navigator.locks
        ? await navigator.locks.request(groupKey, write)
        : write();
      if (!outcome.ok) {
        showError(storageErrors[outcome.reason]);
      } else {
        setStored(outcome);
        if (!next) {
          loadFields(null);
          title.current?.focus();
        }
        setFeedback({
          text: next
            ? "Organização salva neste navegador."
            : "Organização removida.",
        });
      }
    } catch {
      showError(storageErrors.unavailable);
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  function save() {
    if (!stored?.ok || busy.current) return;
    if (!validGroupName(name)) {
      showError(
        `Use até ${groupNameLimit} caracteres em uma única linha para o nome.`,
        "name",
      );
    } else if (participants === null) {
      showError(
        "Informe uma quantidade inteira e positiva de participantes.",
        "participants",
      );
    } else if (!entries.length) {
      showError(
        "Selecione ao menos uma combinação para salvar a organização.",
        "games",
      );
    } else {
      try {
        const id = stored.value?.id ?? newGameId();
        void commit({ id, name: name.trim(), participants, entries });
      } catch {
        showError(
          "Não foi possível preparar o registro local. Tente novamente.",
        );
      }
    }
  }

  if (!stored || !stored.ok) {
    return (
      <div className="reading game-layout complementary-single">
        <p
          className={`inline-notice games-loading${stored ? " game-error" : ""}`}
          role={stored ? "alert" : "status"}
        >
          {stored ? storageErrors[stored.reason] : "Carregando a organização…"}
        </p>
      </div>
    );
  }

  return (
    <div className="game-layout">
      <form
        className="panel game-stack"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <h2 tabIndex={-1} ref={title}>
          Organização local
        </h2>
        <p>
          Use registros pessoais para planejar despesas em grupo. O EiSena não
          registra bolões oficiais nem recebe valores.
        </p>
        <div className="game-field">
          <label htmlFor="group-name">Nome do grupo (opcional)</label>
          <input
            ref={nameField}
            id="group-name"
            autoComplete="off"
            aria-invalid={feedback?.field === "name" || undefined}
            aria-describedby={
              feedback?.field === "name"
                ? "group-name-hint group-feedback"
                : "group-name-hint"
            }
            value={name}
            disabled={pending}
            onChange={(event) => {
              setName(event.target.value);
              setFeedback(null);
            }}
          />
          <small id="group-name-hint">
            Use um apelido para o grupo e evite dados pessoais.
          </small>
        </div>
        <div className="game-field">
          <label htmlFor="group-participants">
            Quantidade de participantes
          </label>
          <input
            ref={participantField}
            id="group-participants"
            inputMode="numeric"
            aria-invalid={feedback?.field === "participants" || undefined}
            aria-describedby={
              feedback?.field === "participants" ? "group-feedback" : undefined
            }
            value={participantText}
            disabled={pending}
            onChange={(event) => {
              setParticipantText(event.target.value);
              setFeedback(null);
            }}
          />
        </div>
        <BookProblem snapshot={book} />
        <fieldset
          className="tool-fieldset"
          ref={entryField}
          tabIndex={-1}
          disabled={pending}
          aria-describedby={
            feedback?.field === "games" ? "group-feedback" : undefined
          }
        >
          <legend>Combinações do grupo</legend>
          {book.ok && !games.length && <p>Sua lista de jogos está vazia.</p>}
          <ul className="game-list">
            {games.map((game, index) => {
              const entry = selected.get(game.id);
              const current = snapshotGame(game);
              const changed =
                entry && groupEntryStatus(entry, game) === "changed";
              return (
                <li className="game-entry game-stack" key={game.id}>
                  <label className="group-choice">
                    <input
                      type="checkbox"
                      checked={Boolean(entry)}
                      onChange={(event) =>
                        changeEntry(current, event.target.checked)
                      }
                    />
                    Combinação {index + 1}
                  </label>
                  <NumberList numbers={(entry ?? current).numbers} />
                  {changed && (
                    <>
                      <p className="muted">
                        Alterada em Meus jogos. O grupo mantém as dezenas
                        salvas.
                      </p>
                      <button
                        type="button"
                        className="game-button game-secondary"
                        onClick={(event) => {
                          event.currentTarget
                            .closest("li")
                            ?.querySelector("input")
                            ?.focus();
                          setFeedback(null);
                          setEntries((list) =>
                            list.map((item) =>
                              item.gameId === game.id ? current : item,
                            ),
                          );
                        }}
                      >
                        Atualizar dezenas da combinação {index + 1} no grupo
                      </button>
                    </>
                  )}
                </li>
              );
            })}
            {detached.map((entry, index) => (
              <li className="game-entry game-stack" key={entry.gameId}>
                <label className="group-choice">
                  <input
                    type="checkbox"
                    checked
                    onChange={() => {
                      entryField.current?.focus();
                      changeEntry(entry, false);
                    }}
                  />
                  Manter registro {index + 1} no grupo
                </label>
                <NumberList numbers={entry.numbers} />
                <p className="muted">
                  {book.ok
                    ? "Removido de Meus jogos. O grupo mantém a cópia salva."
                    : "A cópia salva está disponível. A lista atual não pôde ser conferida."}
                </p>
              </li>
            ))}
          </ul>
          <a className="game-button game-secondary" href="/meus-jogos/">
            Meus jogos
          </a>
        </fieldset>
        {feedback && (
          <p
            id="group-feedback"
            className={`inline-notice ${feedback.error ? "game-error" : "game-success"}`}
            role={feedback.error ? "alert" : "status"}
          >
            {feedback.text}
          </p>
        )}
        <div className="game-actions">
          <button
            className="game-button"
            type="submit"
            aria-disabled={pending || undefined}
          >
            {pending ? "Salvando…" : "Salvar organização"}
          </button>
          {stored.value && (
            <button
              className="game-button game-danger"
              type="button"
              disabled={pending}
              onClick={() => dialog.current?.showModal()}
            >
              Remover organização
            </button>
          )}
        </div>
      </form>
      <section className="panel game-stack" aria-labelledby="group-split-title">
        <h2 id="group-split-title">Divisão estimada</h2>
        <div aria-live="polite" className="game-stack group-total">
          {entries.length === 0 ? (
            <p>Selecione combinações para ver a divisão.</p>
          ) : (
            <>
              <p>
                {entries.length}{" "}
                {entries.length === 1 ? "combinação" : "combinações"} no grupo
              </p>
              <dl className="amounts">
                <div>
                  <dt>Total estimado</dt>
                  <dd className="money">{formatCents(total)}</dd>
                </div>
              </dl>
              {split && participants !== null ? (
                split.residual === 0 ? (
                  <p>
                    {formatCents(split.base)} por participante ({participants}).
                  </p>
                ) : (
                  <>
                    <p>
                      {split.baseCount} × {formatCents(split.base)} e{" "}
                      {split.residual} × {formatCents(split.base + 1)}.
                    </p>
                    <p>
                      {split.residual}{" "}
                      {split.residual === 1
                        ? "centavo residual distribuído"
                        : "centavos residuais distribuídos"}{" "}
                      em parcelas de 1 centavo.
                    </p>
                  </>
                )
              ) : (
                <p>
                  Informe a quantidade de participantes para dividir o total.
                </p>
              )}
            </>
          )}
        </div>
        <p className="muted">
          A divisão é informativa e não representa cobrança ou pagamento.
        </p>
      </section>
      <dialog
        ref={dialog}
        className="game-dialog panel game-stack"
        aria-labelledby="group-remove-title"
      >
        <h2 id="group-remove-title">Remover esta organização?</h2>
        <p>As combinações de Meus jogos serão mantidas.</p>
        <div className="game-actions">
          <button
            className="game-button game-secondary"
            type="button"
            onClick={() => dialog.current?.close()}
          >
            Cancelar
          </button>
          <button
            className="game-button game-danger"
            type="button"
            onClick={() => {
              dialog.current?.close();
              void commit(null);
            }}
          >
            Confirmar remoção
          </button>
        </div>
      </dialog>
    </div>
  );
}
