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
  function inspect():
    | { ok: true; value: T }
    | { ok: false; reason: "unavailable" | "corrupt" | "unknown-version" } {
    let raw: string | null;
    try {
      raw = storage().getItem(key);
    } catch {
      return { ok: false, reason: "unavailable" };
    }
    if (raw === null) return { ok: true, value: fallback };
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
          return { ok: true, value: envelope.value };
      }
    } catch {
      return { ok: false, reason: "corrupt" };
    }
    return { ok: false, reason: "corrupt" };
  }

  return {
    inspect,
    read(): T {
      const result = inspect();
      return result.ok ? result.value : fallback;
    },
    write(value: T): boolean {
      if (!accepts(value)) return false;
      try {
        storage().setItem(key, JSON.stringify({ version, value }));
        return true;
      } catch {
        return false;
      }
    },
  };
}
