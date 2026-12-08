import { describe, expect, expectTypeOf, it } from "vitest";
import { categoryLabels } from "../../src/content/quiz/categories";
import { quizCatalog } from "../../src/content/quiz/catalog";
import type { QuestionCatalog } from "../../src/content/quiz/types";
import { validateQuizCatalog } from "../../src/content/quiz/validate";

const [first, second] = quizCatalog.questions;
if (!first || !second) throw new Error("Fixture do catálogo incompleta.");

function changeQuestion(patch: Record<string, unknown>) {
  return {
    ...quizCatalog,
    questions: [{ ...first, ...patch }, ...quizCatalog.questions.slice(1)],
  };
}

describe("catálogo publicado para revisão", () => {
  it("cumpre o contrato tipado e passa na validação completa", () => {
    expectTypeOf(quizCatalog).toExtend<QuestionCatalog>();
    expect(validateQuizCatalog(quizCatalog)).toEqual([]);
  });

  it("mantém as identidades atribuídas à edição 1.0.0 em qualquer ordem de apresentação", () => {
    expect(quizCatalog.version).toBe("1.0.0");
    const sixthOption = {
      personality: [8, 10],
      everyday: [1, 2, 7],
      feelings: [3, 4, 10],
      "current-moment": [1, 5],
      preferences: [1, 2, 5, 10],
      "food-and-drinks": [2, 3, 5, 9],
      "travel-and-places": [2, 7],
      "time-and-seasons": [6, 9],
      "dreams-and-goals": [1],
      imagination: [1, 5],
      "new-year": [3, 4, 10],
      "fun-choices": [8, 9],
    };
    expect(Object.keys(sixthOption)).toEqual(Object.keys(categoryLabels));
    const assigned = Object.entries(sixthOption).flatMap(([category, six]) =>
      Array.from({ length: 10 }, (_, i) => {
        const id = category + "-" + String(i + 1).padStart(3, "0");
        return [
          id,
          six.includes(i + 1)
            ? "a01,a02,a03,a04,a05,a06"
            : "a01,a02,a03,a04,a05",
        ];
      }),
    );
    const reversed = {
      ...quizCatalog,
      categories: [...quizCatalog.categories].reverse(),
      questions: [...quizCatalog.questions].reverse().map((question) => ({
        ...question,
        options: [...question.options].reverse(),
      })),
    };
    expect(validateQuizCatalog(reversed)).toEqual([]);
    const observed = reversed.questions.map((question) => [
      question.id,
      question.options
        .map(({ id }) => id)
        .sort()
        .join(","),
    ]);
    expect(observed.sort()).toEqual(assigned.sort());
  });
});

describe("rejeição de dados inválidos", () => {
  const cases: readonly [string, unknown, string][] = [
    ["objeto inválido", null, "Catálogo inválido"],
    ["versão ambígua", { ...quizCatalog, version: "01.0.0" }, "version:"],
    ["idioma incorreto", { ...quizCatalog, locale: "en" }, "locale:"],
    [
      "política ausente",
      { ...quizCatalog, customAnswer: null },
      "customAnswer:",
    ],
    [
      "limite alterado",
      {
        ...quizCatalog,
        customAnswer: { ...quizCatalog.customAnswer, maxCodePoints: 0 },
      },
      "customAnswer:",
    ],
    [
      "categoria faltando",
      { ...quizCatalog, categories: quizCatalog.categories.slice(1) },
      "categoria ausente",
    ],
    [
      "categoria duplicada",
      {
        ...quizCatalog,
        categories: [...quizCatalog.categories, quizCatalog.categories[0]],
      },
      "categoria duplicada",
    ],
    [
      "rótulo de categoria",
      {
        ...quizCatalog,
        categories: [
          { id: first.category, label: "" },
          ...quizCatalog.categories.slice(1),
        ],
      },
      "rótulo inválido",
    ],
    [
      "quantidade e distribuição",
      { ...quizCatalog, questions: quizCatalog.questions.slice(1) },
      "esperadas 120 perguntas",
    ],
    [
      "distribuição com 120 perguntas",
      changeQuestion({ category: "everyday", id: "everyday-099" }),
      "esperadas 10 perguntas",
    ],
    [
      "ID instável de formato livre",
      changeQuestion({ id: "Pergunta 1" }),
      ".id: identificador inválido",
    ],
    [
      "ID de categoria errada",
      changeQuestion({ id: "feelings-001" }),
      ".id: identificador inválido",
    ],
    [
      "ID de pergunta duplicado",
      changeQuestion({ id: second.id }),
      ".id: identificador duplicado",
    ],
    [
      "categoria não declarada",
      changeQuestion({ category: "invented" }),
      ".category:",
    ],
    [
      "categoria JSON irregular",
      changeQuestion({ category: { toString: false } }),
      ".category:",
    ],
    ["texto ausente", changeQuestion({ prompt: " " }), ".prompt:"],
    ["texto longo", changeQuestion({ prompt: "á".repeat(111) }), ".prompt:"],
    [
      "opção livre desativada",
      changeQuestion({ allowsCustomAnswer: false }),
      "resposta personalizada obrigatória",
    ],
    [
      "quatro alternativas",
      changeQuestion({ options: first.options.slice(0, 4) }),
      "esperadas 5 ou 6 alternativas",
    ],
    [
      "sete alternativas",
      changeQuestion({ options: [...first.options, null, null] }),
      "esperadas 5 ou 6 alternativas",
    ],
    [
      "ID de alternativa inválido",
      changeQuestion({
        options: [{ id: "a00", label: "Exemplo" }, ...first.options.slice(1)],
      }),
      "options[0].id: identificador inválido",
    ],
    [
      "ID de alternativa duplicado",
      changeQuestion({
        options: [
          { id: first.options[1].id, label: "Exemplo" },
          ...first.options.slice(1),
        ],
      }),
      ".id: identificador duplicado",
    ],
    [
      "alternativa vazia",
      changeQuestion({
        options: [{ id: "a01", label: "" }, ...first.options.slice(1)],
      }),
      "options[0].label:",
    ],
    [
      "alternativa longa",
      changeQuestion({
        options: [
          { id: "a01", label: "a".repeat(43) },
          ...first.options.slice(1),
        ],
      }),
      "options[0].label:",
    ],
    [
      "alternativa multilinha",
      changeQuestion({
        options: [
          { id: "a01", label: "mais\nde uma linha" },
          ...first.options.slice(1),
        ],
      }),
      "options[0].label:",
    ],
    [
      "alternativa equivalente",
      changeQuestion({
        options: [
          {
            id: "a01",
            label: first.options[1].label.toUpperCase().replaceAll(" ", "  "),
          },
          ...first.options.slice(1),
        ],
      }),
      ".label: texto duplicado",
    ],
    [
      "pergunta equivalente",
      changeQuestion({
        prompt: second.prompt
          .toUpperCase()
          .normalize("NFD")
          .replaceAll(" ", "  "),
      }),
      ".prompt: pergunta textualmente duplicada",
    ],
  ];

  it.each(cases)("sinaliza %s", (_name, invalid, diagnostic) => {
    expect(validateQuizCatalog(invalid)).toEqual(
      expect.arrayContaining([expect.stringContaining(diagnostic)]),
    );
  });
});
