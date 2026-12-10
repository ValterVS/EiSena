import { describe, expect, it } from "vitest";
import {
  clearGames,
  emptyGameBook,
  gamesTotal,
  isGameBook,
  isOverLimit,
  removeGame,
  saveGame,
  setSpendingLimit,
  type BookChange,
} from "../../src/domain/games";
import { gameRepository, gamesKey } from "../../src/features/games/repository";

const first = [1, 2, 3, 4, 5, 6];
const second = [...first, 7];
const id = (value: number) => String(value).padStart(32, "0");
const now = "2026-12-08T10:00:00.000Z";
const later = "2026-12-08T10:01:00.000Z";

function book(result: BookChange) {
  if (!result.ok) throw new Error(result.reason);
  return result.book;
}

const oneGame = book(saveGame(emptyGameBook, first, id(1), now));
const twoGames = book(saveGame(oneGame, second, id(2), now));

describe("lista local de combinações", () => {
  it("calcula o total de registros com sobreposição parcial", () => {
    expect(gamesTotal(twoGames.games)).toBe(4800);
    expect(twoGames.games).toHaveLength(2);
  });

  it("rejeita duplicidades exatas e seleções inválidas ao cadastrar", () => {
    expect(saveGame(oneGame, [...first].reverse(), id(2), now)).toEqual({
      ok: false,
      reason: "duplicate",
    });
    expect(saveGame(oneGame, [1, 2], id(2), now)).toEqual({
      ok: false,
      reason: "invalid",
    });
  });

  it("edita sem trocar identidade nem data de criação e atualiza o custo", () => {
    const original = twoGames.games[0]!;
    const edited = book(
      saveGame(
        twoGames,
        [60, 10, 6, 5, 4, 3, 2, 1],
        original.id,
        later,
        original,
      ),
    );
    expect(edited.games[0]).toEqual({
      ...original,
      numbers: [1, 2, 3, 4, 5, 6, 10, 60],
      updatedAt: later,
    });
    expect(gamesTotal(edited.games)).toBe(21000);
    expect(original.numbers).toEqual(first);
  });

  it("previne edição duplicada e não sobrescreve alterações concorrentes", () => {
    const original = twoGames.games[0]!;
    expect(saveGame(twoGames, second, original.id, later, original)).toEqual({
      ok: false,
      reason: "duplicate",
    });
    const updated = book(
      saveGame(twoGames, [7, 8, 9, 10, 11, 12], original.id, later, original),
    );
    expect(saveGame(updated, first, original.id, later, original)).toEqual({
      ok: false,
      reason: "changed",
    });
    expect(clearGames(updated, twoGames.games)).toEqual({
      ok: false,
      reason: "changed",
    });
  });

  it("exclui o registro correspondente e preserva o limite ao limpar a lista", () => {
    const withLimit = book(setSpendingLimit(twoGames, 1500));
    const removed = book(removeGame(withLimit, withLimit.games[0]!));
    expect(removed.games).toEqual([twoGames.games[1]]);
    expect(gamesTotal(removed.games)).toBe(4200);
    expect(book(clearGames(removed, removed.games))).toEqual({
      games: [],
      spendingLimit: 1500,
    });
  });

  it("aceita limite zero, sinaliza apenas quando o total ultrapassa o limite e permite removê-lo", () => {
    expect(isOverLimit(600, 600)).toBe(false);
    expect(isOverLimit(600, 0)).toBe(true);
    expect(isOverLimit(600, null)).toBe(false);
    expect(
      book(setSpendingLimit(book(setSpendingLimit(oneGame, 0)), null))
        .spendingLimit,
    ).toBeNull();
    expect(setSpendingLimit(oneGame, -1)).toEqual({
      ok: false,
      reason: "invalid",
    });
  });
});

