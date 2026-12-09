import { useEffect, useMemo, useRef, useState } from "react";
import {
  cardFormats,
  cardModel,
  cardTheme,
  shareData,
  type CardFormat,
  type CardModel,
  type CardTheme,
} from "../../domain/export/card";
import { downloadFile } from "./files";

type Preview = {
  model: CardModel;
  url: string;
  file: File;
};

export default function CardTools({
  numbers,
  onClose,
}: {
  numbers: readonly number[];
  onClose: () => void;
}) {
  const [theme, setTheme] = useState<CardTheme>(() =>
    cardTheme(document.documentElement.dataset.appearance),
  );
  const [format, setFormat] = useState<CardFormat>("square");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [failed, setFailed] = useState<CardModel | null>(null);
  const [retry, setRetry] = useState(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [manual, setManual] = useState(false);
  const sharing = useRef(false);
  const title = useRef<HTMLHeadingElement>(null);
  const textArea = useRef<HTMLTextAreaElement>(null);
  const model = useMemo(
    () => cardModel(numbers, format, theme),
    [numbers, format, theme],
  );
  const active = preview?.model === model ? preview : null;
  const renderFailed = failed === model;
  const data = window.isSecureContext
    ? shareData(navigator, active?.file, model.summary)
    : null;

  useEffect(() => {
    title.current?.focus();
  }, []);
  useEffect(() => {
    let disposed = false;
    let url: string | undefined;
    async function generate() {
      try {
        const { renderCard } = await import("./render-card");
        const blob = await renderCard(model);
        if (disposed) return;
        const file = new File([blob], model.filename, { type: "image/png" });
        url = URL.createObjectURL(file);
        setPreview({ model, url, file });
      } catch {
        if (!disposed) setFailed(model);
      }
    }
    void generate();
    return () => {
      disposed = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [model, retry]);

  useEffect(() => {
    if (manual) {
      textArea.current?.focus();
      textArea.current?.select();
    }
  }, [manual]);

  function clearFeedback() {
    setError("");
    setMessage("");
  }

  function changeOptions() {
    setPreview(null);
    setFailed(null);
    clearFeedback();
  }

  function download() {
    if (!active) return;
    clearFeedback();
    try {
      downloadFile(active.file, model.filename);
      setMessage("Download do cartão solicitado.");
    } catch {
      setError("Não foi possível baixar o cartão. Tente novamente.");
    }
  }

  async function share() {
    if (!data || sharing.current) return;
    sharing.current = true;
    setBusy(true);
    clearFeedback();
    try {
      // The fully prepared File is used synchronously in the click handler.
      await navigator.share(data);
      setMessage("A opção de compartilhamento do navegador foi concluída.");
    } catch (reason) {
      if (reason instanceof DOMException && reason.name === "AbortError") {
        setMessage("Compartilhamento cancelado.");
      } else {
        setError(
          "Não foi possível compartilhar. Você pode baixar o PNG ou copiar o resumo.",
        );
      }
    } finally {
      sharing.current = false;
      setBusy(false);
    }
  }

  async function copy() {
    if (sharing.current) return;
    sharing.current = true;
    setBusy(true);
    clearFeedback();
    try {
      if (!navigator.clipboard?.writeText)
        throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(model.summary);
      setMessage("Resumo copiado.");
    } catch {
      setMessage(
        "A cópia automática está indisponível. Selecione e copie o texto.",
      );
      if (manual) {
        textArea.current?.focus();
        textArea.current?.select();
      } else {
        setManual(true);
      }
    } finally {
      sharing.current = false;
      setBusy(false);
    }
  }

  return (
    <section className="game-stack card-tools" aria-labelledby="card-title">
      <h3 id="card-title" tabIndex={-1} ref={title}>
        Cartão digital
      </h3>
      <p>
        {model.title} · {model.labels.join(" · ")}
      </p>
      <div className="card-options">
        <div className="game-field">
          <label htmlFor="card-format">Formato</label>
          <select
            id="card-format"
            value={format}
            aria-describedby="card-dimensions"
            disabled={busy}
            onChange={(event) => {
              const next = event.target.value as CardFormat;
              if (next === format) return;
              changeOptions();
              setFormat(next);
            }}
          >
            {Object.entries(cardFormats).map(([value, option]) => (
              <option key={value} value={value}>
                {option.label}
              </option>
            ))}
          </select>
          <small id="card-dimensions">
            {model.label} · {model.width} × {model.height} px
          </small>
        </div>
        <div className="game-field">
          <label htmlFor="card-theme">Aparência do cartão</label>
          <select
            id="card-theme"
            value={theme}
            disabled={busy}
            onChange={(event) => {
              const next = cardTheme(event.target.value);
              if (next === theme) return;
              changeOptions();
              setTheme(next);
            }}
          >
            <option value="light">Clara</option>
            <option value="green">Verde</option>
          </select>
        </div>
      </div>
      {active ? (
        <img
          className="card-preview"
          src={active.url}
          alt={model.summary}
          width={model.width}
          height={model.height}
        />
      ) : renderFailed ? (
        <>
          <p className="inline-notice game-error" role="alert">
            Não foi possível gerar a imagem do cartão.
          </p>
          <button
            className="game-button game-secondary"
            type="button"
            disabled={busy}
            onClick={() => {
              changeOptions();
              setRetry((count) => count + 1);
            }}
          >
            Tentar novamente
          </button>
        </>
      ) : (
        <p role="status">Preparando a prévia do cartão…</p>
      )}
      <div className="game-actions">
        <button
          className="game-button"
          type="button"
          disabled={!active || busy}
          onClick={download}
        >
          Baixar PNG
        </button>
        {data && (
          <button
            className="game-button game-secondary"
            type="button"
            aria-disabled={busy || undefined}
            onClick={() => void share()}
          >
            {data.files ? "Compartilhar cartão" : "Compartilhar resumo"}
          </button>
        )}
        <button
          className="game-button game-secondary"
          type="button"
          aria-disabled={busy || undefined}
          onClick={() => void copy()}
        >
          Copiar resumo
        </button>
      </div>
      {!data && (
        <p className="muted">
          Compartilhamento nativo indisponível neste navegador.
        </p>
      )}
      {error && (
        <p className="inline-notice game-error" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="inline-notice" role="status">
          {message}
        </p>
      )}
      {manual && (
        <div className="game-field">
          <label htmlFor="card-summary">Resumo para copiar</label>
          <textarea
            id="card-summary"
            rows={4}
            ref={textArea}
            value={model.summary}
            readOnly
          />
        </div>
      )}
      <button
        className="quiz-text-action"
        type="button"
        onClick={onClose}
        disabled={busy}
      >
        Fechar cartão
      </button>
    </section>
  );
}
