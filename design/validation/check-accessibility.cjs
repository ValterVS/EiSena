const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const address = process.env.PREVIEW_URL || "http://127.0.0.1:4173/index.html";
const axePath = process.env.AXE_BUNDLE || require.resolve("axe-core/axe.min.js");

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, chromiumSandbox: false });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 900 } });
    const routes = ["?galeria=arquivo", ...["editorial", "utility", "celebration"].flatMap(theme =>
      ["inicio", "pergunta", "resultado"].map(route => "?tema=" + theme + "#" + route)),
      ...["montar", "jogos", "calculadora", "sistema", "cartoes", "pdf"].map(route => "?tema=editorial#" + route)];
    let errors = 0;
    let incomplete = 0;
    for (const route of routes) {
      await page.goto(address + route);
      await page.addScriptTag({ path: axePath });
      const findings = await page.evaluate(async () => {
        await document.fonts.ready;
        const results = await axe.run({ runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] } });
        return { violations: results.violations.map(item => [item.id, item.nodes.map(node => node.target)]),
          incomplete: results.incomplete.map(item => [item.id, item.nodes.length]) };
      });
      errors += findings.violations.length;
      incomplete += findings.incomplete.reduce((sum, [, count]) => sum + count, 0);
      console.log(route || "Galeria", JSON.stringify(findings));
    }
    console.log(routes.length + " telas; " + errors + " violações automatizadas; " + incomplete + " itens inconclusivos.");
    process.exitCode = errors ? 1 : 0;
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
