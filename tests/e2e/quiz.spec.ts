import { addAuditStyles } from "./audit-styles";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { quizCatalog } from "../../src/content/quiz/catalog";
import { gamesKey } from "../../src/features/games/repository";
import vectors from "../fixtures/quiz-vectors.json" with { type: "json" };

const vector = vectors.find(({ name }) => name === "mistas")!;
const questionIds = vector.entries.map(([id]) => id!);
const payload = "CAFe\u0301";
const widths = [320, 360, 390, 430, 768, 1024, 1440, 1920, 2560, 3440];
const result = (page: Page) =>
  page.getByRole("heading", { name: "Sua combinação personalizada" });
const numbers = (page: Page) =>
  page
    .getByRole("list", { name: "Dezenas da combinação" })
    .getByRole("listitem");
const custom = (page: Page) =>
  page.getByRole("textbox", { name: "Sua resposta" });

async function capture(page: Page, name: string) {
  const directory = process.env.EISENA_QUIZ_EVIDENCE_DIR;
  if (!directory) return;
  await mkdir(directory, { recursive: true });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: join(directory, name + ".png"),
    fullPage: true,
    animations: "disabled",
  });
}

async function selectQuestions(
  page: Page,
  ids: readonly string[] = questionIds,
) {
  const available = quizCatalog.questions.map(({ id }) => id);
  const words = ids.map((id, step) => {
    const index = available.findIndex((candidate) => candidate === id);
    if (index < step) throw new Error("Invalid controlled quiz selection");
    [available[step], available[index]] = [available[index]!, available[step]!];
    return index - step;
  });
  await page.addInitScript((values) => {
    let index = 0;
    const read = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = <T extends ArrayBufferView<ArrayBuffer>>(
      array: T,
    ): T => {
      if (array instanceof Uint32Array && array.length === 1) {
        array[0] = values[index++ % values.length]!;
        return array;
      }
      read(array);
      return array;
    };
  }, words);
}

async function step(page: Page, index: number, id?: string) {
  await expect(
    page.getByRole("progressbar", { name: `Pergunta ${index + 1} de 6` }),
  ).toBeVisible();
  if (id)
    await expect(page.locator(".quiz-panel")).toHaveAttribute(
      "data-question-id",
      id,
    );
}

async function chooseFixture(page: Page, id: string) {
  const [, kind, value] = vector.entries.find(
    ([questionId]) => questionId === id,
  )!;
  if (kind === "custom") {
    await page.getByRole("radio", { name: "Outra resposta" }).check();
    await custom(page).fill(value!);
  } else {
    await page.locator(`input[type="radio"][value="${value}"]`).check();
  }
}

function submit(page: Page, index: number) {
  return page
    .getByRole("button", { name: index === 5 ? "Ver resultado" : "Continuar" })
    .click();
}

async function complete(page: Page, ids: readonly string[] = questionIds) {
  for (const [index, id] of ids.entries()) {
    await step(page, index, id);
    await chooseFixture(page, id);
    await submit(page, index);
  }
  await expect(result(page)).toBeVisible();
}

