import { addAuditStyles } from "./audit-styles";
import { mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { PDFDocument } from "pdf-lib";
import { megaSenaRules } from "../../src/config/lottery-rules";
import { quizAlgorithm } from "../../src/domain/quiz/contract";
import { gamesKey } from "../../src/features/games/repository";
import { themeKey } from "../../src/features/theme/preference";

const synthetic = "RESPOSTA-privada-artificial";
const date = "2026-12-08T15:00:00.000Z";
const widths = [320, 360, 390, 430, 768, 1024, 1440, 1920, 2560, 3440];

function fixture(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    id: (i + 1).toString(16).padStart(32, "0"),
    numbers:
      i === 2
        ? Array.from({ length: 20 }, (_, n) => n + 1)
        : [1, 2, 3, 4, 5, 6 + i],
    createdAt: date,
    ruleVersion: megaSenaRules.ruleVersion,
    ...(i === 1
      ? {
          origin: "quiz",
          quizAlgorithmVersion: quizAlgorithm,
          answers: [synthetic],
          digest: "DIGEST-test-only",
          sessionId: "SESSION-test-only",
        }
      : { origin: "manual" }),
  }));
}

async function setupGames(
  page: Page,
  count: number,
  appearance: "light" | "green" = "light",
) {
  await page.clock.setFixedTime(new Date(date));
  const record = JSON.stringify({
    version: 1,
    value: { games: fixture(count), spendingLimit: 37_641 },
  });
  await page.addInitScript(
    ({ gamesKey, themeKey, record, appearance }) => {
      localStorage.setItem(gamesKey, record);
      localStorage.setItem(
        themeKey,
        JSON.stringify({ version: 1, value: appearance }),
      );
    },
    { gamesKey, themeKey, record, appearance },
  );
  await page.goto("/meus-jogos/");
  await expect(
    page.getByRole("heading", { name: "Exportar em PDF" }),
  ).toBeVisible();
  return record;
}

const root = process.env.EISENA_EXPORT_EVIDENCE_DIR;

async function capture(page: Page, file: string) {
  if (!root) return;
  await mkdir(root, { recursive: true });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: join(root, file + ".png"),
    fullPage: true,
    animations: "disabled",
  });
}

async function download(
  page: Page,
  button: string | RegExp,
  filename: string,
  evidence?: string,
) {
  const pending = page.waitForEvent("download");
  await page
    .getByRole("button", { name: button, exact: typeof button === "string" })
    .click();
  const file = await pending;
  expect(file.suggestedFilename()).toBe(filename);
  expect(await file.failure()).toBeNull();
  expect(await file.path()).not.toBeNull();
  if (root && evidence) {
    await mkdir(root, { recursive: true });
    await file.saveAs(join(root, evidence));
  }
  return readFile((await file.path())!);
}

async function verifyPdf(bytes: Buffer, pageCount: number) {
  expect(bytes.subarray(0, 5).toString()).toBe("%PDF-");
  const pdf = await PDFDocument.load(bytes, { updateMetadata: false });
  expect(pdf.getTitle()).toBe("EiSena — Resumo de combinações");
  expect(pdf.getCreator()).toBe("EiSena");
  expect(pdf.getAuthor()).toBeUndefined();
  expect(pdf.getSubject()).toBeUndefined();
  expect(pdf.getKeywords()).toBeUndefined();
  expect(pdf.getPageCount()).toBe(pageCount);
  for (const page of pdf.getPages()) {
    expect(page.getWidth()).toBeCloseTo(595.28);
    expect(page.getHeight()).toBeCloseTo(841.89);
  }
  expect(bytes.includes(synthetic)).toBe(false);
}

function verifyPng(bytes: Buffer, height: number) {
  expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  expect(bytes.readUInt32BE(16)).toBe(1080);
  expect(bytes.readUInt32BE(20)).toBe(height);
  const chunks: string[] = [];
  for (
    let offset = 8;
    offset + 8 <= bytes.length;
    offset += bytes.readUInt32BE(offset) + 12
  ) {
    chunks.push(bytes.toString("ascii", offset + 4, offset + 8));
  }
  expect(chunks.at(-1)).toBe("IEND");
  expect(chunks).not.toContain("tEXt");
  expect(chunks).not.toContain("iTXt");
  expect(chunks).not.toContain("zTXt");
  expect(chunks).not.toContain("eXIf");
}

