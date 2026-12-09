import { addAuditStyles } from "./audit-styles";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { groupKey } from "../../src/features/complementary/group-repository";
import { gamesKey } from "../../src/features/games/repository";
import { themeKey } from "../../src/features/theme/preference";

const viewports = [
  [320, 568],
  [360, 640],
  [375, 667],
  [390, 844],
  [414, 896],
  [430, 932],
  [480, 800],
  [600, 360],
  [768, 1024],
  [820, 1180],
  [1024, 650],
  [1280, 720],
  [1440, 900],
  [1920, 1080],
  [2560, 1080],
  [3440, 1440],
] as const;
const routes = [
  ["/", "/sobre/", "/privacidade/", "/termos/"],
  ["/jogo-responsavel/", "/montar-jogos/", "/meus-jogos/", "/calculadora/"],
  ["/quiz/", "/gerador/", "/bolao/", "/resultados/"],
] as const;

const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const evidence = process.env.EISENA_A11Y_EVIDENCE_DIR;
const simple = {
  id: "1".repeat(32),
  origin: "manual",
  numbers: [11, 12, 13, 14, 15, 16],
  ruleVersion: "mega-sena-v1",
  createdAt: "2026-12-08T15:00:00.000Z",
};
const maximum = {
  ...simple,
  id: "2".repeat(32),
  numbers: Array.from({ length: 20 }, (_, i) => i + 1),
};
const quiz = {
  ...simple,
  id: "3".repeat(32),
  origin: "quiz",
  numbers: [2, 4, 6, 8, 10, 12],
  quizAlgorithmVersion: "eisena-quiz-v1",
};
const random = {
  ...simple,
  id: "4".repeat(32),
  origin: "random",
  numbers: [21, 22, 23, 24, 25, 26],
};

async function seed(page: Page, theme: "light" | "green" = "light") {
  await page.addInitScript(
    ({ gamesKey, themeKey, theme, games }) => {
      localStorage.setItem(
        themeKey,
        JSON.stringify({ version: 1, value: theme }),
      );
      localStorage.setItem(
        gamesKey,
        JSON.stringify({ version: 1, value: { spendingLimit: 50_000, games } }),
      );
    },
    { gamesKey, themeKey, theme, games: [simple, maximum, quiz, random] },
  );
}

async function open(page: Page, route: string) {
  const response = await page.goto(route);
  expect(response?.ok()).toBe(true);
  if (route === "/quiz/")
    await expect(page.getByRole("progressbar")).toBeVisible();
  if (route === "/montar-jogos/")
    await expect(page.getByRole("button", { name: "Dezena 01" })).toBeVisible();
  if (route === "/meus-jogos/")
    await expect(
      page.getByRole("heading", { name: "Combinações locais" }),
    ).toBeVisible();
  if (route === "/bolao/")
    await expect(
      page.getByRole("heading", { name: "Organização local" }),
    ).toBeVisible();
  await expect(page.getByRole("button", { name: "Tema verde" })).toBeVisible();
  await expect(
    page.getByRole("link", { name: /Meus jogos 4 jogos locais/ }),
  ).toBeVisible();
}

async function ax(page: Page, name: string) {
  const result = await new AxeBuilder({ page }).withTags(tags).analyze();
  expect(result.violations, name).toEqual([]);
  if (evidence) {
    await mkdir(evidence, { recursive: true });
    await writeFile(
      join(evidence, `axe-${name}.json`),
      JSON.stringify(
        {
          engine: result.testEngine,
          rulesPassed: result.passes.map(({ id }) => id),
          incomplete: result.incomplete.map(({ id, nodes }) => ({
            id,
            nodes: nodes.map(({ target, failureSummary }) => ({
              target,
              failureSummary,
            })),
          })),
          violations: result.violations,
        },
        null,
        2,
      ),
    );
  }
}

async function screenshot(page: Page, name: string) {
  if (!evidence) return;
  await mkdir(evidence, { recursive: true });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: join(evidence, name + ".png"),
    fullPage: true,
    animations: "disabled",
  });
}

function noHorizontalScroll(page: Page, state: string) {
  return expect
    .poll(
      () =>
        page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      { message: state },
    )
    .toBeLessThanOrEqual(0);
}

