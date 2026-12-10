import { addAuditStyles } from "./audit-styles";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import type { Game } from "../../src/domain/games";
import { quizAlgorithm } from "../../src/domain/quiz/contract";
import { groupKey } from "../../src/features/complementary/group-repository";
import { gamesKey } from "../../src/features/games/repository";
import { themeKey } from "../../src/features/theme/preference";

const widths = [320, 360, 390, 430, 768, 1024, 1440, 1920, 2560, 3440];
const example: Game = {
  id: "1".repeat(32),
  numbers: [1, 2, 3, 4, 5, 6],
  origin: "manual",
  ruleVersion: "mega-sena-v1",
  createdAt: "2026-12-08T15:00:00.000Z",
};
const quiz: Game = {
  ...example,
  id: "2".repeat(32),
  numbers: [41, 42, 43, 44, 45, 46],
  origin: "quiz",
  quizAlgorithmVersion: quizAlgorithm,
};
const maximum: Game = {
  ...example,
  id: "3".repeat(32),
  numbers: Array.from({ length: 20 }, (_, index) => index + 1),
};
const games = [example, quiz, maximum];
const storageValue = (records: readonly Game[] = games) =>
  JSON.stringify({
    version: 1,
    value: { games: records, spendingLimit: 50_000 },
  });
const result = ["20", "5", "01", "12", "7", "13"];
const heading = (page: Page, title: string) =>
  page.getByRole("heading", { name: title, exact: true });
const generator = (page: Page) =>
  page.getByRole("button", { name: "Gerar combinação" });
const check = (page: Page) =>
  page.getByRole("button", { name: "Conferir registros" });
const saveGroup = (page: Page) =>
  page.getByRole("button", { name: "Salvar organização" });
const numberField = (page: Page, index: number) =>
  page.getByRole("textbox", { name: `Dezena ${index + 1}`, exact: true });

async function capture(page: Page, name: string) {
  const directory = process.env.EISENA_COMPLEMENTARY_EVIDENCE_DIR;
  if (!directory) return;
  await mkdir(directory, { recursive: true });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: join(directory, name + ".png"),
    fullPage: true,
    animations: "disabled",
  });
}

async function seed(
  page: Page,
  options: {
    records?: readonly Game[];
    theme?: "light" | "green";
    group?: string;
  } = {},
) {
  const { records, theme, group } = options;
  await page.addInitScript(
    ({ gamesKey, themeKey, groupKey, raw, theme, group }) => {
      if (raw && localStorage.getItem(gamesKey) === null)
        localStorage.setItem(gamesKey, raw);
      if (theme && localStorage.getItem(themeKey) === null)
        localStorage.setItem(
          themeKey,
          JSON.stringify({ version: 1, value: theme }),
        );
      if (group && localStorage.getItem(groupKey) === null)
        localStorage.setItem(groupKey, group);
    },
    {
      gamesKey,
      themeKey,
      groupKey,
      raw: records && storageValue(records),
      theme,
      group,
    },
  );
}

async function controlledEntropy(page: Page, failInitially = false) {
  await page.addInitScript((fail) => {
    const next = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = <T extends ArrayBufferView<ArrayBuffer>>(
      values: T,
    ): T => {
      if (values instanceof Uint32Array && values.length === 1) {
        if (fail && !document.documentElement.dataset.recoverEntropy)
          throw new Error("Synthetic entropy failure");
        values[0] = 0;
      } else {
        next(values);
      }
      return values;
    };
  }, failInitially);
}

async function fillResult(page: Page, fields: readonly string[] = result) {
  for (const [index, value] of fields.entries())
    await numberField(page, index).fill(value);
}

test("disponibiliza as três ferramentas pela home", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await capture(page, "01-home-ferramentas");
  for (const [label, path, title] of [
    ["Combinação aleatória", "gerador", "Gerar uma combinação"],
    ["Organizador em grupo", "bolao", "Organização local"],
    ["Conferência de resultados", "resultados", "Informar resultado"],
  ] as const) {
    await page.getByRole("link", { name: new RegExp(label) }).click();
    await expect(page).toHaveURL(new RegExp("/" + path + "/$"));
    await expect(heading(page, title)).toBeVisible();
    await expect(page.getByText("Ferramenta em preparação.")).toHaveCount(0);
    await page.getByRole("link", { name: "EiSena", exact: true }).click();
  }
});

