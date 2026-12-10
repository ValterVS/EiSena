import { addAuditStyles } from "./audit-styles";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { gamesKey } from "../../src/features/games/repository";
import { themeKey, themeVersion } from "../../src/features/theme/preference";

const widths = [320, 360, 390, 430, 768, 1024, 1440, 1920, 2560, 3440];
const label = (number: number) => `Dezena ${String(number).padStart(2, "0")}`;
const dozen = (page: Page, number: number) =>
  page.getByRole("button", { name: label(number), exact: true });
const headerLink = (page: Page) =>
  page.getByRole("banner").getByRole("link", { name: /^Meus jogos/ });
const count = (page: Page, quantity: number) =>
  expect(headerLink(page)).toHaveAccessibleName(
    `Meus jogos ${quantity} ${quantity === 1 ? "jogo local" : "jogos locais"}`,
  );

async function capture(page: Page, name: string) {
  const directory = process.env.EISENA_EVIDENCE_DIR;
  if (!directory) return;
  await mkdir(directory, { recursive: true });
  await page.evaluate(() => document.fonts.ready);
  await page.mouse.move(0, 0);
  await page.screenshot({
    path: join(directory, name + ".png"),
    fullPage: true,
    animations: "disabled",
  });
}

async function select(page: Page, numbers: number[]) {
  for (const number of numbers) await dozen(page, number).click();
}

async function save(page: Page, quantity: number) {
  await page.getByRole("button", { name: "Adicionar à lista" }).click();
  await expect(
    page
      .getByRole("status", { name: "" })
      .filter({ hasText: /Combinação salva/ }),
  ).toBeVisible();
  await count(page, quantity);
}

function range(count: number) {
  return Array.from({ length: count }, (_, index) => index + 1);
}

test("habilita a quantidade só quando a calculadora pode aplicar a escolha", async ({
  page,
}) => {
  const moduleReady = Promise.withResolvers<void>();
  await page.route("**/CostCalculator.*.js", async (route) => {
    await moduleReady.promise;
    await route.continue();
  });

  const quantity = page.getByRole("combobox", {
    name: "Quantidade de dezenas",
  });
  try {
    await page.goto("/calculadora/");
    await expect(quantity).toBeDisabled();
    await expect(quantity).toHaveValue("6");
  } finally {
    moduleReady.resolve();
  }
  await expect(quantity).toBeEnabled();
  await quantity.selectOption("10");
  await expect(
    page.getByText("210 combinações simples × R$ 6,00"),
  ).toBeVisible();
});

