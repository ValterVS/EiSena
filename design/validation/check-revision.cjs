const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");

const address = process.env.PREVIEW_URL || "http://127.0.0.1:4173/index.html";
const output = process.env.EVIDENCE_DIR;
const axePath = process.env.AXE_BUNDLE;
const widths = [320, 360, 375, 390, 430, 768, 1024, 1280, 1440];
const routes = ["inicio", "montar", "jogos", "pergunta", "resultado", "calculadora", "cartoes", "pdf", "sistema", "gerador", "bolao", "conferencia"];

async function review(browser) {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  const errors = [];
  const findings = [];
  const requestHosts = new Set();
  let checks = 0;
  let scans = 0;
  let captures = 0;
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400) errors.push(response.status() + " " + response.url());
  });
  page.on("request", (request) => requestHosts.add(new URL(request.url()).origin));

  async function open(route, width = 1440) {
    await page.setViewportSize({ width, height: width < 600 ? 844 : 960 });
    const destination = route === "galeria" ? "?galeria=revisao" : "#" + route;
    await page.goto(address + destination);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((image) => image.decode()));
    });
  }

  async function layout(label, sizeTargets = true) {
    const problems = await page.evaluate((expectTargets) => {
      const failures = [];
      if (document.documentElement.scrollWidth > innerWidth + 1) failures.push("overflow horizontal");
      if (document.querySelectorAll("main, h1").length !== 2) failures.push("título ou landmark");
      if (!document.fonts.check('16px "DM Sans"')) failures.push("DM Sans não disponível");
      if (expectTargets) {
        for (const control of document.querySelectorAll(".number-grid button, .games-link, .tool-link, .choice label, main .button")) {
          if (!control.getClientRects().length) continue;
          const rect = control.getBoundingClientRect();
          if (rect.width < 43.9 || rect.height < 43.9) failures.push("alvo pequeno: " + control.textContent.trim());
        }
      }
      return failures;
    }, sizeTargets);
    assert.deepEqual(problems, [], label);
    checks++;
  }

  async function audit(label) {
    if (!axePath) return;
    if (!await page.evaluate(() => Boolean(window.axe))) await page.addScriptTag({ path: axePath });
    const result = await page.evaluate(async () => {
      const { violations, incomplete } = await axe.run({ runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] });
      const summarize = (items) => items.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }));
      return { violations: summarize(violations), incomplete: summarize(incomplete) };
    });
    assert.deepEqual(result.violations, [], label);
    if (result.incomplete.length) findings.push({ label, incomplete: result.incomplete });
    scans++;
  }

  async function capture(name) {
    if (!output) return;
    await page.mouse.move(0, 0);
    await page.screenshot({ path: path.join(output, name + ".png"), animations: "disabled", fullPage: true });
    captures++;
  }

  if (output) fs.mkdirSync(output, { recursive: true });
  for (const width of widths) {
    for (const route of [...routes, "galeria"]) {
      await open(route, width);
      await layout(route + " " + width);
      if (width === 390 || width === 1440) await audit(route + " " + width);
    }
  }

  await open("inicio", 320);
  assert.equal(await page.locator(".primary-tools").getByRole("link").count(), 3);
  assert.ok(await page.locator(".primary-tools").evaluate((region) => region.getBoundingClientRect().bottom < innerHeight));
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Ir para o conteúdo" });
  assert.ok(await skip.evaluate((element) => element === document.activeElement && getComputedStyle(element).outlineStyle === "solid"));
  await page.keyboard.press("Enter");
  assert.ok(await page.locator("main").evaluate((element) => element === document.activeElement));
  for (const route of ["inicio", "montar", "pergunta"]) {
    await open(route, 320);
    await page.addStyleTag({ content: "html { font-size: 200%; }" });
    await layout(route + " fonte ampliada a 200%", false);
    await page.locator("style").last().evaluate((style) => style.remove());
  }

  await open("inicio");
  await capture("home-desktop");
  await open("inicio", 390);
  await capture("home-mobile");
  await page.getByRole("link", { name: /Escolher minhas dezenas/ }).click();
  await page.getByRole("heading", { name: "Escolher minhas dezenas" }).waitFor();
  assert.ok(await page.getByRole("heading", { level: 1 }).evaluate((element) => element === document.activeElement));
  await page.getByRole("button", { name: "Adicionar à lista" }).click();
  assert.match(await page.locator("#builder-error").innerText(), /Escolha seis/);
  for (const value of ["04", "12", "21", "35", "46", "58"]) {
    await page.getByRole("button", { name: "Dezena " + value, exact: true }).press("Space");
  }
  assert.equal(await page.getByRole("button", { name: "Dezena 04" }).getAttribute("aria-pressed"), "true");
  assert.equal(await page.getByRole("button", { name: "Dezena 58" }).evaluate((element) => getComputedStyle(element).outlineStyle), "solid");
  await audit("seleção de dezenas");
  await page.getByRole("heading", { level: 1 }).focus();
  await capture("builder-mobile");
  await page.setViewportSize({ width: 1440, height: 960 });
  await capture("builder-desktop");
  await page.getByRole("button", { name: "Adicionar à lista" }).click();
  await page.getByRole("heading", { name: "Meus jogos" }).waitFor();
  assert.equal(await page.getByRole("link", { name: "Meus jogos, 1 jogo" }).count(), 1);
  await page.getByLabel("Limite pessoal").fill("5");
  await page.getByLabel("Limite pessoal").press("Tab");
  assert.match(await page.locator("#limit-note").innerText(), /acima/);
  await audit("lista preenchida");
  await capture("games-desktop");
  await page.setViewportSize({ width: 390, height: 844 });
  await capture("games-mobile");
  await page.getByRole("button", { name: "Editar jogo 01" }).click();
  assert.equal(await page.getByRole("button", { name: "Dezena 04" }).getAttribute("aria-pressed"), "true");
  await page.getByRole("button", { name: "Dezena 04" }).click();
  await page.getByRole("button", { name: "Dezena 05" }).click();
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  await page.getByRole("heading", { name: "Meus jogos" }).waitFor();
  assert.equal(await page.locator(".game .number").first().textContent(), "05");
  await page.getByRole("button", { name: "Excluir jogo 01" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Excluir jogo" }).click();
  assert.ok(await page.getByText("Sua lista está vazia").isVisible());
  await capture("games-empty-mobile");

  await open("pergunta", 390);
  await capture("quiz-mobile");
  await page.getByRole("radio", { name: "Outra resposta" }).check();
  await page.getByRole("button", { name: "Continuar" }).click();
  assert.equal(await page.getByLabel("Sua resposta").getAttribute("aria-invalid"), "true");
  await audit("resposta livre inválida");
  await capture("quiz-error-mobile");
  await page.getByLabel("Sua resposta").fill("Na praça");
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByRole("button", { name: "Voltar" }).click();
  assert.equal(await page.getByLabel("Sua resposta").inputValue(), "Na praça");
  await capture("quiz-custom-mobile");
  await page.getByRole("button", { name: "Continuar" }).click();
  for (let step = 2; step <= 6; step++) {
    await page.getByRole("radio").first().check();
    await page.getByRole("button", { name: step === 6 ? "Ver resultado" : "Continuar" }).click();
  }
  await page.getByRole("heading", { name: "Meus números da sorte" }).waitFor();
  assert.equal(await page.locator(".result-hero .number").count(), 6);
  assert.equal(await page.getByText("Na praça").count(), 0);
  assert.equal(await page.locator(".result-hero").evaluate((element) => getComputedStyle(element).animationName), "none");
  await capture("quiz-result-mobile");
  await page.getByRole("button", { name: "Compartilhar" }).click();
  await audit("prévia de compartilhamento");
  await page.keyboard.press("Escape");
  assert.ok(await page.getByRole("button", { name: "Compartilhar" }).evaluate((element) => element === document.activeElement));
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("link", { name: "Baixar cartão de exemplo" }).click(),
  ]);
  assert.equal(download.suggestedFilename(), "eisena-cartao.svg");

  await open("calculadora", 390);
  await page.getByLabel("Quantidade de jogos").fill("3");
  await page.getByLabel("Limite pessoal").fill("20");
  await page.getByRole("button", { name: "Simular" }).click();
  assert.match(await page.locator("#calc-total").innerText(), /24,00/);
  assert.match(await page.locator("#calc-message").innerText(), /passa do limite/);
  await capture("calculator-mobile");

  for (const [route, name] of [["cartoes", "cards-desktop"], ["pdf", "pdf-a4"], ["sistema", "components-desktop"], ["galeria", "review-gallery"]]) {
    await open(route);
    await capture(name);
  }
  await open("conferencia", 390);
  await capture("results-unavailable-mobile");

  assert.deepEqual(errors, []);
  assert.deepEqual([...requestHosts], [new URL(address).origin]);
  console.log(JSON.stringify({ checks, scans, captures, incomplete: findings }));
  console.log("Montagem, edição, exclusão, quiz, resposta livre, cartão e calculadora verificados.");
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, chromiumSandbox: false });
  try {
    await review(browser);
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