test("sorteia seis dezenas, salva por escolha e sinaliza duplicidade", async ({
  page,
}) => {
  await seed(page, { records: games });
  await controlledEntropy(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/gerador/");
  await expect(heading(page, "Gerar uma combinação")).toBeVisible();
  await capture(page, "02-gerador-inicial");
  await generator(page).focus();
  await page.keyboard.press("Enter");
  await expect(heading(page, "Sua combinação aleatória")).toBeFocused();
  const numbers = page
    .getByRole("list", { name: "Dezenas da combinação" })
    .getByRole("listitem");
  await expect(numbers).toHaveText(["01", "56", "57", "58", "59", "60"]);
  const read = () =>
    page.evaluate((key) => localStorage.getItem(key), gamesKey);
  expect(await read()).toBe(storageValue());
  await capture(page, "03-gerador-dezenas");
  await page.getByRole("button", { name: "Adicionar à lista" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Combinação salva" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /Meus jogos 4 jogos locais/ }),
  ).toBeVisible();
  const record = JSON.parse((await read())!);
  expect(record.value.games).toHaveLength(4);
  expect(record.value.games[3]).toMatchObject({
    origin: "random",
    numbers: [1, 56, 57, 58, 59, 60],
  });
  expect(record.value.spendingLimit).toBe(50_000);
  await generator(page).click();
  await page.getByRole("button", { name: "Adicionar à lista" }).click();
  await expect(page.getByRole("alert")).toHaveText(/já está em Meus jogos/);
  await expect(numbers).toHaveCount(6);
  await capture(page, "04-gerador-duplicado");
});

test("trata falta de entropia e gravação com quota sem perder as dezenas", async ({
  page,
}) => {
  await seed(page, { records: games, theme: "green" });
  await controlledEntropy(page, true);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/gerador/");
  await generator(page).click();
  await expect(page.getByRole("alert")).toHaveText(/Não foi possível sortear/);
  await expect(
    page.getByRole("button", { name: "Adicionar à lista" }),
  ).toHaveCount(0);
  await capture(page, "05-gerador-entropia");
  await page.evaluate((key) => {
    document.documentElement.dataset.recoverEntropy = "yes";
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (name === key)
        throw new DOMException("Synthetic quota", "QuotaExceededError");
      write.call(this, name, value);
    };
  }, gamesKey);
  await generator(page).click();
  await page.getByRole("button", { name: "Adicionar à lista" }).click();
  await expect(page.getByRole("alert")).toHaveText(/alteração não foi salva/);
  await expect(
    page
      .getByRole("list", { name: "Dezenas da combinação" })
      .getByRole("listitem"),
  ).toHaveCount(6);
  expect(
    await page.evaluate((key) => localStorage.getItem(key), gamesKey),
  ).toBe(storageValue());
});

test("organizador vazio orienta a adicionar combinações", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/bolao/");
  await expect(page.getByText("Sua lista de jogos está vazia.")).toBeVisible();
  await expect(
    page.getByText("Selecione combinações para ver a divisão."),
  ).toBeVisible();
  await capture(page, "06-grupo-vazio");
  await saveGroup(page).click();
  await expect(page.getByRole("alert")).toHaveText(
    /Selecione ao menos uma combinação/,
  );
});

