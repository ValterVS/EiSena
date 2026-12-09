import { isLocalGroup, type LocalGroup } from "../../domain/groups";
import { versionedStorage } from "../../lib/versioned-storage";

export const groupKey = "eisena:local-group";

export function groupRepository(
  storage: () => Pick<Storage, "getItem" | "setItem">,
) {
  const data = versionedStorage<LocalGroup | null>({
    key: groupKey,
    version: 1,
    accepts: (value): value is LocalGroup | null =>
      value === null || isLocalGroup(value),
    fallback: null,
    storage,
  });

  return {
    read: data.inspect,
    replace(expected: LocalGroup | null, next: LocalGroup | null) {
      const current = data.snapshot();
      if (!current.ok) return current;
      if (JSON.stringify(current.value) !== JSON.stringify(expected)) {
        return { ok: false, reason: "changed" } as const;
      }
      if (next && !isLocalGroup(next))
        return { ok: false, reason: "invalid" } as const;
      const record = next && {
        id: next.id,
        name: next.name,
        participants: next.participants,
        entries: next.entries.map(({ gameId, numbers, ruleVersion }) => ({
          gameId,
          numbers: [...numbers],
          ruleVersion,
        })),
      };
      const committed = data.writeIfCurrent(current.raw, record);
      return committed.ok ? ({ ok: true, value: record } as const) : committed;
    },
  };
}
