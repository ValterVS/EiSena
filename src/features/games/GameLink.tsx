import type { ReactNode } from "react";
import { useGameBook } from "./game-store";

export default function GameLink({
  current,
  children,
}: {
  current: boolean;
  children: ReactNode;
}) {
  const snapshot = useGameBook();
  const count = snapshot.ok ? snapshot.value.games.length : null;
  return (
    <a
      className="games-link"
      href="/meus-jogos/"
      aria-current={current ? "page" : undefined}
    >
      {children}
      Meus jogos
      {count !== null && (
        <>
          {" "}
          <span className="game-count">{count}</span>
          <span className="visually-hidden">
            {" "}
            {count === 1 ? "jogo local" : "jogos locais"}
          </span>
        </>
      )}
    </a>
  );
}
