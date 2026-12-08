const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const url = process.env.PREVIEW_URL || "http://127.0.0.1:4173/index.html";
const output = process.env.EVIDENCE_DIR;
const axePath = process.env.AXE_BUNDLE;

async function check(browser) {
  const page = await browser.newPage({ reducedMotion: "reduce", viewport: { width: 320, height: 844 } });
  const errors = [];
  const incomplete = [];
  let scans = 0;
  let layouts = 0;
  page.on("pageerror", (error) => errors.push(error.message));
  const toggle = page.getByRole("button", { name: "Tema verde" });
  const current = () => page.locator("html").getAttribute("data-appearance");
  const open = (route) => page.goto(url + "#" + route);

  await open("inicio");
  assert.equal(await current(), "light");
  const before = await toggle.boundingBox();
  await page.keyboard.press("Tab"); // Skip link
  await page.keyboard.press("Tab"); // Logo
  await page.keyboard.press("Tab"); // Appearance
  assert.ok(await toggle.evaluate((node) => node === document.activeElement && getComputedStyle(node).outlineStyle === "solid"));
  await page.keyboard.press("Space");
  assert.equal(await current(), "green");
  assert.equal(await toggle.getAttribute("aria-pressed"), "true");
  assert.deepEqual(await toggle.boundingBox(), before);
  await page.waitForFunction(() => getComputedStyle(document.body).backgroundColor === "rgb(34, 197, 94)");
  const greenColor = await page.locator("body").evaluate((node) => getComputedStyle(node).backgroundColor);
  assert.equal(greenColor, "rgb(34, 197, 94)");
  await page.route("**/preview.js", (route) => route.abort());
  await page.reload({ waitUntil: "domcontentloaded" });
  assert.equal(await current(), "green");
  assert.equal(await page.locator("body").evaluate((node) => getComputedStyle(node).backgroundColor), greenColor);
  await page.unroute("**/preview.js");
  await page.reload();
  assert.equal(await toggle.getAttribute("aria-pressed"), "true");
  await page.getByRole("link", { name: /Escolher minhas dezenas/ }).click();
  await page.getByRole("button", { name: "Dezena 04" }).click();
  assert.equal(await current(), "green");
  await toggle.click();
  assert.equal(await current(), "light");
  assert.equal(await page.getByRole("button", { name: "Dezena 04" }).getAttribute("aria-pressed"), "true");
  await page.evaluate(() => localStorage.setItem("eisena.appearance", "invalid"));
  await page.reload();
  assert.equal(await current(), "light");

  const blocked = await browser.newPage();
  await blocked.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new Error("Indisponível"); } });
  });
  await blocked.goto(url);
  assert.equal(await blocked.locator("html").getAttribute("data-appearance"), "light");
  await blocked.getByRole("button", { name: "Tema verde" }).click();
  assert.equal(await blocked.locator("html").getAttribute("data-appearance"), "light");
  assert.match(await blocked.locator("#appearance-status").innerText(), /indisponível/);
  await blocked.close();

  if (output) fs.mkdirSync(output, { recursive: true });
  for (const theme of ["light", "green"]) {
    await open("inicio");
    if (await current() !== theme) await toggle.click();
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: width < 600 ? 844 : 960 });
      for (const route of ["inicio", "montar", "jogos", "pergunta", "resultado", "calculadora", "gerador", "bolao", "conferencia", "cartoes", "pdf"]) {
        await open(route);
        assert.equal(await current(), theme);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), theme + " " + width + " " + route);
        const size = await toggle.boundingBox();
        assert.ok(size.width >= 44 && size.height >= 44);
        layouts++;

        const capture = width === 1440 && ["inicio", "jogos"].includes(route) ||
          width === 390 && ["inicio", "montar", "pergunta", "jogos"].includes(route);
        if (capture) {
          if (route === "montar") {
            const cell = page.getByRole("button", { name: "Dezena 04" });
            if (await cell.getAttribute("aria-pressed") !== "true") await cell.click();
          }
          if (route === "pergunta") await page.getByRole("radio", { name: "Outra resposta" }).check();
          if (route === "jogos" && width === 1440) {
            await open("montar");
            const nums = ["04", "12", "21", "35", "46", "58"];
            for (const [index, num] of nums.entries()) {
              const cell = page.getByRole("button", { name: "Dezena " + num });
              if (index > 0 || await cell.getAttribute("aria-pressed") !== "true") await cell.click();
            }
            await page.getByRole("button", { name: "Adicionar à lista" }).click();
            await page.getByRole("heading", { name: "Meus jogos" }).waitFor();
          }
          if (axePath) {
            if (!await page.evaluate(() => Boolean(window.axe))) await page.addScriptTag({ path: axePath });
            const audit = await page.evaluate(() => axe.run({ runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] }));
            assert.deepEqual(audit.violations.map(({ id, nodes }) => [id, nodes.map((n) => n.target)]), [], theme + " " + route);
            incomplete.push(...audit.incomplete.map(({ id, nodes }) => [theme, route, id, nodes.map((n) => n.target)]));
            scans++;
          }
          if (output) {
            await page.evaluate(() => document.fonts.ready);
            await page.mouse.move(0, 0);
            await page.screenshot({ path: path.join(output, theme + "-" + route + "-" + width + ".png"), fullPage: true });
          }
          if (route === "montar") await page.getByRole("button", { name: "Limpar seleção" }).click();
          if (route === "jogos" && width === 1440) {
            await page.getByRole("button", { name: /Excluir jogo/ }).first().click();
            await page.getByRole("dialog").getByRole("button", { name: "Excluir jogo" }).click();
          }
        }
      }
    }
  }
  await page.emulateMedia({ media: "print" });
  await page.waitForFunction(() => getComputedStyle(document.body).backgroundColor === "rgb(255, 255, 255)");
  assert.equal(await page.locator("body").evaluate((node) => getComputedStyle(node).backgroundColor), "rgb(255, 255, 255)");
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ layouts, scans, incomplete }));
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, chromiumSandbox: false });
  try { await check(browser); } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
