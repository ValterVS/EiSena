import { megaSenaRules } from "../config/lottery-rules";

const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: megaSenaRules.currency,
});

export function isCents(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

export function formatCents(cents: number): string {
  const value = BigInt(cents);
  const fraction = String(value % 100n).padStart(2, "0");
  return currency
    .formatToParts(value / 100n)
    .map((part) => (part.type === "fraction" ? fraction : part.value))
    .join("");
}

export function parseBrazilianMoney(input: string): number | null {
  const clean = input.trim().replace(/^R\$\s*/, "");
  const parts = /^(\d+|\d{1,3}(?:\.\d{3})+)(?:,(\d{1,2}))?$/.exec(clean);
  if (!parts?.[1]) return null;
  const integer = parts[1].replaceAll(".", "");
  if (integer.length > 14) return null;
  const cents = Number(integer + (parts[2] ?? "").padEnd(2, "0"));
  return isCents(cents) ? cents : null;
}
