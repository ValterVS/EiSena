import { isGame, type Game } from "../../domain/games";
import { isDraftSelection } from "../../domain/lottery";
import { versionedStorage } from "../../lib/versioned-storage";

type Draft = { numbers: number[]; previous: Game | null };

export function draftStorage(id: string | null) {
  const key = "eisena:game-draft:" + (id ?? "new");
  const draft = versionedStorage<Draft>({
    key,
    version: 1,
    fallback: { numbers: [], previous: null },
    storage: () => window.sessionStorage,
    accepts(value): value is Draft {
      if (
        typeof value !== "object" ||
        value === null ||
        !("numbers" in value) ||
        !("previous" in value)
      )
        return false;
      return (
        isDraftSelection(value.numbers) &&
        (id === null
          ? value.previous === null
          : isGame(value.previous) && value.previous.id === id)
      );
    },
  });
  return {
    read: draft.read,
    write: draft.write,
    clear() {
      if (!draft.inspect().ok) return false;
      try {
        window.sessionStorage.removeItem(key);
        return true;
      } catch {
        return false;
      }
    },
  };
}
