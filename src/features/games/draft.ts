import { isGame, type Game } from "../../domain/games";
import { isDraftSelection } from "../../domain/lottery";
import { versionedStorage } from "../../lib/versioned-storage";

type Draft = { numbers: number[]; previous: Game | null };

export function draftStorage(id: string | null) {
  const key = "eisena:game-draft:" + (id ?? "new");
  return {
    ...versionedStorage<Draft>({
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
    }),
    clear() {
      try {
        window.sessionStorage.removeItem(key);
      } catch {
        // The draft is still cleared in the editor itself.
      }
    },
  };
}
