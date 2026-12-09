import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { institutionalPages, publicPages } from "../../src/config/routes";
import { addAuditStyles } from "./audit-styles";

test("entrega metadados por rota e conserva a desindexação no build padrão", async ({
  page,
  request,
}) => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  const origins = new Set<string>();
  page.on("request", (event) => origins.add(new URL(event.url()).origin));
  for (const entry of publicPages) {
    const path = entry.slug ? "/" + entry.slug + "/" : "/";
    const query =
      entry.slug === "meus-jogos" ? "?editar=registro-sintetico" : "";
    expect((await page.goto(path + query))?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(
      page.getByRole("main").getByRole("heading", { level: 1 }),
    ).toHaveCount(1);
    const title = await page.title();
    const description = await page
      .locator('meta[name="description"]')
      .getAttribute("content");
    expect(title).toContain(entry.title);
    expect(description).toBe(entry.description);
    if (description) descriptions.add(description);
    titles.add(title);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex, nofollow",
    );
    for (const [property, value] of Object.entries({
      title,
      description: entry.description,
      site_name: "EiSena",
      type: "website",
      locale: "pt_BR",
    })) {
      await expect(
        page.locator('meta[property="og:' + property + '"]'),
      ).toHaveAttribute("content", value);
    }
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      "content",
      "summary",
    );
    await expect(page.locator('link[rel="icon"]')).toHaveAttribute(
      "href",
      "/brand/trevo.svg",
    );
    await expect(
      page.locator(
        'link[rel="canonical"], meta[property="og:url"], meta[property="og:image"], meta[name="twitter:image"], script[type="application/ld+json"]',
      ),
    ).toHaveCount(0);
    expect(await page.locator("head").innerHTML()).not.toContain(
      "registro-sintetico",
    );
  }
  expect(titles.size).toBe(12);
  expect(descriptions.size).toBe(12);
  const expectedOrigin = new URL(page.url()).origin;
  expect((await page.goto("/rota-ausente-sintetica/"))?.status()).toBe(404);
  await expect(page).toHaveTitle("Página não encontrada · EiSena");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex, nofollow",
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  expect(origins).toEqual(new Set([expectedOrigin]));
  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toBe("User-agent: *\nDisallow:\n");
  expect((await request.get("/sitemap.xml")).status()).toBe(404);
});

for (const appearance of ["light", "green"]) {
  test(
    "verifica leitura das páginas institucionais no tema " + appearance,
    async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      if (appearance === "green") {
        await page.goto("/");
        await page.getByRole("button", { name: "Tema verde" }).click();
      }

      for (const entry of institutionalPages) {
        await page.goto("/" + entry.slug + "/");
        await expect(page.locator("html")).toHaveAttribute(
          "data-appearance",
          appearance,
        );
        const main = page.getByRole("main");
        await expect(
          main.getByRole("heading", { level: 1, name: entry.title }),
        ).toBeVisible();
        if (entry.slug === "sobre") {
          await expect(
            main.getByText(/responda ao quiz personalizado\. Em Meus jogos/),
          ).toBeVisible();
        }
        if (entry.slug === "termos") {
          await expect(
            main.getByText(
              /licenças da fonte DM Sans, dos componentes do navegador e da exportação de PDF/,
            ),
          ).toBeVisible();
        }
        const results = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .analyze();
        expect(results.violations, entry.slug).toEqual([]);

        const screenshot = process.env.EISENA_SEO_EVIDENCE_DIR;
        if (
          screenshot &&
          (appearance === "light") === ["sobre", "termos"].includes(entry.slug)
        ) {
          if (entry.slug === "sobre" || entry.slug === "privacidade") {
            await page.setViewportSize({ width: 1440, height: 950 });
          }
          await page.screenshot({
            path: join(screenshot, entry.slug + "-" + appearance + ".png"),
            fullPage: true,
          });
        }

        await page.setViewportSize({ width: 320, height: 740 });
        await addAuditStyles(page, "html { font-size: 200%; }");
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBe(320);
        await page.setViewportSize({ width: 390, height: 844 });
      }
      await page.goto("/sobre/");
      const firstLink = page
        .getByRole("main")
        .getByRole("link", { name: "quiz personalizado" });
      await page.keyboard.press("Tab");
      await expect(
        page.getByRole("link", { name: "Ir para o conteúdo" }),
      ).toBeFocused();
      await page.keyboard.press("Enter");
      for (let step = 0; step < 8; step++) {
        if (await firstLink.evaluate((node) => node === document.activeElement))
          break;
        await page.keyboard.press("Tab");
      }
      await expect(firstLink).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(/\/quiz\/$/);
    },
  );
}
