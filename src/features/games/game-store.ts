import { useSyncExternalStore } from "react";
import type { GameBook, BookChange } from "../../domain/games";
import { gameRepository, gamesKey } from "./repository";

const repository = gameRepository(() => window.localStorage);
const loading = { ok: false, reason: "loading" } as const;
let snapshot: ReturnType<typeof repository.read> | typeof loading = loading;
const listeners = new Set<() => void>();

function refresh() {
  snapshot = repository.read();
  for (const listener of listeners) listener();
}

function onStorage(event: StorageEvent) {
  if (event.key === gamesKey || event.key === null) refresh();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", refresh);
    refresh();
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", refresh);
    }
  };
}

const getSnapshot = () => snapshot;
const getServerSnapshot = () => loading;

export function useGameBook() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function newGameId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

export async function changeGameBook(change: (book: GameBook) => BookChange) {
  try {
    const perform = () => {
      const result = repository.update(change);
      refresh();
      return result;
    };
    // Serialize writes across cooperating tabs when the browser supports Web Locks.
    return navigator.locks
      ? await navigator.locks.request(gamesKey, perform)
      : perform();
  } catch {
    return { ok: false, reason: "unavailable" } as const;
  }
}

export type GameError = Exclude<
  Awaited<ReturnType<typeof changeGameBook>>,
  { ok: true }
>["reason"];

export function gameErrorMessage(reason: GameError): string {
  switch (reason) {
    case "duplicate":
      return "Uma combinação com exatamente essas dezenas já está em Meus jogos.";
    case "changed":
      return "A lista mudou em outra aba. Confira a versão atual antes de tentar novamente.";
    case "invalid":
      return "Confira os dados informados e tente novamente.";
    case "unknown-version":
      return "A lista foi criada em uma versão incompatível. Os dados foram preservados e a edição está indisponível.";
    case "corrupt":
      return "Os dados locais da lista não puderam ser validados. O conteúdo original foi preservado.";
    case "write":
      return "A alteração não foi salva. Verifique se há espaço no navegador e tente novamente.";
    case "unavailable":
      return "O armazenamento local está indisponível. Verifique as permissões do navegador e recarregue a página.";
  }
}
