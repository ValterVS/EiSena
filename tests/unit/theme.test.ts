import { describe, expect, it } from "vitest";
import {
  isTheme,
  themeKey,
  themeStorage,
  themeVersion,
} from "../../src/features/theme/preference";

function storageFixture(initial?: string) {
  const entries = new Map(initial === undefined ? [] : [[themeKey, initial]]);
  const storage = () => ({
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => {
      entries.set(key, value);
    },
  });
  return { entries, preference: themeStorage(storage), storage };
}

describe("preferência visual", () => {
  it("aceita somente as duas aparências", () => {
    expect(isTheme("light")).toBe(true);
    expect(isTheme("green")).toBe(true);
    expect(isTheme("dark")).toBe(false);
    expect(isTheme(null)).toBe(false);
  });

  it.each([
    undefined,
    "{json inválido",
    "null",
    '"green"',
    '{"version":1}',
    '{"version":1,"value":"dark"}',
    '{"version":2,"value":"green"}',
  ])("retorna ao claro para o registro %s sem sobrescrevê-lo", (value) => {
    const { entries, preference } = storageFixture(value);
    expect(preference.read()).toBe("light");
    expect(entries.get(themeKey)).toBe(value);
  });

  it("salva um envelope versionado e recupera a escolha em nova leitura", () => {
    const { preference, entries, storage } = storageFixture();
    expect(preference.write("green")).toBe(true);
    expect(entries.get(themeKey)).toBe(
      JSON.stringify({ version: themeVersion, value: "green" }),
    );
    expect(themeStorage(storage).read()).toBe("green");
    expect(preference.write("light")).toBe(true);
    expect(themeStorage(storage).read()).toBe("light");
  });

  it.each(["{quebrado", '{"version":2,"value":"green"}'])(
    "mantém %s mesmo quando o usuário tenta alternar o tema",
    (raw) => {
      const { entries, preference } = storageFixture(raw);
      expect(preference.write("green")).toBe(false);
      expect(entries.get(themeKey)).toBe(raw);
    },
  );

  it("tolera falha de acesso ao storage", () => {
    const preference = themeStorage(() => {
      throw new Error("Armazenamento bloqueado");
    });
    expect(preference.read()).toBe("light");
    expect(preference.write("green")).toBe(false);
  });

  it("informa falha de escrita quando a quota está esgotada", () => {
    const initial = JSON.stringify({ version: themeVersion, value: "light" });
    const preference = themeStorage(() => ({
      getItem: () => initial,
      setItem: () => {
        throw new Error("Quota esgotada");
      },
    }));
    expect(preference.write("green")).toBe(false);
    expect(preference.read()).toBe("light");
  });
});