for (const theme of ["light", "green"] as const) {
  for (const [index, batch] of routes.entries()) {
    test(`audita semântica, axe e matriz responsiva ${index + 1} em ${theme}`, async ({
      page,
    }) => {
      test.setTimeout(45_000);
      await seed(page, theme);
      await page.emulateMedia({ reducedMotion: "reduce" });
      for (const route of batch) {
        await page.setViewportSize({ width: 390, height: 844 });
        await open(page, route);
        await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
        await expect(page.locator("html")).toHaveAttribute(
          "data-appearance",
          theme,
        );
        await expect(page).toHaveTitle(/EiSena$/);
        for (const role of ["banner", "main", "contentinfo"] as const)
          await expect(page.getByRole(role)).toHaveCount(1);
        await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
        expect(
          await page
            .locator("[tabindex]")
            .evaluateAll((nodes) =>
              nodes.some((node) => Number(node.getAttribute("tabindex")) > 0),
            ),
        ).toBe(false);
        if (route === "/") {
          await expect(page.locator(".tool-card").first()).toHaveCSS(
            "transition-duration",
            "0s",
          );
        }
        const pageId = route.replaceAll("/", "") || "home";
        await ax(page, `${theme}-${pageId}`);
        if (
          (theme === "light" &&
            ["/", "/montar-jogos/", "/quiz/"].includes(route)) ||
          (theme === "green" &&
            ["/calculadora/", "/resultados/"].includes(route))
        ) {
          await screenshot(page, `${pageId}-390-${theme}`);
        }
        for (const [width, height] of viewports) {
          await page.setViewportSize({ width, height });
          await noHorizontalScroll(
            page,
            `${route} · ${width}×${height} · ${theme}`,
          );
          if ([2560, 3440].includes(width)) {
            const box = (await page.getByRole("main").boundingBox())!;
            expect(box.width).toBeLessThanOrEqual(1040);
            expect(
              Math.abs(box.x - (width - box.x - box.width)),
            ).toBeLessThanOrEqual(1);
          }
          if (
            (theme === "light" && route === "/meus-jogos/" && width === 820) ||
            (theme === "green" && route === "/" && width === 3440) ||
            (theme === "green" && route === "/bolao/" && width === 1024)
          ) {
            await screenshot(page, `${pageId}-${width}-${theme}`);
          }
        }
        await page.setViewportSize({ width: 320, height: 568 });
        await addAuditStyles(
          page,
          `
          html { font-size: 200%; }
          * { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important; }
          p { margin-block-end: 2em !important; }
        `,
        );
        await noHorizontalScroll(
          page,
          `${route} · texto ampliado e espaçamento · ${theme}`,
        );
      }
    });
  }
}

test("aviso do tema fica no fluxo mesmo com a altura reduzida e texto ampliado", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 560 });
  await page.addInitScript((key) => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (name === key)
        throw new DOMException("Synthetic quota", "QuotaExceededError");
      write.call(this, name, value);
    };
  }, themeKey);
  await page.goto("/");
  await addAuditStyles(page, "html { font-size: 200%; }");
  const toggle = page.getByRole("button", { name: "Tema verde" });
  await toggle.focus();
  await toggle.press("Enter");
  await expect(toggle).toBeFocused();
  const warning = page
    .getByRole("status")
    .filter({ hasText: /Armazenamento indisponível/ });
  await expect(warning).toBeVisible();
  const status = (await warning.boundingBox())!;
  const title = (await page.getByRole("heading", { level: 1 }).boundingBox())!;
  expect(status.y + status.height).toBeLessThanOrEqual(title.y);
  await noHorizontalScroll(page, "aviso de tema com texto a 200%");
  await screenshot(page, "depois-tema");
});

