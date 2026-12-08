import type { CardModel } from "../../domain/export/card";
import { exportNotices } from "../../domain/export/game-document";
import { canvasPng, loadBrandMark } from "./files";

const ink = "#192a20";
const accent = "#22c55e";
const paper = "#ffffff";
const softGreen = "#e1f7e9";

async function cardFont() {
  try {
    const fonts = await Promise.all([
      document.fonts.load(
        '500 34px "DM Sans"',
        "EiSena. Combinação simbólica.",
      ),
      document.fonts.load('800 80px "DM Sans"', "0123456789"),
    ]);
    if (fonts.every((faces) => faces.length))
      return '"DM Sans", system-ui, sans-serif';
  } catch {
    // The fixed layout also accommodates the system font.
  }
  return "system-ui, sans-serif";
}

export async function renderCard(model: CardModel) {
  const canvas = document.createElement("canvas");
  canvas.width = model.width;
  canvas.height = model.height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable");
  const [mark, font] = await Promise.all([loadBrandMark(), cardFont()]);
  const green = model.theme === "green";
  const vertical = model.format === "vertical";
  const center = model.width / 2;
  const layout = vertical
    ? {
        brand: 245,
        title: 446,
        line: 104,
        numbers: 847,
        pitch: 200,
        radius: 75,
        message: 1262,
        footer: 1498,
      }
    : {
        brand: 132,
        title: 284,
        line: 91,
        numbers: 565,
        pitch: 129,
        radius: 54,
        message: 738,
        footer: 855,
      };

  context.fillStyle = green ? accent : paper;
  context.fillRect(0, 0, model.width, model.height);
  context.strokeStyle = green ? ink : accent;
  context.lineWidth = 5;
  context.beginPath();
  context.roundRect(
    32,
    vertical ? 92 : 32,
    model.width - 64,
    model.height - (vertical ? 184 : 64),
    46,
  );
  context.stroke();
  context.textBaseline = "middle";

  context.font = `800 52px ${font}`;
  const brandLeft =
    (model.width - context.measureText("EiSena").width - 68) / 2;
  if (green) context.filter = "brightness(0) saturate(100%)";
  context.drawImage(mark, brandLeft, layout.brand - 30, 54, 54);
  context.filter = "none";
  context.fillStyle = ink;
  context.fillText("EiSena", brandLeft + 68, layout.brand);

  context.textAlign = "center";
  context.font = `800 ${vertical ? 96 : 80}px ${font}`;
  const [first, last] = model.title.split(" ");
  context.fillText(first!, center, layout.title, 850);
  context.fillText(last!, center, layout.title + layout.line, 850);

  const columns = vertical ? 3 : 6;
  for (const [index, label] of model.labels.entries()) {
    const x = center + ((index % columns) - (columns - 1) / 2) * layout.pitch;
    const y = layout.numbers + Math.floor(index / columns) * layout.pitch;
    context.fillStyle = green ? paper : softGreen;
    context.beginPath();
    context.arc(x, y, layout.radius, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = ink;
    context.font = `800 ${vertical ? 64 : 48}px ${font}`;
    context.fillText(label, x, y + 2);
  }

  context.font = `500 40px ${font}`;
  context.fillText(model.message, center, layout.message, 900);
  context.strokeStyle = green ? ink : "#70897a";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(100, layout.footer - 40);
  context.lineTo(model.width - 100, layout.footer - 40);
  context.stroke();

  context.font = `800 34px ${font}`;
  context.fillText(
    "Não constitui aposta registrada.",
    center,
    layout.footer,
    900,
  );
  context.font = `500 31px ${font}`;
  exportNotices.forEach((notice, index) => {
    context.fillText(notice, center, layout.footer + (index + 1) * 44, 900);
  });
  return canvasPng(canvas);
}
