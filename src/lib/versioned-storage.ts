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
  return {
    read(): T {
      try {
        const raw = storage().getItem(key);
        if (raw === null) return fallback;
        const envelope: unknown = JSON.parse(raw);
        if (
          typeof envelope === "object" &&
          envelope !== null &&
          "version" in envelope &&
          envelope.version === version &&
          "value" in envelope &&
          accepts(envelope.value)
        ) {
          return envelope.value;
        }
      } catch {
        return fallback;
      }
      return fallback;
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
