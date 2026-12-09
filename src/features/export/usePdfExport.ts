import { useRef, useState } from "react";
import { buildGameDocument } from "../../domain/export/game-document";
import { downloadFile } from "./files";

export function usePdfExport() {
  const running = useRef(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function exportGames(games: readonly unknown[]) {
    if (running.current) return;
    setMessage("");
    setError("");
    const snapshot = buildGameDocument(games, new Date());
    if (!snapshot.ok) {
      setError(
        snapshot.reason === "empty"
          ? "Escolha pelo menos uma combinação."
          : "Há registros inválidos ou regras incompatíveis. O PDF não foi gerado.",
      );
      return;
    }

    running.current = true;
    setPending(true);
    try {
      const { renderPdf } = await import("./render-pdf");
      const blob = await renderPdf(snapshot.document);
      downloadFile(blob, snapshot.document.filename);
      setMessage("Download do PDF solicitado.");
    } catch {
      setError("Não foi possível gerar o PDF. Tente novamente.");
    } finally {
      running.current = false;
      setPending(false);
    }
  }

  return { exportGames, pending, message, error };
}