for (const theme of ["light", "green"] as const) {
  test(`monta, edita e organiza combinações em ${theme}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 850 });
    await page.goto("/");
    await count(page, 0);
    if (theme === "green")
      await page.getByRole("button", { name: "Tema verde" }).click();
    if (theme === "light") await capture(page, "inicio-ferramentas");
    await page.getByRole("link", { name: /Escolher minhas dezenas/ }).click();
    await expect(page.locator("html")).toHaveAttribute(
      "data-appearance",
      theme,
    );
    await expect(
      page.getByRole("heading", { name: "Dezenas", exact: true }),
    ).toBeVisible();
    await capture(page, `montagem-vazia-${theme}`);

    await dozen(page, 1).focus();
    await expect(dozen(page, 1)).toHaveCSS("outline-width", "3px");
    await dozen(page, 1).press("Space");
    await select(page, [2, 3, 4, 5]);
    await page.getByRole("button", { name: "Adicionar à lista" }).click();
    await expect(page.getByRole("alert")).toHaveText(
      "Selecione pelo menos 6 dezenas para salvar.",
    );
    await expect(page.locator(".money")).toHaveText("—");
    await dozen(page, 5).click();
    await expect(dozen(page, 5)).toHaveAttribute("aria-pressed", "false");
    await select(page, [5, 6]);
    await expect(page.locator(".money")).toHaveText(/R\$\s6,00/);
    await page.getByRole("button", { name: "Tema verde" }).click();
    await expect(dozen(page, 6)).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "Tema verde" }).click();
    await page.reload();
    await expect(dozen(page, 6)).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByText("6 de 20 selecionadas")).toBeVisible();
    await capture(page, `montagem-valida-${theme}`);
    await save(page, 1);

    await select(page, range(6).reverse());
    await page.getByRole("button", { name: "Adicionar à lista" }).click();
    await expect(page.getByRole("alert")).toContainText(
      "exatamente essas dezenas",
    );
    await count(page, 1);
    if (theme === "light") await capture(page, "duplicidade");
    await select(page, [7, 8]);
    await expect(page.locator(".money")).toHaveText(/R\$\s168,00/);
    await save(page, 2);
    await headerLink(page).click();
    await expect(page.locator(".money")).toHaveText(/R\$\s174,00/);
    await count(page, 2);
    if (theme === "light")
      await page.setViewportSize({ width: 1440, height: 960 });
    await capture(page, `lista-preenchida-${theme}`);

    await page.getByRole("link", { name: "Editar combinação 1" }).click();
    await expect(dozen(page, 1)).toHaveAttribute("aria-pressed", "true");
    if (theme === "light") await capture(page, "edicao-desktop");
    await select(page, [7, 8]);
    await page.getByRole("button", { name: "Salvar edição" }).click();
    await expect(page.getByRole("alert")).toContainText(
      "exatamente essas dezenas",
    );
    await page.getByRole("link", { name: "Cancelar edição" }).click();
    await expect(page.locator(".money")).toHaveText(/R\$\s174,00/);
    await page.getByRole("link", { name: "Editar combinação 1" }).click();
    await select(page, [10]);
    await page.getByRole("button", { name: "Salvar edição" }).click();
    await expect(page.getByText("Edição salva.")).toBeVisible();
    await expect(page.locator(".money")).toHaveText(/R\$\s210,00/);
    await page.reload();
    await count(page, 2);
    await page.getByRole("button", { name: "Excluir combinação 2" }).click();
    await page
      .getByRole("dialog", { name: "Excluir combinação 2?" })
      .getByRole("button", { name: "Confirmar exclusão" })
      .click();
    await expect(page.locator(".money")).toHaveText(/R\$\s42,00/);
    await count(page, 1);

    await page.getByRole("button", { name: "Excluir todas" }).click();
    const dialog = page.getByRole("dialog", {
      name: "Excluir todas as combinações?",
    });
    await expect(
      dialog.getByRole("button", { name: "Cancelar" }),
    ).toBeFocused();
    await page.keyboard.press("Escape");
    await count(page, 1);
    await page.getByRole("button", { name: "Excluir todas" }).click();
    await dialog.getByRole("button", { name: "Confirmar exclusão" }).click();
    await expect(page.getByText("Sua lista está vazia.")).toBeVisible();
    await count(page, 0);
    if (theme === "green") await capture(page, "lista-vazia-verde");
  });

  test(`limite máximo e calculadora em ${theme}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 850 });
    await page.goto("/montar-jogos/");
    await count(page, 0);
    if (theme === "green")
      await page.getByRole("button", { name: "Tema verde" }).click();
    await select(page, range(20));
    await expect(page.getByText("20 de 20 selecionadas")).toBeVisible();
    await expect(dozen(page, 21)).toHaveAttribute("aria-disabled", "true");
    await dozen(page, 21).press("Enter");
    await expect(dozen(page, 21)).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator(".money")).toHaveText(/R\$\s232\.560,00/);
    await capture(page, `montagem-maxima-${theme}`);
    await save(page, 1);
    await page.goto("/calculadora/");
    await page.getByLabel("Quantidade de dezenas").selectOption("10");
    await expect(
      page.getByText("210 combinações simples × R$ 6,00"),
    ).toBeVisible();
    await expect(page.locator(".money").first()).toHaveText(/R\$\s1\.260,00/);
    await expect(page.locator(".money").last()).toHaveText(/R\$\s232\.560,00/);
    await page.getByLabel("Novo limite pessoal (R$, opcional)").fill("1,200");
    await page.getByRole("button", { name: "Salvar limite" }).click();
    await expect(page.getByRole("alert")).toContainText("valor válido");
    await page
      .getByLabel("Novo limite pessoal (R$, opcional)")
      .fill("R$ 1.200,00");
    await page.getByRole("button", { name: "Salvar limite" }).click();
    await expect(
      page.getByText("O total estimado está acima do limite pessoal."),
    ).toBeVisible();
    await count(page, 1);
    if (theme === "light")
      await page.setViewportSize({ width: 1440, height: 960 });
    await capture(page, `calculadora-limite-${theme}`);
    await page.reload();
    await expect(
      page.getByText(/Limite pessoal: R\$\s1\.200,00/),
    ).toBeVisible();
    await page.getByRole("button", { name: "Remover limite" }).click();
    await expect(page.getByText("Limite pessoal: não definido")).toBeVisible();
  });

  test(`layout, foco e axe em ${theme}`, async ({ page }) => {
    await page.addInitScript(
      ({ key, version, value }) =>
        localStorage.setItem(key, JSON.stringify({ version, value })),
      { key: themeKey, version: themeVersion, value: theme },
    );
    await page.goto("/montar-jogos/");
    await select(page, range(20));
    await save(page, 1);
    await select(page, range(19).concat(60));
    await save(page, 2);

    for (const route of ["/montar-jogos/", "/meus-jogos/", "/calculadora/"]) {
      await page.goto(route);
      await count(page, 2);
      for (const width of widths) {
        await page.setViewportSize({
          width,
          height: width >= 1440 ? 1040 : 850,
        });
        const metrics = await page.locator("main").evaluate((node) => {
          const rect = node.getBoundingClientRect();
          return {
            overflow: document.documentElement.scrollWidth > innerWidth,
            center: Math.abs(rect.left - (innerWidth - rect.right)),
            width: rect.width,
          };
        });
        expect(metrics.overflow, `${theme} ${route} em ${width} px`).toBe(
          false,
        );
        expect(metrics.center).toBeLessThanOrEqual(1);
        expect(metrics.width).toBeLessThanOrEqual(1040);
      }
      if (theme === "green" && route === "/meus-jogos/")
        await capture(page, "lista-ultrawide-verde");
      await page.setViewportSize({ width: 390, height: 850 });
      const audit = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(audit.violations, `${theme} ${route}`).toEqual([]);
      await page.setViewportSize({ width: 320, height: 850 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await addAuditStyles(page, "html { font-size: 200%; }");
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        `ampliação ${theme} ${route}`,
      ).toBeLessThanOrEqual(320);
      if (route === "/montar-jogos/") {
        const hit = await dozen(page, 1).boundingBox();
        expect(hit?.width).toBeGreaterThanOrEqual(44);
        expect(hit?.height).toBeGreaterThanOrEqual(44);
      }
    }
  });
}