async function quizResult(page: Page, theme: "light" | "green" = "light") {
  await page.addInitScript(
    ({ appearance, key }) => {
      localStorage.setItem(
        key,
        JSON.stringify({ version: 1, value: appearance }),
      );
      const random = crypto.getRandomValues.bind(crypto);
      crypto.getRandomValues = <T extends ArrayBufferView<ArrayBuffer>>(
        array: T,
      ): T => {
        if (array instanceof Uint32Array && array.length === 1) array[0] = 0;
        else random(array);
        return array;
      };
    },
    { appearance: theme, key: themeKey },
  );
  await page.goto("/quiz/");
  for (let index = 0; index < 6; index++) {
    await expect(
      page.getByRole("progressbar", { name: `Pergunta ${index + 1} de 6` }),
    ).toBeVisible();
    if (index === 0) {
      await page.getByRole("radio", { name: "Outra resposta" }).check();
      await page.getByRole("textbox", { name: "Sua resposta" }).fill(synthetic);
    } else {
      await page.getByRole("radio").first().check();
    }
    await page
      .getByRole("button", {
        name: index === 5 ? "Ver resultado" : "Continuar",
      })
      .click();
  }
  await expect(
    page.getByRole("heading", { name: "Sua combinação personalizada" }),
  ).toBeVisible();
}

const pdfName = "eisena-combinacoes-2026-12-08.pdf";

test("exporta registros individuais e uma seleção com o mesmo total e ordem", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (request) =>
    requests.push(`${request.method()} ${request.url()}`),
  );
  await page.setViewportSize({ width: 1440, height: 950 });
  const original = await setupGames(page, 3);
  expect(requests.some((request) => request.includes("render-pdf"))).toBe(
    false,
  );
  await capture(page, "01-pdf-resumo-claro");
  await verifyPdf(
    await download(
      page,
      "Baixar PDF da combinação 1",
      pdfName,
      "registro-manual.pdf",
    ),
    1,
  );
  await verifyPdf(
    await download(
      page,
      "Baixar PDF da combinação 2",
      pdfName,
      "registro-quiz.pdf",
    ),
    1,
  );
  await verifyPdf(
    await download(
      page,
      "Baixar PDF da combinação 3",
      pdfName,
      "vinte-dezenas.pdf",
    ),
    1,
  );
  await page
    .getByRole("checkbox", { name: "Selecionar combinação 2 para PDF" })
    .check();
  await page
    .getByRole("checkbox", { name: "Selecionar combinação 3 para PDF" })
    .check();
  await expect(
    page.getByText(/2 selecionadas · R\$\s*232\.566,00 estimados/),
  ).toBeVisible();
  await capture(page, "02-pdf-selecao-claro");
  await verifyPdf(
    await download(
      page,
      "Baixar seleção",
      pdfName,
      "selecao-dois-registros.pdf",
    ),
    1,
  );
  await expect(
    page.getByRole("status").filter({ hasText: "Download do PDF solicitado." }),
  ).toBeVisible();
  expect(
    await page.evaluate((key) => localStorage.getItem(key), gamesKey),
  ).toBe(original);
  expect(
    requests.every(
      (request) =>
        request.startsWith("GET http://127.0.0.1:4322/") &&
        !request.includes(synthetic),
    ),
  ).toBe(true);
});

for (const count of [10, 50]) {
  test(`exporta todas as ${count} combinações em páginas A4`, async ({
    page,
  }) => {
    await setupGames(page, count, "green");
    const bytes = await download(
      page,
      `Baixar PDF de todas (${count})`,
      pdfName,
      `lote-${count}-registros.pdf`,
    );
    await verifyPdf(bytes, count === 10 ? 1 : 5);
  });
}

test("PDF fica indisponível com lista vazia", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await setupGames(page, 0);
  await expect(
    page.getByText("Adicione uma combinação para exportar."),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: /Baixar PDF/ })).toHaveCount(0);
  await capture(page, "03-pdf-lista-vazia");
});

