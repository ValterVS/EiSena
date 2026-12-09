import { expect, test, type Page } from "@playwright/test";
import { gamesKey } from "../../src/features/games/repository";
import { themeKey } from "../../src/features/theme/preference";

test("preserva uma versão futura do tema e do rascunho ao editar e salvar", async ({
  page,
}) => {
  const draftKey = "eisena:game-draft:new";
  const future = JSON.stringify({ version: 2, value: { synthetic: true } });
  await page.goto("/");
  await page.evaluate(
    ({ draftKey, themeKey, future }) => {
      localStorage.setItem(themeKey, future);
      sessionStorage.setItem(draftKey, future);
    },
    { draftKey, themeKey, future },
  );
  await page.getByRole("button", { name: "Tema verde" }).click();
  await expect(page.getByRole("status")).toContainText("Tema claro ativado");
  await page.goto("/montar-jogos/");
  for (const number of ["31", "32", "33", "34", "35", "36"]) {
    await page.getByRole("button", { name: `Dezena ${number}` }).click();
  }
  await expect(page.getByText(/O rascunho fica nesta página/)).toBeVisible();
  await page.getByRole("button", { name: "Adicionar à lista" }).click();
  await expect(page.getByText("Combinação salva em Meus jogos.")).toBeVisible();
  const stored = await page.evaluate(
    ({ draftKey, themeKey }) => [
      localStorage.getItem(themeKey),
      sessionStorage.getItem(draftKey),
    ],
    { draftKey, themeKey },
  );
  expect(stored).toEqual([future, future]);
});

for (const locks of [true, false]) {
  test(`pede confirmação implícita antes de substituir limite de outra aba (Web Locks ${locks})`, async ({
    page,
    context,
  }) => {
    if (!locks) {
      await context.addInitScript(() => {
        Object.defineProperty(navigator, "locks", { value: undefined });
      });
    }
    const other = await context.newPage();
    await Promise.all([
      page.goto("/calculadora/"),
      other.goto("/calculadora/"),
    ]);
    expect(await page.evaluate(() => Boolean(navigator.locks))).toBe(locks);
    const field = (tab: Page) =>
      tab.getByRole("textbox", { name: /Novo limite pessoal/ });
    const save = (tab: Page) =>
      tab.getByRole("button", { name: "Salvar limite" });
    await field(page).fill("12,00");
    await field(other).fill("23,00");
    await save(other).click();
    await expect(page.getByText("Limite pessoal: R$ 23,00")).toBeVisible();

    await save(page).click();
    await expect(page.getByRole("alert")).toContainText(
      "A lista mudou em outra aba",
    );
    await expect(field(page)).toHaveValue("12,00");
    await expect(other.getByText("Limite pessoal: R$ 23,00")).toBeVisible();
    await save(page).click();
    await expect(other.getByText("Limite pessoal: R$ 12,00")).toBeVisible();
  });
}

test("CSP permite tema e cartão locais com texto livre restrito à sessão", async ({
  page,
}) => {
  const text = '<texto> & "café"';
  const requests: string[] = [];
  const errors: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/quiz/");
  await expect(
    page.locator('meta[http-equiv="content-security-policy"]'),
  ).toHaveAttribute("content", /img-src 'self' blob:/);
  await page.getByRole("button", { name: "Tema verde" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute(
    "data-appearance",
    "green",
  );
  for (let step = 1; step <= 6; step += 1) {
    await expect(
      page.getByRole("progressbar", { name: `Pergunta ${step} de 6` }),
    ).toBeVisible();
    if (step === 1) {
      await page.getByRole("radio", { name: "Outra resposta" }).check();
      await page.getByRole("textbox", { name: "Sua resposta" }).fill(text);
      await expect(
        page.getByRole("textbox", { name: "Sua resposta" }),
      ).toHaveValue(text);
      await expect(page.locator("texto")).toHaveCount(0);
    } else {
      await page.getByRole("radio").first().check();
    }
    await page
      .getByRole("button", { name: step === 6 ? "Ver resultado" : "Continuar" })
      .click();
  }
  await page.getByRole("button", { name: "Criar cartão" }).click();
  const preview = page.getByRole("img", { name: /Combinação simbólica/ });
  await expect(preview).toBeVisible();
  await expect
    .poll(() =>
      preview.evaluate((image) => (image as HTMLImageElement).naturalWidth),
    )
    .toBe(1080);
  const stored = await page.evaluate(
    (key) => [
      localStorage.getItem(key),
      ...Object.values(localStorage),
      ...Object.values(sessionStorage),
    ],
    gamesKey,
  );
  expect(JSON.stringify(stored)).not.toContain("texto");
  expect(
    requests.every(
      (url) =>
        url.startsWith("blob:") ||
        new URL(url).origin === new URL(page.url()).origin,
    ),
  ).toBe(true);
  expect(requests.some((url) => decodeURI(url).includes("texto"))).toBe(false);
  expect(errors).toEqual([]);
});

test("rota ausente responde 404 e oferece retorno navegável sem JavaScript", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    javaScriptEnabled: false,
  });
  try {
    const page = await context.newPage();
    const unavailable = await page.goto("/rota-sintetica-ausente/");
    expect(unavailable?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { name: "Página não encontrada" }),
    ).toBeVisible();
    await page.getByRole("link", { name: "Voltar ao início" }).click();
    await expect(
      page.getByRole("heading", { name: "Ei, faça seu jogo!" }),
    ).toBeVisible();
  } finally {
    await context.close();
  }
});