test("confere coincidências com teclado e as expõe também como texto", async ({
  page,
}) => {
  await seed(page);
  await page.setViewportSize({ width: 1280, height: 720 });
  await open(page, "/resultados/");
  const submit = page.getByRole("button", { name: "Conferir registros" });
  await submit.press("Enter");
  await expect(page.getByRole("textbox", { name: "Dezena 1" })).toBeFocused();
  await expect(page.getByRole("alert")).toHaveText("Preencha as seis dezenas.");
  await ax(page, "conferencia-invalida");
  await screenshot(page, "conferencia-invalida");

  for (const [index, number] of [1, 5, 7, 12, 13, 20].entries()) {
    const field = page.getByRole("textbox", { name: `Dezena ${index + 1}` });
    await expect(field).toBeFocused();
    await field.pressSequentially(String(number));
    await page.keyboard.press("Tab");
  }
  await expect(submit).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("heading", { name: "Coincidências em Meus jogos" }),
  ).toBeFocused();
  await expect(page.getByText("6 dezenas coincidentes.")).toBeVisible();
  await expect(page.getByText("2 dezenas coincidentes.")).toBeVisible();
  await expect(
    page.getByText("Dezenas coincidentes: 01, 05, 07, 12, 13, 20."),
  ).toBeVisible();
  await ax(page, "coincidencias-luz");
  await screenshot(page, "conferencia-coincidencias");
});

test("limite inválido e remoção devolvem foco ao campo monetário", async ({
  page,
}) => {
  await seed(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, "/calculadora/");
  const input = page.getByRole("textbox", { name: /Novo limite pessoal/ });
  await expect(input).toHaveAttribute("inputmode", "decimal");
  await input.fill("2,001");
  await page.getByRole("button", { name: "Salvar limite" }).press("Enter");
  await expect(input).toBeFocused();
  await expect(input).toHaveAccessibleDescription(
    /Informe um valor válido em reais/,
  );
  await screenshot(page, "limite-invalido");
  await ax(page, "limite-invalido");
  await page.getByRole("button", { name: "Remover limite" }).press("Enter");
  await expect(page.getByText("Limite removido.")).toBeVisible();
  await expect(input).toBeFocused();
  await screenshot(page, "depois-limite");
});

test("download por teclado preserva foco e o modal cancela e devolve o foco", async ({
  page,
}) => {
  await seed(page, "green");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/render-pdf*.js", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    await route.continue();
  });
  await open(page, "/meus-jogos/");
  const button = page.getByRole("button", { name: "Baixar PDF de todas (4)" });
  const downloading = page.waitForEvent("download");
  await button.press("Enter");
  await expect(page.getByText("Preparando o PDF…")).toBeVisible();
  await expect(button).toBeFocused();
  await expect(button).toHaveAttribute("aria-disabled", "true");
  await screenshot(page, "depois-pdf");
  const file = await downloading;
  expect(file.suggestedFilename()).toMatch(/^eisena-combinacoes-/);
  expect(await file.failure()).toBeNull();
  await expect(button).toBeFocused();

  const removeOne = page.getByRole("button", { name: "Excluir combinação 1" });
  await removeOne.press("Enter");
  const individual = page.getByRole("dialog", {
    name: "Excluir combinação 1?",
  });
  await expect(
    individual.getByRole("button", { name: "Cancelar" }),
  ).toBeFocused();
  await expect(individual.getByRole("listitem")).toHaveText([
    "11",
    "12",
    "13",
    "14",
    "15",
    "16",
  ]);
  await screenshot(page, "depois-exclusao-individual");
  await ax(page, "dialogo-individual-verde");
  await page.keyboard.press("Escape");
  await expect(removeOne).toBeFocused();
  await expect(
    page.getByRole("link", { name: /Meus jogos 4 jogos locais/ }),
  ).toBeVisible();

  const openDialog = page.getByRole("button", { name: "Excluir todas" });
  await openDialog.press("Enter");
  const dialog = page.getByRole("dialog", {
    name: "Excluir todas as combinações?",
  });
  await expect(dialog).toBeVisible();
  const cancel = dialog.getByRole("button", { name: "Cancelar" });
  const confirm = dialog.getByRole("button", { name: "Confirmar exclusão" });
  await expect(cancel).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(confirm).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(cancel).toBeFocused();
  await screenshot(page, "dialogo-teclado");
  await ax(page, "dialogo-verde");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(openDialog).toBeFocused();
  await expect(
    page.getByRole("link", { name: /Meus jogos 4 jogos locais/ }),
  ).toBeVisible();
  await removeOne.press("Enter");
  await individual
    .getByRole("button", { name: "Confirmar exclusão" })
    .press("Enter");
  await expect(
    page.getByRole("heading", { name: "Combinações locais" }),
  ).toBeFocused();
  await expect(
    page.getByRole("link", { name: /Meus jogos 3 jogos locais/ }),
  ).toBeVisible();
});