describe("persistência de jogos", () => {
  it.each([
    { ...oneGame, games: [oneGame.games[0], oneGame.games[0]] },
    {
      ...oneGame,
      games: [oneGame.games[0], { ...oneGame.games[0], id: id(2) }],
    },
    {
      ...oneGame,
      games: [{ ...oneGame.games[0], numbers: [1, 1, 2, 3, 4, 5] }],
    },
    {
      ...oneGame,
      games: [{ ...oneGame.games[0], numbers: [1, 2, 3, 4, 5, 61] }],
    },
    { ...oneGame, games: [{ ...oneGame.games[0], numbers: [1, 2, 3, 4, 5] }] },
    {
      ...oneGame,
      games: [{ ...oneGame.games[0], ruleVersion: "desconhecida" }],
    },
    { ...oneGame, spendingLimit: 1.5 },
  ])("rejeita o conteúdo inválido %j", (value) =>
    expect(isGameBook(value)).toBe(false),
  );

  it("carrega lista vazia se não há dados e restaura jogos após escrita", () => {
    const values = new Map<string, string>();
    const provider = () => ({
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => {
        values.set(key, value);
      },
    });
    const repository = gameRepository(provider);
    expect(repository.read()).toEqual({ ok: true, value: emptyGameBook });
    expect(
      repository.update((current) => saveGame(current, first, id(1), now)).ok,
    ).toBe(true);
    expect(gameRepository(provider).read()).toEqual({
      ok: true,
      value: oneGame,
    });
    expect(JSON.parse(values.get(gamesKey)!)).toMatchObject({ version: 1 });
  });

  it.each([
    ["{quebrado", "corrupt"],
    [JSON.stringify({ version: 2, value: emptyGameBook }), "unknown-version"],
    [JSON.stringify({ version: 1, value: { games: [] } }), "corrupt"],
  ])("preserva dados incompatíveis: %s", (raw, reason) => {
    const write = () => {
      throw new Error("gravou em chave incompatível");
    };
    const repository = gameRepository(() => ({
      getItem: () => raw,
      setItem: write,
    }));
    expect(repository.read()).toEqual({ ok: false, reason });
    expect(
      repository.update((current) => saveGame(current, first, id(1), now)),
    ).toEqual({ ok: false, reason });
  });

  it("distingue leitura bloqueada de quota excedida e não afirma que gravou", () => {
    const blocked = gameRepository(() => {
      throw new Error("bloqueado");
    });
    const full = gameRepository(() => ({
      getItem: () => null,
      setItem: () => {
        throw new Error("quota");
      },
    }));
    expect(blocked.read()).toEqual({ ok: false, reason: "unavailable" });
    expect(
      full.update((current) => saveGame(current, first, id(1), now)),
    ).toEqual({ ok: false, reason: "write" });
    expect(full.read()).toEqual({ ok: true, value: emptyGameBook });
  });

  it("preserva atualização observada após ler e antes de gravar a lista", () => {
    let raw: string | null = null;
    const otherTab = JSON.stringify({
      version: 1,
      value: { ...emptyGameBook, spendingLimit: 2400 },
    });
    const repository = gameRepository(() => ({
      getItem: () => raw,
      setItem: (_key, next) => {
        raw = next;
      },
    }));

    expect(
      repository.update((current) => {
        raw = otherTab;
        return saveGame(current, first, id(1), now);
      }),
    ).toEqual({ ok: false, reason: "changed" });
    expect(raw).toBe(otherTab);
  });

  it("recusa confirmação quando outra atualização já tomou o lugar da escrita", () => {
    let raw: string | null = null;
    const otherTab = JSON.stringify({
      version: 1,
      value: { ...emptyGameBook, spendingLimit: 3100 },
    });
    const repository = gameRepository(() => ({
      getItem: () => raw,
      setItem: () => {
        raw = otherTab;
      },
    }));
    expect(
      repository.update((current) => saveGame(current, first, id(1), now)),
    ).toEqual({ ok: false, reason: "changed" });
    expect(raw).toBe(otherTab);
  });
});
