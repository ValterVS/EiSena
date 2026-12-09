import { PDFDocument, PageSizes, StandardFonts, rgb } from "pdf-lib";
import {
  exportNotices,
  type GameDocument,
} from "../../domain/export/game-document";
import { canvasPng, loadBrandMark } from "./files";

const margin = 42;
const rowTop = 192;
const rowHeight = 48;
const rowsPerPage = 11;
const ink = rgb(0.098, 0.165, 0.125);
const muted = rgb(0.275, 0.353, 0.302);
const line = rgb(0.831, 0.878, 0.847);
const accent = rgb(0.133, 0.773, 0.369);

async function logoBytes() {
  const image = await loadBrandMark();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 144;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Logo unavailable");
  context.drawImage(image, 0, 0, 144, 144);
  return (await canvasPng(canvas)).arrayBuffer();
}

export async function renderPdf(model: GameDocument): Promise<Blob> {
  const pdf = await PDFDocument.create({ updateMetadata: false });
  pdf.setTitle("EiSena — Resumo de combinações");
  pdf.setCreator("EiSena");
  pdf.setLanguage("pt-BR");
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const mark = await pdf.embedPng(await logoBytes());
  const [width, height] = PageSizes.A4;
  const pages = Math.ceil(model.rows.length / rowsPerPage);

  for (let index = 0; index < pages; index++) {
    if (index > 0 && index % 8 === 0) {
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
    const page = pdf.addPage(PageSizes.A4);
    function text(
      value: string,
      x: number,
      top: number,
      size = 11,
      strong = false,
    ) {
      page.drawText(value, {
        x,
        y: height - top - size,
        size,
        font: strong ? bold : regular,
        color: strong ? ink : muted,
      });
    }
    function right(value: string, top: number, strong = false) {
      const size = 11;
      const font = strong ? bold : regular;
      text(
        value,
        width - margin - font.widthOfTextAtSize(value, size),
        top,
        size,
        strong,
      );
    }
    function divider(top: number) {
      page.drawLine({
        start: { x: margin, y: height - top },
        end: { x: width - margin, y: height - top },
        thickness: 0.6,
        color: line,
      });
    }

    page.drawImage(mark, { x: margin, y: height - 65, width: 25, height: 25 });
    text("EiSena", margin + 33, 44, 16, true);
    page.drawRectangle({
      x: margin,
      y: height - 75,
      width: 34,
      height: 3,
      color: accent,
    });
    text("Resumo de combinações", margin, 87, 24, true);
    text(`Registro pessoal · Gerado em ${model.date} (Brasília)`, margin, 119);
    text(
      `${model.rows.length} ${model.rows.length === 1 ? "combinação" : "combinações"}`,
      margin,
      142,
      11,
      true,
    );
    right(`Total estimado: ${model.total}`, 142, true);
    text(
      `Mega-Sena · Regras ${model.ruleVersion} · Combinação simples: ${model.referencePrice}`,
      margin,
      160,
      10,
    );

    text("Nº", margin, 179, 10, true);
    text("Dezenas e origem", margin + 43, 179, 10, true);
    right("Custo estimado", 178, true);
    divider(rowTop);
    const start = index * rowsPerPage;
    for (const [offset, row] of model.rows
      .slice(start, start + rowsPerPage)
      .entries()) {
      const top = rowTop + offset * rowHeight;
      text(String(row.number), margin, top + 7, 11, true);
      text(row.labels.slice(0, 10).join(" · "), margin + 43, top + 7, 12, true);
      if (row.labels.length > 10) {
        text(row.labels.slice(10).join(" · "), margin + 43, top + 23, 12, true);
      }
      right(row.estimatedCost, top + 7, true);
      right(`${row.labels.length} dezenas · ${row.origin}`, top + 24);
      divider(top + rowHeight);
    }

    divider(738);
    text(
      "Este documento não constitui comprovante oficial de aposta.",
      margin,
      747,
      10,
      true,
    );
    exportNotices.forEach((notice, offset) =>
      text(notice, margin, 761 + 13 * offset, 9),
    );
    right(`Página ${index + 1} de ${pages}`, 795);
  }

  const bytes = await pdf.save();
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}
