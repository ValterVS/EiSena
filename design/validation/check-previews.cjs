const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");

const address = process.env.PREVIEW_URL || "http://127.0.0.1:4173/index.html";
const saveTo = process.env.EVIDENCE_DIR;
const themes = ["editorial", "utility", "celebration"];
const widths = [320, 360, 375, 390, 430, 768, 1024, 1280, 1440];

async function run(browser) {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  const errors = [];
  const external = [];
  let layouts = 0;
  let captures = 0;
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400) errors.push(response.status() + " " + response.url());
  });
  page.on("request", (request) => {
    if (!request.url().startsWith(new URL(address).origin + "/")) external.push(request.url());
  });

  async function open(theme, route, width = 1440) {
    await page.setViewportSize({ width, height: width < 600 ? 900 : 1050 });
    await page.goto(address + (theme ? "?tema=" + theme + "#" + route : "?galeria=arquivo"));
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((image) => image.decode()));
    });
  }

  async function layout(label) {
    const failures = await page.evaluate(() => {
      const problems = [];
      if (document.documentElement.scrollWidth > window.innerWidth + 1) problems.push("overflow horizontal");
      if (document.querySelectorAll("h1").length !== 1 || document.querySelectorAll("main").length !== 1) {
        problems.push("landmark ou título principal");
      }
      for (const button of document.querySelectorAll(".number-grid button")) {
        const rect = button.getBoundingClientRect();
        if (rect.width < 43.9 || rect.height < 43.9) {
          problems.push("alvo numérico menor que 44 px");
          break;
        }
      }
      for (const image of document.images) {
        if (!image.hasAttribute("alt") || !image.complete || !image.naturalWidth) problems.push("imagem inválida");
      }
      return problems;
    });
    assert.deepEqual(failures, [], label);
    layouts++;
  }

  async function capture(name, fullPage = false) {
    if (!saveTo) return;
    await page.screenshot({ path: path.join(saveTo, name + ".png"), fullPage, animations: "disabled" });
    captures++;
  }
  if (saveTo) fs.mkdirSync(saveTo, { recursive: true });

  for (const width of widths) {
    await open("", "", width);
    await layout("galeria " + width);
    for (const theme of themes) {
      for (const route of ["inicio", "pergunta", "resultado"]) {
        await open(theme, route, width);
        await layout(theme + " " + route + " " + width);
        if (width === 390 || (width === 1440 && route === "inicio")) {
          const label = { inicio: "home", pergunta: "quiz", resultado: "result" }[route];
          await capture(theme + "-" + label + "-" + (width === 390 ? "mobile" : "desktop"), width === 390);
        }
      }
    }
    for (const route of ["montar", "jogos", "calculadora", "sistema", "cartoes", "pdf"]) {
      await open("editorial", route, width);
      await layout(route + " " + width);
    }
  }

  await open("", "");
  await capture("comparison-desktop");
  await page.keyboard.press("Tab");
  assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), "Ir para o conteúdo");
  assert.equal(await page.locator(".skip").evaluate((link) => getComputedStyle(link).outlineStyle), "solid");
  await page.keyboard.press("Enter");
  assert.equal(await page.evaluate(() => document.activeElement.id), "conteudo");
  await page.getByRole("link", { name: "Editorial", exact: true }).click();
  await page.getByRole("navigation", { name: "Navegação principal" }).getByRole("link", { name: "Quiz" }).click();
  await page.getByRole("heading", { name: "Uma combinação para o seu momento" }).waitFor();
  await page.getByRole("button", { name: "Começar quiz" }).click();
  await page.getByRole("button", { name: "Continuar" }).click();
  assert.match(await page.locator("#quiz-error").innerText(), /Escolha/);
  await page.getByRole("radio", { name: "Outra resposta" }).check();
  await page.getByRole("button", { name: "Continuar" }).click();
  assert.equal(await page.locator("#custom").getAttribute("aria-invalid"), "true");
  await page.setViewportSize({ width: 390, height: 920 });
  await capture("editorial-custom-answer-error-mobile", true);
  await page.getByLabel("Sua resposta").fill("Praça & jardim");
  await page.getByRole("button", { name: "Continuar" }).click();
  assert.match(await page.locator("h1").innerText(), /próximo ano/);
  await page.getByRole("button", { name: "Voltar" }).click();
  assert.equal(await page.getByLabel("Sua resposta").inputValue(), "Praça & jardim");
  await capture("editorial-custom-answer-mobile", true);
  await page.getByRole("button", { name: "Continuar" }).click();
  for (let step = 2; step <= 6; step++) {
    await page.getByRole("radio").first().check();
    await page.getByRole("button", { name: step === 6 ? "Ver resultado" : "Continuar" }).click();
  }
  await page.getByRole("heading", { name: "Que haja espaço para recomeçar." }).waitFor();
  assert.equal(await page.locator(".result-hero .number").count(), 6);
  assert.equal(await page.getByText("Praça & jardim").count(), 0);
  assert.ok(await page.locator(".result-hero").evaluate((item) => parseFloat(getComputedStyle(item).animationDuration) < .001));
  await page.getByRole("button", { name: "Compartilhar" }).click();
  assert.equal(await page.locator("dialog").isVisible(), true);
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("dialog").isVisible(), false);
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("link", { name: "Baixar cartão de exemplo" }).click(),
  ]);
  assert.equal(download.suggestedFilename(), "eisena-cartao.svg");

  await open("editorial", "jogos", 390);
  assert.equal(await page.getByText("Sua lista está vazia").isVisible(), true);
  await capture("editorial-games-empty-mobile", true);
  await page.getByRole("link", { name: "Montar o primeiro jogo" }).click();
  await page.getByRole("button", { name: "Adicionar à lista" }).click();
  assert.match(await page.locator("#builder-error").innerText(), /Escolha seis/);
  for (const value of ["04", "12", "21", "35", "46", "58"]) {
    await page.getByRole("button", { name: "Dezena " + value, exact: true }).click();
  }
  await page.getByRole("button", { name: "Dezena 60", exact: true }).click();
  assert.match(await page.locator("#grid-error").innerText(), /Já há seis/);
  assert.equal(await page.getByRole("button", { name: "Dezena 04" }).getAttribute("aria-pressed"), "true");
  await capture("editorial-builder-mobile", true);
  await page.setViewportSize({ width: 1440, height: 1050 });
  await capture("editorial-builder-desktop", true);
  await page.getByRole("button", { name: "Adicionar à lista" }).click();
  await page.getByRole("heading", { name: "Meus jogos" }).waitFor();
  assert.match(await page.locator(".money").innerText(), /8,00/);
  await page.getByLabel("Limite pessoal").fill("5");
  await page.getByRole("heading", { name: "Resumo" }).click();
  assert.match(await page.locator("#limit-note").innerText(), /acima/);
  await capture("editorial-games-filled-desktop", true);
  await page.getByRole("button", { name: "Editar jogo 01" }).click();
  await page.getByRole("button", { name: "Dezena 04" }).click();
  await page.getByRole("button", { name: "Dezena 05" }).click();
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  await page.getByRole("heading", { name: "Meus jogos" }).waitFor();
  assert.equal(await page.locator(".game .number").first().innerText(), "05");
  await page.getByRole("button", { name: "Excluir jogo 01" }).click();
  await capture("editorial-delete-dialog-desktop");
  await page.locator("dialog").getByRole("button", { name: "Excluir jogo", exact: true }).click();
  assert.equal(await page.getByText("Sua lista está vazia").isVisible(), true);

  await open("editorial", "calculadora");
  await page.getByLabel("Quantidade de jogos").fill("0");
  await page.getByRole("button", { name: "Simular" }).click();
  assert.match(await page.locator("#calc-error").innerText(), /Informe de 1 a 20/);
  await capture("editorial-calculator-error-desktop");
  await page.getByLabel("Quantidade de jogos").fill("3");
  await page.getByLabel("Limite pessoal").fill("20");
  await page.getByRole("button", { name: "Simular" }).click();
  assert.match(await page.locator("#calc-total").innerText(), /24,00/);
  assert.match(await page.locator("#calc-message").innerText(), /passa do limite/);

  for (const [route, name] of [
    ["sistema", "editorial-design-system"], ["cartoes", "editorial-card-formats"], ["pdf", "editorial-pdf-a4"],
    ["conferencia", "editorial-unavailable-results"], ["quiz", "editorial-quiz-welcome"],
  ]) {
    await open("editorial", route);
    await capture(name, true);
  }

  await open("editorial", "pergunta", 320);
  await page.addStyleTag({ content: "html { font-size: 200%; }" });
  await layout("quiz mobile com fonte-base ampliada a 200%");
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  console.log(layouts + " combinações de tela/largura verificadas, " + captures + " capturas.");
  console.log("Fluxos: navegação, foco, quiz, resposta livre, resultado, diálogo, download, montagem, edição, exclusão e calculadora.");
  console.log("Nenhum erro de página, recurso malsucedido ou solicitação externa observado.");
}

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    chromiumSandbox: false,
  });
  try {
    await run(browser);
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