test("falha na criação do PDF preserva os registros e permite tentar de novo", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const original = await setupGames(page, 1, "green");
  await page.evaluate(() => {
    const create = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function (callback, type, quality) {
      if (!document.documentElement.dataset.failPdf) {
        document.documentElement.dataset.failPdf = "done";
        callback(null);
        return;
      }
      create.call(this, callback, type, quality);
    };
  });
  await page.getByRole("button", { name: "Baixar PDF de todas (1)" }).click();
  await expect(page.getByRole("alert")).toHaveText(
    "Não foi possível gerar o PDF. Tente novamente.",
  );
  await capture(page, "04-pdf-falha-verde-mobile");
  expect(
    await page.evaluate((key) => localStorage.getItem(key), gamesKey),
  ).toBe(original);
  await verifyPdf(await download(page, "Baixar PDF de todas (1)", pdfName), 1);
});

test("gera e baixa os quatro PNGs preservando a combinação e o tema global", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const urls: string[] = [];
  page.on("request", (request) => {
    if (!request.url().startsWith("blob:")) urls.push(request.url());
  });
  await quizResult(page, "green");
  expect(urls.some((url) => url.includes("render-card"))).toBe(false);
  const original = await page
    .getByRole("list", { name: "Dezenas da combinação" })
    .getByRole("listitem")
    .allTextContents();
  await page.getByRole("button", { name: "Criar cartão" }).click();
  await expect(
    page.getByRole("heading", { name: "Cartão digital" }),
  ).toBeFocused();
  const appearance = page.getByLabel("Aparência do cartão");
  await expect(appearance).toHaveValue("green");
  const preview = page.getByRole("img", {
    name: /EiSena · Combinação simbólica:/,
  });
  for (const theme of ["green", "light"] as const) {
    await appearance.selectOption(theme);
    for (const format of ["square", "vertical"] as const) {
      await page.getByLabel("Formato", { exact: true }).selectOption(format);
      const png = await download(
        page,
        "Baixar PNG",
        `eisena-cartao-${format === "square" ? "quadrado" : "vertical"}.png`,
        `cartao-${format}-${theme}.png`,
      );
      const height = format === "square" ? 1080 : 1920;
      verifyPng(png, height);
      await expect(preview).toHaveAttribute("height", String(height));
      await expect(preview).toHaveAttribute(
        "alt",
        new RegExp(original.join(" · ")),
      );
      expect(png.includes(synthetic)).toBe(false);
      expect(
        urls.every(
          (url) =>
            url.startsWith("http://127.0.0.1:4322/") &&
            !url.includes(synthetic),
        ),
      ).toBe(true);
      await capture(page, `05-previa-${format}-${theme}`);
    }
  }
  await expect(page.locator("html")).toHaveAttribute(
    "data-appearance",
    "green",
  );
  await page.getByRole("button", { name: "Fechar cartão" }).click();
  await expect(
    page.getByRole("button", { name: "Criar cartão" }),
  ).toBeFocused();
  await expect(preview).toHaveCount(0);
});

test("usa a simulação Web Share para arquivos e trata cancelamento e falha", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "canShare", {
      value: ({ files }: ShareData) => files?.[0]?.type === "image/png",
    });
    let calls = 0;
    Object.defineProperty(navigator, "share", {
      value: async ({ files }: ShareData) => {
        document.documentElement.dataset.sentFile = files?.[0]?.name;
        if (++calls === 2)
          throw new DOMException("Synthetic cancel", "AbortError");
        if (calls === 3)
          throw new DOMException("Synthetic failure", "NotAllowedError");
      },
    });
  });
  await quizResult(page);
  await page.getByRole("button", { name: "Criar cartão" }).click();
  const action = page.getByRole("button", { name: "Compartilhar cartão" });
  await action.click();
  await expect(page.getByRole("status")).toHaveText(
    /opção de compartilhamento.*concluída/,
  );
  await expect(page.locator("html")).toHaveAttribute(
    "data-sent-file",
    "eisena-cartao-quadrado.png",
  );
  await action.click();
  await expect(page.getByRole("status")).toHaveText(
    "Compartilhamento cancelado.",
  );
  await capture(page, "06-cartao-cancelamento");
  await action.click();
  await expect(page.getByRole("alert")).toHaveText(
    /Não foi possível compartilhar/,
  );
  await expect(page.getByRole("button", { name: "Baixar PNG" })).toBeEnabled();
  await capture(page, "07-cartao-falha-compartilhamento");
});

