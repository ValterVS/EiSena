type StorageAccess = () => Pick<Storage, "getItem" | "setItem">;

export function versionedStorage<T>({
  key,
  version,
  accepts,
  fallback,
  storage,
}: {
  key: string;
  version: number;
  accepts: (value: unknown) => value is T;
  fallback: T;
  storage: StorageAccess;
}) {
  function snapshot():
    | { ok: true; value: T; raw: string | null }
    | { ok: false; reason: "unavailable" | "corrupt" | "unknown-version" } {
    let raw: string | null;
    try {
      raw = storage().getItem(key);
    } catch {
      return { ok: false, reason: "unavailable" };
    }
    if (raw === null) return { ok: true, value: fallback, raw };
    try {
      const envelope: unknown = JSON.parse(raw);
      if (
        typeof envelope === "object" &&
        envelope !== null &&
        "version" in envelope
      ) {
        if (envelope.version !== version)
          return { ok: false, reason: "unknown-version" };
        if ("value" in envelope && accepts(envelope.value))
          return { ok: true, value: envelope.value, raw };
      }
    } catch {
      return { ok: false, reason: "corrupt" };
    }
    return { ok: false, reason: "corrupt" };
  }

  function inspect() {
    const current = snapshot();
    return current.ok ? ({ ok: true, value: current.value } as const) : current;
  }

  function writeIfCurrent(raw: string | null, value: T) {
    if (!accepts(value)) return { ok: false, reason: "invalid" } as const;
    try {
      const next = JSON.stringify({ version, value });
      const target = storage();
      if (target.getItem(key) !== raw)
        return { ok: false, reason: "changed" } as const;
      target.setItem(key, next);
      // This check detects an observed conflict. Only Web Locks serializes cooperating writers.
      return target.getItem(key) === next
        ? ({ ok: true } as const)
        : ({ ok: false, reason: "changed" } as const);
    } catch {
      return { ok: false, reason: "write" } as const;
    }
  }

  return {
    inspect,
    snapshot,
    writeIfCurrent,
    read(): T {
      const result = inspect();
      return result.ok ? result.value : fallback;
    },
    write(value: T): boolean {
      const current = snapshot();
      return current.ok && writeIfCurrent(current.raw, value).ok;
    },
  };
}