test("abre pela home, valida as respostas, preserva edições e salva por escolha", async ({
  page,
}) => {
  const requests: { url: string; data: string | null }[] = [];
  page.on("request", (request) =>
    requests.push({ url: request.url(), data: request.postData() }),
  );
  await selectQuestions(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await capture(page, "01-home-claro-mobile");
  await page.getByRole("link", { name: /Quiz personalizado/ }).click();
  await step(page, 0, questionIds[0]);
  await capture(page, "02-primeira-pergunta-claro-mobile");
  await submit(page, 0);
  await expect(page.getByRole("alert")).toHaveText(
    "Escolha uma alternativa para continuar.",
  );
  await expect(page.getByRole("radio").first()).toBeFocused();
  await chooseFixture(page, questionIds[0]!);
  await submit(page, 0);

  await step(page, 1, questionIds[1]);
  await expect(
    page.getByRole("heading", { name: /^Pergunta 2 de 6\./ }),
  ).toBeFocused();
  await page.getByRole("radio", { name: "Outra resposta" }).check();
  await submit(page, 1);
  await expect(page.getByRole("alert")).toHaveText(
    "Escreva sua resposta para continuar.",
  );
  await expect(custom(page)).toBeFocused();
  await capture(page, "03-resposta-vazia-claro-mobile");
  await custom(page).fill("🎨".repeat(81));
  await expect(page.getByText("81 de 80 caracteres")).toBeVisible();
  await submit(page, 1);
  await expect(page.getByRole("alert")).toHaveText(/Use até 80 caracteres/);
  await custom(page).fill("🎨".repeat(80));
  await expect(page.getByText("80 de 80 caracteres")).toBeVisible();
  await submit(page, 1);
  await step(page, 2, questionIds[2]);

  await page.getByRole("button", { name: "Voltar" }).click();
  await expect(custom(page)).toHaveValue("🎨".repeat(80));
  await custom(page).fill(payload);
  await page.getByRole("button", { name: "Tema verde" }).click();
  await expect(page.locator("html")).toHaveAttribute(
    "data-appearance",
    "green",
  );
  await expect(custom(page)).toHaveValue(payload);
  await capture(page, "04-resposta-propria-verde-mobile");
  await submit(page, 1);
  await page.setViewportSize({ width: 1440, height: 960 });
  await capture(page, "05-progresso-verde-desktop");

  for (const [index, id] of questionIds.entries()) {
    if (index < 2) continue;
    await step(page, index, id);
    await chooseFixture(page, id);
    if (index === 5) await capture(page, "06-ultima-pergunta-verde-desktop");
    await submit(page, index);
  }
  await expect(result(page)).toBeFocused();
  await expect(numbers(page)).toHaveText(
    vector.numbers.map((n) => String(n).padStart(2, "0")),
  );
  await expect(page).toHaveURL(/\/quiz\/$/);
  expect(
    await page.evaluate(
      (key) => [localStorage.getItem(key), sessionStorage.length],
      gamesKey,
    ),
  ).toEqual([null, 0]);
  expect(
    requests.every(
      ({ url, data }) =>
        new URL(url).origin === new URL(page.url()).origin && !data,
    ),
  ).toBe(true);
  expect(requests.every(({ url }) => !decodeURI(url).includes(payload))).toBe(
    true,
  );
  await capture(page, "07-resultado-verde-desktop");

  await page.getByRole("button", { name: "Adicionar à lista" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Combinação salva" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Meus jogos 1 jogo local" }),
  ).toBeVisible();
  const book = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!),
    gamesKey,
  );
  expect(book.version).toBe(1);
  expect(book.value.games).toEqual([
    {
      id: expect.stringMatching(/^[a-f0-9]{32}$/),
      numbers: vector.numbers,
      origin: "quiz",
      quizAlgorithmVersion: vector.algorithm,
      ruleVersion: "mega-sena-v1",
      createdAt: expect.any(String),
    },
  ]);
  expect(JSON.stringify(book)).not.toContain(vector.digest);
  await capture(page, "08-resultado-salvo-verde-desktop");
  await page
    .getByRole("main")
    .getByRole("link", { name: "Meus jogos" })
    .click();
  await expect(numbers(page)).toHaveText(
    vector.numbers.map((n) => String(n).padStart(2, "0")),
  );
  await capture(page, "09-meus-jogos-verde-desktop");
});

