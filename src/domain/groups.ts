import { megaSenaRules } from "../config/lottery-rules";
import { isGameId, type Game } from "./games";
import { estimateForQuantity, validateNumbers } from "./lottery";
import { isCents } from "./money";

export type GroupEntry = {
  readonly gameId: string;
  readonly numbers: readonly number[];
  readonly ruleVersion: Game["ruleVersion"];
};

export type LocalGroup = {
  readonly id: string;
  readonly name: string;
  readonly participants: number;
  readonly entries: readonly GroupEntry[];
};

export const groupNameLimit = 60;

export function validGroupName(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.isWellFormed() &&
    !/[\p{Cc}\p{Zl}\p{Zp}\p{Bidi_Control}]/u.test(value) &&
    [...value].length <= groupNameLimit
  );
}

function validParticipants(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 1;
}

export function parseParticipants(input: string) {
  const clean = input.trim();
  return /^\d{1,16}$/.test(clean) && validParticipants(Number(clean))
    ? Number(clean)
    : null;
}

function validEntry(entry: unknown): entry is GroupEntry {
  if (
    !entry ||
    typeof entry !== "object" ||
    !("gameId" in entry) ||
    !("ruleVersion" in entry) ||
    !("numbers" in entry)
  )
    return false;
  const { gameId, ruleVersion, numbers } = entry;
  if (
    !isGameId(gameId) ||
    ruleVersion !== megaSenaRules.ruleVersion ||
    !Array.isArray(numbers)
  ) {
    return false;
  }
  const canonical = validateNumbers(numbers);
  return (
    canonical !== null &&
    canonical.every((number, index) => numbers[index] === number)
  );
}

export function isLocalGroup(value: unknown): value is LocalGroup {
  if (
    !value ||
    typeof value !== "object" ||
    !("id" in value) ||
    !("name" in value) ||
    !("participants" in value) ||
    !("entries" in value)
  )
    return false;
  const { id, name, participants, entries } = value;
  return (
    isGameId(id) &&
    validGroupName(name) &&
    validParticipants(participants) &&
    Array.isArray(entries) &&
    entries.length > 0 &&
    [...entries].every(validEntry) &&
    new Set(entries.map(({ gameId }) => gameId)).size === entries.length &&
    isCents(groupTotal(entries))
  );
}

export function snapshotGame(game: Game): GroupEntry {
  return {
    gameId: game.id,
    numbers: [...game.numbers],
    ruleVersion: game.ruleVersion,
  };
}

export function groupTotal(entries: readonly GroupEntry[]): number {
  return entries.reduce(
    (total, { numbers }) => total + estimateForQuantity(numbers.length)!,
    0,
  );
}

export function groupEntryStatus(entry: GroupEntry, game: Game | undefined) {
  if (!game) return "removed";
  return entry.ruleVersion === game.ruleVersion &&
    entry.numbers.join(",") === game.numbers.join(",")
    ? "current"
    : "changed";
}

export function splitExpense(cents: number, participants: number) {
  if (!isCents(cents) || !validParticipants(participants)) return null;
  const count = BigInt(participants);
  const total = BigInt(cents);
  const base = Number(total / count);
  const residual = Number(total % count);
  return { base, residual, baseCount: participants - residual };
}