test("sincroniza outra aba, preserva dados incompatíveis e não confirma gravação com quota excedida", async ({
  page,
  context,
}) => {
  await page.goto("/montar-jogos/");
  const other = await context.newPage();
  await other.goto("/meus-jogos/");
  await count(other, 0);
  await select(page, range(6));
  await save(page, 1);
  await count(other, 1);
  await other.getByRole("button", { name: "Excluir combinação 1" }).click();
  await other
    .getByRole("dialog", { name: "Excluir combinação 1?" })
    .getByRole("button", { name: "Confirmar exclusão" })
    .click();
  await count(page, 0);

  const incompatible = '{"version":2,"value":{"games":[]}}';
  await other.evaluate(({ key, value }) => localStorage.setItem(key, value), {
    key: gamesKey,
    value: incompatible,
  });
  await expect(page.getByRole("alert")).toContainText("versão incompatível");
  await expect(
    page.getByRole("button", { name: "Adicionar à lista" }),
  ).toBeDisabled();
  expect(
    await page.evaluate((key) => localStorage.getItem(key), gamesKey),
  ).toBe(incompatible);
  await other.evaluate((key) => localStorage.removeItem(key), gamesKey);
  await count(page, 0);
  await page.evaluate((key) => {
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, data) {
      if (name === key) throw new DOMException("Quota", "QuotaExceededError");
      return set.call(this, name, data);
    };
  }, gamesKey);
  await select(page, range(6));
  await page.getByRole("button", { name: "Adicionar à lista" }).click();
  await expect(page.getByRole("alert")).toContainText(
    "A alteração não foi salva",
  );
  await count(page, 0);
  await expect(dozen(page, 1)).toHaveAttribute("aria-pressed", "true");
});

test("avisa quando o navegador bloqueia a lista local", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get: () => {
        throw new DOMException("Bloqueado", "SecurityError");
      },
    });
  });
  await page.goto("/meus-jogos/");
  await expect(page.getByRole("alert")).toContainText(
    "armazenamento local está indisponível",
  );
  await expect(headerLink(page)).toHaveAccessibleName("Meus jogos");
});