test("guarda grupo, divide centavos e trata edições e exclusões dos registros de origem", async ({
  page,
  context,
}) => {
  await seed(page, { records: games, theme: "green" });
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/bolao/");
  await page
    .getByRole("textbox", { name: "Nome do grupo (opcional)" })
    .fill("Grupo exemplo");
  const participants = page.getByRole("textbox", {
    name: "Quantidade de participantes",
  });
  await participants.fill("0");
  await saveGroup(page).click();
  await expect(participants).toBeFocused();
  await expect(page.getByRole("alert")).toHaveText(/inteira e positiva/);
  await participants.fill("4");
  for (const name of ["Combinação 1", "Combinação 2"])
    await page.getByRole("checkbox", { name }).check();
  await expect(
    page.getByText(/R\$\s*3,00 por participante \(4\)/),
  ).toBeVisible();
  await saveGroup(page).click();
  await expect(page.getByRole("status")).toHaveText(
    "Organização salva neste navegador.",
  );
  await capture(page, "07-grupo-salvo");
  await page.reload();
  await expect(
    page.getByRole("textbox", { name: "Nome do grupo (opcional)" }),
  ).toHaveValue("Grupo exemplo");
  await expect(
    page.getByRole("checkbox", { name: "Combinação 2" }),
  ).toBeChecked();
  await expect(participants).toHaveValue("4");
  await page.setViewportSize({ width: 390, height: 844 });
  await participants.fill("7");
  await expect(page.getByText(/4 × R\$\s*1,71 e 3 × R\$\s*1,72/)).toBeVisible();
  await expect(page.getByText(/3 centavos residuais/)).toBeVisible();
  await capture(page, "08-grupo-centavos-residuais");
  await saveGroup(page).click();
  await expect(page.getByRole("status")).toHaveText(
    "Organização salva neste navegador.",
  );

  const second = await context.newPage();
  await second.goto("/meus-jogos/");
  const edited = [{ ...example, numbers: [1, 2, 3, 4, 5, 6, 7] }, maximum];
  await second.evaluate(({ key, raw }) => localStorage.setItem(key, raw), {
    key: gamesKey,
    raw: storageValue(edited),
  });
  await expect(page.getByText(/Alterada em Meus jogos/)).toBeVisible();
  await expect(page.getByText(/Removido de Meus jogos/)).toBeVisible();
  await expect(page.locator(".group-total .money")).toHaveText(/R\$\s*12,00/);
  await page.setViewportSize({ width: 1440, height: 960 });
  await capture(page, "09-grupo-origem-alterada");
  await page
    .getByRole("button", { name: "Atualizar dezenas da combinação 1 no grupo" })
    .click();
  await expect(
    page.getByRole("checkbox", { name: "Combinação 1" }),
  ).toBeFocused();
  await expect(page.locator(".group-total .money")).toHaveText(/R\$\s*48,00/);
  await saveGroup(page).click();
  await expect(page.getByRole("status")).toHaveText(
    "Organização salva neste navegador.",
  );
  await page.getByRole("button", { name: "Remover organização" }).click();
  await expect(
    page.getByRole("dialog", { name: "Remover esta organização?" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Confirmar remoção" }).click();
  await expect(page.getByRole("status")).toHaveText("Organização removida.");
  await expect(heading(page, "Organização local")).toBeFocused();
  expect(
    await page.evaluate(
      (key) => JSON.parse(localStorage.getItem(key)!),
      groupKey,
    ),
  ).toEqual({ version: 1, value: null });
  expect(
    await page.evaluate((key) => localStorage.getItem(key), gamesKey),
  ).toBe(storageValue(edited));
});

test("recusa envelope incompatível do grupo sem sobrescrever dados", async ({
  page,
}) => {
  const raw = '{"version":2,"value":{"preservar":true}}';
  await seed(page, { records: games, group: raw });
  await page.goto("/bolao/");
  await expect(page.getByRole("alert")).toHaveText(/versão incompatível/);
  await expect(saveGroup(page)).toHaveCount(0);
  expect(
    await page.evaluate((key) => localStorage.getItem(key), groupKey),
  ).toBe(raw);
});

test("exibe falha de escrita do grupo sem confirmar gravação", async ({
  page,
}) => {
  await seed(page, { records: games });
  await page.goto("/bolao/");
  await page.getByRole("checkbox", { name: "Combinação 1" }).check();
  await page.evaluate((key) => {
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (name === key)
        throw new DOMException("Synthetic quota", "QuotaExceededError");
      set.call(this, name, value);
    };
  }, groupKey);
  await saveGroup(page).click();
  await expect(page.getByRole("alert")).toHaveText(/não conseguiu salvar/);
  await expect(
    page.getByRole("checkbox", { name: "Combinação 1" }),
  ).toBeChecked();
  expect(
    await page.evaluate((key) => localStorage.getItem(key), groupKey),
  ).toBeNull();
});

test("confere resultado manual, identifica coincidências e limpa dados inválidos", async ({
  page,
}) => {
  await seed(page, { records: games, theme: "green" });
  await page.setViewportSize({ width: 390, height: 844 });
  const requests: string[] = [];
  page.on("request", (request) =>
    requests.push(`${request.method()} ${request.url()}`),
  );
  await page.goto("/resultados/");
  await expect(heading(page, "Informar resultado")).toBeVisible();
  await capture(page, "10-conferencia-manual");
  await check(page).click();
  await expect(numberField(page, 0)).toBeFocused();
  await expect(page.getByRole("alert")).toHaveText("Preencha as seis dezenas.");
  await fillResult(page, ["01", "1", "3", "4", "5", "6"]);
  await check(page).click();
  await expect(numberField(page, 1)).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByRole("alert")).toHaveText(
    "Informe seis dezenas diferentes.",
  );
  await capture(page, "11-conferencia-invalida");
  await fillResult(page);
  await check(page).click();
  await expect(heading(page, "Coincidências em Meus jogos")).toBeFocused();
  await expect(
    page.getByText(/não verificado oficialmente pelo EiSena/),
  ).toBeVisible();
  await expect(
    page
      .getByRole("list", { name: "Resultado informado" })
      .getByRole("listitem"),
  ).toHaveText(["01", "05", "07", "12", "13", "20"]);
  await expect(page.getByText("Nenhuma dezena coincidente.")).toBeVisible();
  await expect(page.getByText("2 dezenas coincidentes.")).toBeVisible();
  await expect(page.getByText("6 dezenas coincidentes.")).toBeVisible();
  const maxRecord = page
    .locator(".game-entry")
    .filter({ has: heading(page, "Combinação 3 · Manual") });
  await expect(
    maxRecord
      .getByRole("list", { name: "Dezenas da combinação" })
      .getByRole("listitem"),
  ).toHaveCount(20);
  await expect(maxRecord.locator(".matched-number")).toHaveCount(6);
  await expect(maxRecord.locator(".matched-number").first()).toContainText("✓");
  await expect(
    maxRecord.getByText("Dezenas coincidentes: 01, 05, 07, 12, 13, 20."),
  ).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 960 });
  await capture(page, "12-conferencia-parcial-e-maxima");
  await numberField(page, 0).fill("61");
  await expect(
    page.getByRole("list", { name: "Resultado informado" }),
  ).toHaveCount(0);
  await check(page).click();
  await expect(page.getByRole("alert")).toHaveText(
    "Informe números inteiros de 01 a 60.",
  );
  await page.getByRole("button", { name: "Limpar resultado" }).click();
  await expect(numberField(page, 0)).toHaveValue("");
  await expect(numberField(page, 0)).toBeFocused();
  await page.reload();
  await expect(numberField(page, 1)).toHaveValue("");
  expect(
    await page.evaluate((key) => localStorage.getItem(key), gamesKey),
  ).toBe(storageValue());
  expect(
    requests.every((request) =>
      request.startsWith("GET http://127.0.0.1:4322/"),
    ),
  ).toBe(true);
});