test("compartilha texto quando o navegador simulado recusa arquivos e copia via clipboard", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "canShare", {
      value: ({ text }: ShareData) => Boolean(text),
    });
    Object.defineProperty(navigator, "share", {
      value: async ({ text }: ShareData) => {
        document.documentElement.dataset.sentText = text;
      },
    });
  });
  await quizResult(page);
  await page.getByRole("button", { name: "Criar cartão" }).click();
  await page.getByRole("button", { name: "Compartilhar resumo" }).click();
  await expect(page.locator("html")).toHaveAttribute(
    "data-sent-text",
    /^EiSena.*Não constitui aposta registrada\.$/,
  );
  await page.getByRole("button", { name: "Copiar resumo" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Resumo copiado." }),
  ).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toMatch(/^EiSena.*Não constitui aposta registrada\.$/);
  expect(copied).not.toContain(synthetic);
});

test("sem Web Share e clipboard, oferece texto copiável com foco e permite regenerar o PNG", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", { value: undefined });
    Object.defineProperty(navigator, "clipboard", { value: undefined });
    const create = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function (callback, type, quality) {
      if (!document.documentElement.dataset.failedPng) {
        document.documentElement.dataset.failedPng = "yes";
        callback(null);
        return;
      }
      create.call(this, callback, type, quality);
    };
  });
  await page.route("**/fonts/dmsans.woff2", (route) => route.abort());
  await page.setViewportSize({ width: 390, height: 844 });
  await quizResult(page);
  await page.getByRole("button", { name: "Criar cartão" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("alert")).toHaveText(
    "Não foi possível gerar a imagem do cartão.",
  );
  await expect(page.getByRole("button", { name: "Baixar PNG" })).toBeDisabled();
  await expect(
    page.getByText(/Compartilhamento nativo indisponível/),
  ).toBeVisible();
  await page.getByRole("button", { name: "Copiar resumo" }).click();
  const fallback = page.getByRole("textbox", { name: "Resumo para copiar" });
  await expect(fallback).toBeFocused();
  await expect(fallback).toHaveValue(
    /^EiSena.*Não constitui aposta registrada\.$/,
  );
  expect(
    await fallback.evaluate(
      (node) =>
        node instanceof HTMLTextAreaElement &&
        node.selectionEnd === node.value.length,
    ),
  ).toBe(true);
  await capture(page, "08-cartao-texto-alternativo-mobile");
  await page.getByRole("button", { name: "Tentar novamente" }).click();
  verifyPng(
    await download(page, "Baixar PNG", "eisena-cartao-quadrado.png"),
    1080,
  );
});

for (const theme of ["light", "green"] as const) {
  test(`reflow, foco e axe de PDF e cartões no tema ${theme}`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await setupGames(page, 3, theme);
    await page
      .getByRole("checkbox", { name: "Selecionar combinação 1 para PDF" })
      .focus();
    await page.keyboard.press("Space");
    await expect(
      page.getByRole("button", { name: "Baixar seleção" }),
    ).toBeVisible();
    await checkLayout(page, `09-pdf-${theme}`);
    await quizResult(page, theme);
    await page.getByRole("button", { name: "Criar cartão" }).click();
    await page.getByLabel("Formato", { exact: true }).selectOption("vertical");
    await expect(
      page.getByRole("button", { name: "Baixar PNG" }),
    ).toBeEnabled();
    await checkLayout(page, `10-cartao-${theme}`);
  });
}

async function checkLayout(page: Page, evidence: string) {
  for (const width of widths) {
    await page.setViewportSize({ width, height: width < 600 ? 844 : 950 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      `overflow a ${width}px`,
    ).toBeLessThanOrEqual(width);
    const control = page.getByRole("button", {
      name: /Baixar PDF de todas|Baixar PNG/,
    });
    expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    if (width === 3440 && evidence.endsWith("green"))
      await capture(page, evidence + "-3440");
    if (width === 390 && evidence.endsWith("light"))
      await capture(page, evidence + "-390");
  }
  await page.setViewportSize({ width: 320, height: 844 });
  await addAuditStyles(page, "html { font-size: 200%; }");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  const report = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(report.violations).toEqual([]);
}
