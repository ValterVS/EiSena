import { numberLabel, validateNumbers } from "../lottery";
import { quizQuestionCount } from "../quiz/contract";

export const cardFormats = {
  square: {
    label: "Quadrado",
    width: 1080,
    height: 1080,
    filename: "eisena-cartao-quadrado.png",
  },
  vertical: {
    label: "Vertical",
    width: 1080,
    height: 1920,
    filename: "eisena-cartao-vertical.png",
  },
} as const;

export type CardFormat = keyof typeof cardFormats;
export type CardTheme = "light" | "green";

export const cardTheme = (appearance: string | undefined): CardTheme =>
  appearance === "green" ? "green" : "light";

export function cardModel(
  numbers: readonly number[],
  format: CardFormat,
  theme: CardTheme,
) {
  const canonical = validateNumbers(numbers);
  const dimensions = cardFormats[format];
  if (
    !canonical ||
    canonical.length !== quizQuestionCount ||
    !Object.hasOwn(cardFormats, format)
  ) {
    throw new Error("Invalid result for card");
  }
  const labels = canonical.map(numberLabel);

  return {
    format,
    theme: cardTheme(theme),
    labels,
    ...dimensions,
    title: "Combinação simbólica",
    message: "Uma escolha recreativa do quiz EiSena.",
    summary: `EiSena · Combinação simbólica: ${labels.join(" · ")}. Registro pessoal. Não constitui aposta registrada.`,
  };
}

export type CardModel = ReturnType<typeof cardModel>;

type NativeShare = Pick<Navigator, "share" | "canShare">;

export function shareData(
  api: Partial<NativeShare>,
  file: File | undefined,
  text: string,
): ShareData | null {
  if (typeof api.share !== "function") return null;
  if (file && typeof api.canShare === "function") {
    const data = { files: [file] };
    try {
      if (api.canShare(data)) return data;
    } catch {
      // Some integrations reject file payloads but can still share text.
    }
  }
  try {
    const data = { text };
    return typeof api.canShare !== "function" || api.canShare(data)
      ? data
      : null;
  } catch {
    return null;
  }
}
