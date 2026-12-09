import {
  emptyGameBook,
  isGameBook,
  type BookChange,
  type GameBook,
} from "../../domain/games";
import { versionedStorage } from "../../lib/versioned-storage";

export const gamesKey = "eisena:games";
const gamesVersion = 1;

export function gameRepository(
  storage: () => Pick<Storage, "getItem" | "setItem">,
) {
  const data = versionedStorage({
    key: gamesKey,
    version: gamesVersion,
    accepts: isGameBook,
    fallback: emptyGameBook,
    storage,
  });

  return {
    read: data.inspect,
    update(change: (book: GameBook) => BookChange) {
      const current = data.snapshot();
      if (!current.ok) return current;
      const next = change(current.value);
      if (!next.ok) return next;
      const committed = data.writeIfCurrent(current.raw, next.book);
      return committed.ok ? next : committed;
    },
  };
}