test("reproduz o vetor com outra ordem, horário e tema e recusa duplicidade", async ({
  page,
}) => {
  const shuffled = [...questionIds].reverse();
  await selectQuestions(page, shuffled);
  await page.clock.setFixedTime(new Date("2031-02-14T20:00:00Z"));
  await page.goto("/quiz/");
  await complete(page, shuffled);
  const expected = vector.numbers.map((n) => String(n).padStart(2, "0"));
  await expect(numbers(page)).toHaveText(expected);
  await capture(page, "10-resultado-claro-desktop");
  await page.getByRole("button", { name: "Adicionar à lista" }).click();
  await expect(
    page.getByRole("link", { name: "Meus jogos 1 jogo local" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Reiniciar quiz" }).click();
  await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
  await complete(page, shuffled);
  await page.getByRole("button", { name: "Adicionar à lista" }).click();
  await expect(page.getByRole("alert")).toHaveText(/já está em Meus jogos/);
  await expect(numbers(page)).toHaveText(expected);
  await expect(
    page.getByRole("link", { name: "Meus jogos 1 jogo local" }),
  ).toBeVisible();
  await capture(page, "11-duplicidade-claro-desktop");
});

test("preserva o resultado quando a gravação falha e permite nova tentativa", async ({
  page,
}) => {
  await selectQuestions(page);
  await page.addInitScript((key) => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (name === key) throw new DOMException("Quota", "QuotaExceededError");
      write.call(this, name, value);
    };
    Object.defineProperty(window, "sessionStorage", {
      get() {
        throw new DOMException("Blocked", "SecurityError");
      },
    });
  }, gamesKey);
  await page.goto("/quiz/");
  await complete(page);
  await page.getByRole("button", { name: "Adicionar à lista" }).click();
  await expect(page.getByRole("alert")).toHaveText(/alteração não foi salva/);
  await expect(numbers(page)).toHaveCount(6);
  await expect(
    page.getByRole("link", { name: "Meus jogos 0 jogos locais" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Adicionar à lista" }),
  ).toBeEnabled();
  await capture(page, "12-falha-gravacao-claro-desktop");
});

test("trata Web Crypto indisponível e falha transitória sem finalizar duas vezes", async ({
  page,
}) => {
  await selectQuestions(page);
  await page.goto("/quiz/");
  for (const [index, id] of questionIds.entries()) {
    await step(page, index, id);
    await chooseFixture(page, id);
    if (index < 5) await submit(page, index);
  }
  await page.evaluate(() =>
    Object.defineProperty(crypto, "subtle", {
      value: undefined,
      configurable: true,
    }),
  );
  await submit(page, 5);
  await expect(page.getByRole("alert")).toHaveText(/Web Crypto/);
  await page.evaluate(() => {
    Reflect.deleteProperty(crypto, "subtle");
    const original = crypto.subtle.digest.bind(crypto.subtle);
    let failed = false;
    crypto.subtle.digest = async (algorithm, data) => {
      if (!failed) {
        failed = true;
        throw new DOMException("Synthetic", "OperationError");
      }
      await new Promise((resolve) => setTimeout(resolve, 40));
      return original(algorithm, data);
    };
  });
  await submit(page, 5);
  await expect(page.getByRole("alert")).toHaveText(/Não foi possível calcular/);
  await expect(page.getByRole("radio", { checked: true })).toHaveCount(1);
  await page.locator("form").evaluate((form) => {
    if (!(form instanceof HTMLFormElement))
      throw new Error("Formulário ausente");
    form.requestSubmit();
    form.requestSubmit();
  });
  await expect(result(page)).toBeVisible();
  await expect(numbers(page)).toHaveText(
    vector.numbers.map((n) => String(n).padStart(2, "0")),
  );
  await page.reload();
  await step(page, 0, questionIds[0]);
  await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
  await expect(result(page)).toHaveCount(0);
});

test("permite avançar, escolher e voltar pelo teclado com foco previsível", async ({
  page,
}) => {
  await selectQuestions(page);
  await page.goto("/quiz/");
  await step(page, 0);
  for (const role of ["link", "link", "button", "link", "radio"] as const) {
    await page.keyboard.press("Tab");
    const selected = page.locator(":focus");
    if (role === "radio") {
      await expect(selected).toHaveAttribute("type", "radio");
    } else if (role === "button") {
      await expect(selected).toHaveAttribute("aria-pressed", "false");
    } else {
      await expect(selected).toHaveAttribute("href", /./);
    }
  }
  await page.keyboard.press("Space");
  await expect(page.getByRole("radio", { checked: true })).toHaveCount(1);
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("radio").nth(1)).toBeChecked();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Voltar" })).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await step(page, 1);
  await expect(
    page.getByRole("heading", { name: /^Pergunta 2 de 6\./ }),
  ).toBeFocused();
  await page.getByRole("button", { name: "Voltar" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("radio").nth(1)).toBeChecked();
  await expect(
    page.getByRole("heading", { name: /^Pergunta 1 de 6\./ }),
  ).toBeFocused();
});

const sixOptionQuestion = [...quizCatalog.questions]
  .filter((question) => question.options.length === 6)
  .sort((a, b) => b.prompt.length - a.prompt.length)[0]!;

for (const theme of ["light", "green"] as const) {
  test(`reflow, toque, zoom e axe com seis opções no tema ${theme}`, async ({
    page,
  }) => {
    await selectQuestions(page, [
      sixOptionQuestion.id,
      ...questionIds.filter((id) => id !== sixOptionQuestion.id).slice(0, 5),
    ]);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/quiz/");
    if (theme === "green")
      await page.getByRole("button", { name: "Tema verde" }).click();
    await step(page, 0, sixOptionQuestion.id);
    await expect(page.getByRole("radio")).toHaveCount(7);
    await page.getByRole("radio", { name: "Outra resposta" }).check();
    await custom(page).fill("Horizonte ao entardecer");
    const panel = page.locator(".quiz-panel");
    for (const width of widths) {
      await page.setViewportSize({ width, height: width < 600 ? 844 : 1080 });
      const measure = await panel.evaluate((node) => {
        const box = node.getBoundingClientRect();
        return {
          scroll: document.documentElement.scrollWidth,
          delta: Math.abs(box.left - (innerWidth - box.right)),
          width: box.width,
        };
      });
      expect(measure.scroll, `rolagem a ${width}px`).toBeLessThanOrEqual(width);
      expect(measure.delta).toBeLessThanOrEqual(1);
      expect(measure.width).toBeLessThanOrEqual(592);
      const option = await page.locator(".quiz-choice").first().boundingBox();
      expect(option!.height).toBeGreaterThanOrEqual(44);
      if (width === 390 || width === 3440)
        await capture(page, `13-seis-alternativas-${theme}-${width}`);
    }
    await page.setViewportSize({ width: 390, height: 410 });
    await custom(page).click();
    await expect(custom(page)).toBeInViewport();
    await expect(custom(page)).toBeFocused();
    await page.setViewportSize({ width: 320, height: 844 });
    await addAuditStyles(page, "html { font-size: 200%; }");
    await expect(custom(page)).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
    await capture(page, `14-texto-200-${theme}-320`);
    await custom(page).fill("");
    await submit(page, 0);
    await expect(page.getByRole("alert")).toBeVisible();
    const scan = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(scan.violations).toEqual([]);

    await custom(page).fill("Horizonte ao entardecer");
    await submit(page, 0);
    for (let index = 1; index < 6; index++) {
      await step(page, index);
      await page.getByRole("radio").first().check();
      await submit(page, index);
    }
    await expect(result(page)).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
    const resultScan = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(resultScan.violations).toEqual([]);
    await addAuditStyles(page, "html { font-size: 100%; }");
    for (const width of widths) {
      await page.setViewportSize({ width, height: width < 600 ? 844 : 1080 });
      const measure = await panel.evaluate((node) => {
        const box = node.getBoundingClientRect();
        return {
          scroll: document.documentElement.scrollWidth,
          delta: Math.abs(box.left - (innerWidth - box.right)),
        };
      });
      expect(measure.scroll).toBeLessThanOrEqual(width);
      expect(measure.delta).toBeLessThanOrEqual(1);
    }
  });
}