for (const theme of ["light", "green"] as const) {
  test(`valida temas, teclado, reflow e axe das três ferramentas em ${theme}`, async ({
    page,
  }) => {
    await seed(page, { records: games });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/gerador/");
    if (theme === "green")
      await page.getByRole("button", { name: "Tema verde" }).click();
    await expect(page.locator("html")).toHaveAttribute(
      "data-appearance",
      theme,
    );
    await generator(page).click();
    await measureLayout(page, generator(page));
    if (theme === "green") await capture(page, "13-gerador-ultrawide");
    await assertAxeZoom(page);

    await page.goto("/bolao/");
    const choice = page.getByRole("checkbox", { name: "Combinação 3" });
    await choice.focus();
    await page.keyboard.press("Space");
    await expect(choice).toBeChecked();
    await measureLayout(page, saveGroup(page));
    if (theme === "green") await capture(page, "14-grupo-ultrawide");
    await assertAxeZoom(page);

    await page.goto("/resultados/");
    await fillResult(page);
    await check(page).click();
    await measureLayout(page, check(page));
    if (theme === "light") await capture(page, "15-conferencia-ultrawide");
    await assertAxeZoom(page);
  });
}

async function measureLayout(
  page: Page,
  control: ReturnType<Page["getByRole"]>,
) {
  for (const width of widths) {
    await page.setViewportSize({ width, height: width < 600 ? 844 : 1000 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      `overflow a ${width}px`,
    ).toBeLessThanOrEqual(width);
    expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
}

async function assertAxeZoom(page: Page) {
  await page.setViewportSize({ width: 320, height: 844 });
  await addAuditStyles(page, "html { font-size: 200%; }");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  const scan = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(scan.violations).toEqual([]);
}