async function finishQuiz(page: Page) {
  for (let index = 1; index <= 6; index++) {
    await expect(
      page.getByRole("progressbar", { name: `Pergunta ${index} de 6` }),
    ).toBeVisible();
    await page.getByRole("radio").first().check();
    await page
      .getByRole("button", {
        name: index === 6 ? "Ver resultado" : "Continuar",
      })
      .click();
  }
}

test("salvar durante espera pelo armazenamento preserva foco e ignora repetição", async ({
  page,
}) => {
  await seed(page);
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ["/montar-jogos/", "/gerador/", "/quiz/", "/bolao/"]) {
    await open(page, route);
    for (const number of route === "/montar-jogos/"
      ? ["01", "02", "03", "04", "05", "06"]
      : []) {
      await page.getByRole("button", { name: `Dezena ${number}` }).click();
    }
    if (route === "/gerador/")
      await page.getByRole("button", { name: "Gerar combinação" }).click();
    if (route === "/quiz/") await finishQuiz(page);
    if (route === "/bolao/") await page.getByRole("checkbox").first().check();

    const group = route === "/bolao/";
    const key = group ? groupKey : gamesKey;
    await page.evaluate(
      (key) =>
        new Promise<void>((ready) => {
          void navigator.locks.request(
            key,
            () =>
              new Promise<void>((release) => {
                window.addEventListener("release-test-lock", () => release(), {
                  once: true,
                });
                ready();
              }),
          );
        }),
      key,
    );
    const save = page.getByRole("button", {
      name: group ? "Salvar organização" : "Adicionar à lista",
      exact: true,
    });
    await save.press("Enter");
    const pending = page.getByRole("button", {
      name: route === "/montar-jogos/" ? "Adicionar à lista" : "Salvando…",
      exact: true,
    });
    await expect(pending).toHaveAttribute("aria-disabled", "true");
    await expect(pending).toBeFocused();
    await page.keyboard.press("Enter");
    expect(
      await page.evaluate(
        async (key) =>
          (await navigator.locks.query()).pending?.filter(
            ({ name }) => name === key,
          ).length,
        key,
      ),
    ).toBe(1);
    if (route === "/montar-jogos/") {
      await page.screenshot({
        path: evidence
          ? join(evidence, "depois-montagem-pendente.png")
          : undefined,
      });
    }
    await page.evaluate(() =>
      window.dispatchEvent(new Event("release-test-lock")),
    );
    await expect(
      page.getByText(
        group
          ? "Organização salva neste navegador."
          : "Combinação salva em Meus jogos.",
        { exact: true },
      ),
    ).toBeVisible();
    await expect(save).toBeFocused();
  }
});

test("quiz com janela curta mantém entrada, resultado, cartão e cópia acessíveis", async ({
  page,
}) => {
  await seed(page, "green");
  await page.setViewportSize({ width: 390, height: 380 });
  await open(page, "/quiz/");
  await page.getByRole("radio", { name: "Outra resposta" }).check();
  const custom = page.getByRole("textbox", { name: "Sua resposta" });
  await custom.click();
  await expect(custom).toBeInViewport();
  await expect(custom).toBeFocused();
  await custom.fill("café de teste");
  await screenshot(page, "quiz-janela-reduzida");
  await custom.fill("");
  await page.getByRole("button", { name: "Continuar" }).press("Enter");
  await expect(custom).toBeFocused();
  await screenshot(page, "quiz-erro-campo");
  await ax(page, "quiz-erro-verde");
  await finishQuiz(page);
  const summary = page.getByRole("heading", {
    name: "Sua combinação personalizada",
  });
  await expect(summary).toBeFocused();
  await screenshot(page, "quiz-resultado-verde");
  const trigger = page.getByRole("button", { name: "Criar cartão" });
  await trigger.press("Enter");
  await expect(
    page.getByRole("heading", { name: "Cartão digital" }),
  ).toBeFocused();
  const format = page.getByLabel("Formato", { exact: true });
  await format.selectOption("vertical");
  await page.setViewportSize({ width: 320, height: 620 });
  await addAuditStyles(page, "html { font-size:200%; }");
  await expect(format).toHaveAccessibleDescription("Vertical · 1080 × 1920 px");
  const dimensions = page.getByText("Vertical · 1080 × 1920 px", {
    exact: true,
  });
  await expect(dimensions).toBeVisible();
  await noHorizontalScroll(page, "cartão vertical com texto a 200%");
  await dimensions.scrollIntoViewIfNeeded();
  await screenshot(page, "depois-cartao");
  await ax(page, "cartao-verde");
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: () => new Promise((resolve) => setTimeout(resolve, 200)),
      },
    });
  });
  const copy = page.getByRole("button", { name: "Copiar resumo" });
  await copy.press("Enter");
  await expect(copy).toBeFocused();
  await expect(page.getByText("Resumo copiado.")).toBeVisible();
  await expect(copy).toBeFocused();
  await screenshot(page, "depois-copia");
  await page.getByRole("button", { name: "Fechar cartão" }).press("Enter");
  await expect(trigger).toBeFocused();
});

