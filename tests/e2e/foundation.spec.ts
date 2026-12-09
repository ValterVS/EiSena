import { addAuditStyles } from "./audit-styles";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { themeKey } from "../../src/features/theme/preference";

const widths = [320, 360, 390, 430, 768, 1024, 1440, 1920, 2560, 3440];

async function capture(page: Page, name: string) {
  const directory = process.env.EISENA_EVIDENCE_DIR;
  if (!directory) return;
  await mkdir(directory, { recursive: true });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: join(directory, name + ".png"),
    fullPage: true,
    animations: "disabled",
  });
}

test("renderiza a página inicial e navega por todas as rotas do menu", async ({
  page,
}) => {
  const errors: string[] = [];
  const requests = new Set<string>();
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => requests.add(new URL(request.url()).origin));
  const response = await page.goto("/");
  expect(response?.ok()).toBe(true);
  await expect(
    page.getByRole("heading", { name: "Ei, faça seu jogo!" }),
  ).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex, nofollow",
  );

  const links = await page
    .getByRole("link")
    .evaluateAll((elements) => [
      ...new Set(
        elements
          .map((element) => element.getAttribute("href"))
          .filter((href) => href?.startsWith("/") && href !== "/"),
      ),
    ]);
  expect(links).toHaveLength(11);

  for (const href of links) {
    if (!href) throw new Error("Link interno vazio");
    const target = await page.goto(href);
    expect(target?.ok(), href).toBe(true);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      /EiSena/,
    );
    await page.getByRole("link", { name: "EiSena", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: "Ei, faça seu jogo!" }),
    ).toBeVisible();
  }
  expect(errors).toEqual([]);
  expect([...requests]).toEqual([new URL(page.url()).origin]);
});

test("a navegação estrutural funciona sem JavaScript", async ({ browser }) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    baseURL: "http://127.0.0.1:4322",
  });
  try {
    const page = await context.newPage();
    await page.goto("/");
    await page.getByRole("link", { name: /Escolher minhas dezenas/ }).click();
    expect(await page.locator("noscript").textContent()).toContain(
      "Ative JavaScript para usar a ferramenta local.",
    );
    await page.getByRole("link", { name: "Meus jogos" }).click();
    await expect(
      page.getByRole("heading", { name: "Meus jogos" }),
    ).toBeVisible();
    expect(await page.locator("noscript").textContent()).toContain(
      "Ative JavaScript para usar a ferramenta local.",
    );
  } finally {
    await context.close();
  }
});

test("preserva a aparência na navegação e na recarga e volta ao claro", async ({
  page,
}) => {
  await page.goto("/");
  const root = page.locator("html");
  const toggle = page.getByRole("button", { name: "Tema verde" });
  await expect(root).toHaveAttribute("data-appearance", "light");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await toggle.click();
  await expect(root).toHaveAttribute("data-appearance", "green");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("link", { name: /^Meus jogos/ }).click();
  await expect(root).toHaveAttribute("data-appearance", "green");

  // The preference is applied even when the hydrated island cannot load.
  const blockScripts = "**/_astro/*.js";
  await page.route(blockScripts, (route) => route.abort());
  await page.reload();
  await expect(root).toHaveAttribute("data-appearance", "green");
  await page.unroute(blockScripts);
  await page.reload();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await toggle.click();
  await expect(root).toHaveAttribute("data-appearance", "light");
  await page.reload();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
});

test("tolera preferência inválida e armazenamento indisponível", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(
    (key) => localStorage.setItem(key, "{inválido"),
    themeKey,
  );
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute(
    "data-appearance",
    "light",
  );
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("Armazenamento bloqueado");
      },
    });
  });
  await page.reload();
  await page.getByRole("button", { name: "Tema verde" }).click();
  await expect(page.locator("html")).toHaveAttribute(
    "data-appearance",
    "light",
  );
  await expect(page.getByRole("status")).toHaveText(
    "Armazenamento indisponível. Tema claro ativado.",
  );
});

test("oferece atalho para conteúdo e tema acionável por teclado", async ({
  page,
}) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Ir para o conteúdo" });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();

  await page.goto("/quiz/");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  const toggle = page.getByRole("button", { name: "Tema verde" });
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveCSS("outline-width", "3px");
  await capture(page, "focus-light");
  await page.keyboard.press("Space");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(toggle).toBeFocused();
  await capture(page, "focus-green");
});

for (const appearance of ["light", "green"] as const) {
  test(`centraliza a página inicial e preserva fundo contínuo em ${appearance}`, async ({
    page,
  }) => {
    await page.goto("/");
    if (appearance === "green")
      await page.getByRole("button", { name: "Tema verde" }).click();
    await expect(page.locator("html")).toHaveAttribute(
      "data-appearance",
      appearance,
    );
    for (const width of widths) {
      await page.setViewportSize({
        width,
        height: width < 600 ? 844 : width > 2000 ? 1080 : 960,
      });
      const metrics = await page.evaluate(() => {
        const main = document.querySelector("main");
        const header = document.querySelector("header");
        const footer = document.querySelector("footer");
        if (!main || !header || !footer) throw new Error("Layout incompleto");
        const region = main.getBoundingClientRect();
        return {
          left: region.left,
          right: innerWidth - region.right,
          width: region.width,
          scroll: document.documentElement.scrollWidth,
          canvas: getComputedStyle(document.body).backgroundColor,
          areas: [main, header, footer].map(
            (element) => getComputedStyle(element).backgroundColor,
          ),
        };
      });
      expect(metrics.scroll, `overflow a ${width}px`).toBeLessThanOrEqual(
        width,
      );
      expect(Math.abs(metrics.left - metrics.right)).toBeLessThanOrEqual(1);
      expect(metrics.width).toBeLessThanOrEqual(1040);
      expect(metrics.canvas).toBe(
        appearance === "green" ? "rgb(34, 197, 94)" : "rgb(246, 248, 246)",
      );
      expect(metrics.areas).toEqual(Array<string>(3).fill("rgba(0, 0, 0, 0)"));
      const control = await page
        .getByRole("button", { name: "Tema verde" })
        .boundingBox();
      expect(control?.width).toBeGreaterThanOrEqual(44);
      expect(control?.height).toBeGreaterThanOrEqual(44);
      if ([390, 1440, 3440].includes(width))
        await capture(page, `home-${appearance}-${width}`);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/meus-jogos/");
    await expect(page.getByText("Sua lista está vazia.")).toBeVisible();
    await capture(page, `games-${appearance}-390`);
    await page.goto("/quiz/");
    await expect(
      page.getByRole("progressbar", { name: "Pergunta 1 de 6" }),
    ).toBeVisible();
    await capture(page, `quiz-${appearance}-390`);
  });

  test(`valida acessibilidade automatizada em ${appearance}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    if (appearance === "green")
      await page.getByRole("button", { name: "Tema verde" }).click();
    for (const route of ["/", "/meus-jogos/", "/quiz/", "/privacidade/"]) {
      await page.goto(route);
      await expect(page.locator("html")).toHaveAttribute(
        "data-appearance",
        appearance,
      );
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(results.violations, route).toEqual([]);
    }
    await page.goto("/");
    await page.setViewportSize({ width: 320, height: 844 });
    await addAuditStyles(page, "html { font-size: 200%; }");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(320);
    await expect(
      page.getByRole("link", { name: /Escolher minhas dezenas/ }),
    ).toBeVisible();
    expect(
      await page
        .getByRole("link", { name: /Escolher minhas dezenas/ })
        .evaluate((element) => getComputedStyle(element).transitionDuration),
    ).toBe("0s");
  });
}
