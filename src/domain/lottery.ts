import { megaSenaRules } from "../config/lottery-rules";

const { range, selection, priceInCents } = megaSenaRules;

export function isLotteryNumber(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= range.min &&
    value <= range.max
  );
}

/** Also validates incomplete selections so callers can restore a draft safely. */
export function isDraftSelection(value: unknown): value is number[] {
  return (
    Array.isArray(value) &&
    value.length <= selection.max &&
    [...value].every(isLotteryNumber) &&
    new Set(value).size === value.length
  );
}

export function canonicalNumbers(numbers: readonly number[]): number[] {
  return [...numbers].sort((first, second) => first - second);
}

export function validateNumbers(numbers: unknown): number[] | null {
  return isDraftSelection(numbers) && numbers.length >= selection.min
    ? canonicalNumbers(numbers)
    : null;
}

export function combinationKey(numbers: readonly number[]): string {
  return canonicalNumbers(numbers).join(",");
}

export function simpleCombinations(quantity: number): number | null {
  if (
    !Number.isInteger(quantity) ||
    quantity < selection.min ||
    quantity > selection.max
  )
    return null;
  let count = 1;
  for (let i = 1; i <= selection.min; i++) {
    count = (count * (quantity - selection.min + i)) / i;
  }
  return count;
}

export function estimateForQuantity(quantity: number): number | null {
  const count = simpleCombinations(quantity);
  return count === null ? null : count * priceInCents.simple;
}

export const numberLabel = (value: number) => String(value).padStart(2, "0");