test("campos focados continuam acessíveis na simulação de teclado virtual", async ({
  page,
}) => {
  await seed(page, "green");
  await page.setViewportSize({ width: 390, height: 350 });
  for (const [route, name, mode, value] of [
    ["/bolao/", /Nome do grupo/, null, "Equipe teste"],
    ["/bolao/", /Quantidade de participantes/, "numeric", "3"],
    ["/resultados/", /^Dezena 6$/, "numeric", "42"],
    ["/meus-jogos/", /Novo limite pessoal/, "decimal", "12,50"],
  ] as const) {
    await open(page, route);
    const field = page.getByRole("textbox", { name });
    if (mode) await expect(field).toHaveAttribute("inputmode", mode);
    await field.click();
    await field.fill(value);
    await expect(field).toBeFocused();
    await expect(field).toBeInViewport();
    await noHorizontalScroll(page, `janela curta ${route}`);
    if (route === "/resultados/")
      await screenshot(page, "resultado-janela-reduzida");
  }
});

test("lista mostra as origens e prioriza a montagem quando fica vazia", async ({
  page,
}) => {
  await seed(page, "green");
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, "/meus-jogos/");

  const rows = page.locator(".game-list > li");
  await expect(rows.nth(0)).toContainText("6 dezenas · Manual");
  await expect(rows.nth(1)).toContainText("20 dezenas · Manual");
  await expect(rows.nth(2)).toContainText("6 dezenas · Quiz");
  await expect(rows.nth(3)).toContainText("6 dezenas · Aleatória");
  await page.getByRole("button", { name: "Excluir todas" }).press("Enter");
  await page
    .getByRole("dialog", { name: "Excluir todas as combinações?" })
    .getByRole("button", { name: "Confirmar exclusão" })
    .press("Enter");
  const empty = page.getByText("Sua lista está vazia.");
  const create = page.getByRole("link", { name: "Montar combinação" });
  const exportHeading = page.getByRole("heading", { name: "Exportar em PDF" });
  await expect(empty).toBeVisible();
  expect((await create.boundingBox())!.y).toBeLessThan(
    (await exportHeading.boundingBox())!.y,
  );
});

test("confere seis dezenas em duas linhas de três com alvos de toque", async ({
  page,
}) => {
  await seed(page, "green");
  await open(page, "/resultados/");
  const fields = page.getByRole("textbox", { name: /^Dezena [1-6]$/ });
  for (const width of [320, 430, 1024]) {
    await page.setViewportSize({ width, height: 844 });
    const rows = await fields.evaluateAll((inputs) =>
      inputs.map((input) => {
        const box = input.getBoundingClientRect();
        return { top: box.top, width: box.width, height: box.height };
      }),
    );
    expect(rows).toHaveLength(6);
    expect(rows.slice(0, 3).every(({ top }) => top === rows[0]?.top)).toBe(
      true,
    );
    expect(rows.slice(3).every(({ top }) => top === rows[3]?.top)).toBe(true);
    expect(rows[3]!.top).toBeGreaterThan(rows[0]!.top);
    expect(rows.every(({ width, height }) => width >= 44 && height >= 44)).toBe(
      true,
    );
  }
});
