import { describe, expect, it } from "vitest";
import { megaSenaRules } from "../../src/config/lottery-rules";
import {
  combinationKey,
  estimateForQuantity,
  isDraftSelection,
  simpleCombinations,
  validateNumbers,
} from "../../src/domain/lottery";
import { formatCents, parseBrazilianMoney } from "../../src/domain/money";

const expected = [
  600, 4200, 16800, 50400, 126000, 277200, 554400, 1029600, 1801800, 3003000,
  4804800, 7425600, 11138400, 16279200, 23256000,
];

describe("regras e estimativas da Mega-Sena", () => {
  it.each(expected.map((cents, i) => [i + 6, cents] as const))(
    "estima %i dezenas em %i centavos",
    (count, cents) => {
      expect(estimateForQuantity(count)).toBe(cents);
      expect(simpleCombinations(count)).toBe(cents / 600);
    },
  );

  it.each([5, 21, 6.5, NaN, Infinity])(
    "não admite quantidade inválida: %s",
    (count) => {
      expect(simpleCombinations(count)).toBeNull();
      expect(estimateForQuantity(count)).toBeNull();
    },
  );

  it.each([[0], [61], [2.3], ["1"], [1, 1], Array(1), null, "1,2,3,4,5,6"])(
    "rejeita dezenas inválidas: %j",
    (numbers) => {
      expect(isDraftSelection(numbers)).toBe(false);
      expect(validateNumbers(numbers)).toBeNull();
    },
  );

  it("aceita rascunho incompleto sem tratá-lo como jogo e valida a seleção máxima", () => {
    expect(isDraftSelection([1, 60])).toBe(true);
    expect(validateNumbers([1, 60])).toBeNull();
    expect(
      validateNumbers(Array.from({ length: 20 }, (_, index) => index + 1)),
    ).toHaveLength(20);
    expect(
      validateNumbers(Array.from({ length: 21 }, (_, index) => index + 1)),
    ).toBeNull();
    expect(estimateForQuantity(20)).toBe(megaSenaRules.priceInCents.maximum);
  });

  it("normaliza a ordem sem modificar a entrada", () => {
    const reversed = [60, 25, 13, 9, 2, 1];
    expect(validateNumbers(reversed)).toEqual([1, 2, 9, 13, 25, 60]);
    expect(combinationKey(reversed)).toBe(
      combinationKey([1, 2, 9, 13, 25, 60]),
    );
    expect(reversed[0]).toBe(60);
  });
});

describe("valores monetários em pt-BR", () => {
  it.each([
    ["0", 0],
    ["1200", 120000],
    ["0,01", 1],
    ["50,5", 5050],
    ["R$ 1.260,00", 126000],
    ["90.071.992.547.409,91", Number.MAX_SAFE_INTEGER],
  ])("interpreta %s como %i centavos", (input, cents) => {
    expect(parseBrazilianMoney(input)).toBe(cents);
  });
  it.each([
    "",
    "-1",
    "2,123",
    "7.00",
    "Infinity",
    "1e6",
    "90.071.992.547.409,92",
  ])("rejeita %s", (input) => {
    expect(parseBrazilianMoney(input)).toBeNull();
  });
  it("formata em BRL sem arredondar centavos", () => {
    expect(formatCents(23256000)).toBe("R$\u00a0232.560,00");
    expect(formatCents(Number.MAX_SAFE_INTEGER)).toBe(
      "R$\u00a090.071.992.547.409,91",
    );
  });
});
