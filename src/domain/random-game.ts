import { megaSenaRules } from "../config/lottery-rules";
import { canonicalNumbers } from "./lottery";
import { unbiasedIndex } from "./quiz/contract";

export function randomGame(nextWord: () => number): number[] {
  const { range, selection } = megaSenaRules;
  const available = Array.from(
    { length: range.max - range.min + 1 },
    (_, index) => index + range.min,
  );
  const picked: number[] = [];
  for (
    let attempts = 0;
    attempts < 128 && picked.length < selection.min;
    attempts++
  ) {
    const index = unbiasedIndex(nextWord(), available.length);
    if (index === null) continue;
    picked.push(available[index]!);
    available[index] = available[available.length - 1]!;
    available.pop();
  }
  if (picked.length !== selection.min)
    throw new Error("Random source unavailable");
  return canonicalNumbers(picked);
}
