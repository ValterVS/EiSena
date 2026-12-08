import { categoryLabels } from "./categories.ts";

export const catalogLimits = {
  categories: 12,
  perCategory: 10,
  prompt: 110,
  option: 42,
  customAnswer: 80,
} as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isCategory(value: unknown): value is keyof typeof categoryLabels {
  return typeof value === "string" && Object.hasOwn(categoryLabels, value);
}

function isText(value: unknown, limit: number): value is string {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value === value.trim() &&
    !/[\p{Cc}\p{Zl}\p{Zp}]/u.test(value) &&
    [...value].length <= limit
  );
}

// Editorial comparison only. The quiz will define its own answer normalization.
function editorialKey(text: string): string {
  return text
    .normalize("NFKC")
    .toLocaleLowerCase("pt-BR")
    .trim()
    .replace(/\s+/gu, " ");
}

function checkOptions(value: unknown, path: string, errors: string[]) {
  if (!Array.isArray(value) || (value.length !== 5 && value.length !== 6)) {
    errors.push(`${path}.options: esperadas 5 ou 6 alternativas.`);
    return;
  }

  const ids = new Set<string>();
  const labels = new Set<string>();
  for (const [index, option] of value.entries()) {
    const where = `${path}.options[${index}]`;
    if (!isRecord(option)) {
      errors.push(`${where}: alternativa inválida.`);
      continue;
    }
    if (
      typeof option.id !== "string" ||
      !/^a(?:0[1-9]|[1-9]\d)$/.test(option.id)
    ) {
      errors.push(`${where}.id: identificador inválido.`);
    } else {
      if (ids.has(option.id))
        errors.push(`${where}.id: identificador duplicado.`);
      ids.add(option.id);
    }
    if (!isText(option.label, catalogLimits.option)) {
      errors.push(
        `${where}.label: texto vazio, multilinha ou acima de ${catalogLimits.option} caracteres.`,
      );
    } else {
      const label = editorialKey(option.label);
      if (labels.has(label))
        errors.push(`${where}.label: texto duplicado na pergunta.`);
      labels.add(label);
    }
  }
}

export function validateQuizCatalog(value: unknown): string[] {
  if (!isRecord(value)) return ["Catálogo inválido."];
  const errors: string[] = [];

  if (
    typeof value.version !== "string" ||
    !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(value.version)
  ) {
    errors.push("version: use uma versão numérica X.Y.Z.");
  }
  if (value.locale !== "pt-BR") errors.push("locale: esperado pt-BR.");
  const policy = value.customAnswer;
  if (
    !isRecord(policy) ||
    policy.maxCodePoints !== catalogLimits.customAnswer ||
    policy.singleLine !== true ||
    policy.rejectBlank !== true ||
    !isText(policy.label, 32) ||
    !isText(policy.placeholder, catalogLimits.option) ||
    !isText(policy.privacyHint, catalogLimits.prompt)
  ) {
    errors.push("customAnswer: política de resposta personalizada inválida.");
  }

  const categories = new Map<string, number>();
  if (
    !Array.isArray(value.categories) ||
    value.categories.length !== catalogLimits.categories
  ) {
    errors.push("categories: esperadas 12 categorias.");
  }
  if (Array.isArray(value.categories)) {
    for (const category of value.categories) {
      if (!isRecord(category) || !isCategory(category.id)) {
        errors.push("categories: categoria desconhecida.");
        continue;
      }
      if (categories.has(category.id))
        errors.push(`categories: categoria duplicada (${category.id}).`);
      if (category.label !== categoryLabels[category.id])
        errors.push(`categories: rótulo inválido (${category.id}).`);
      categories.set(category.id, 0);
    }
  }
  for (const id of Object.keys(categoryLabels)) {
    if (!categories.has(id))
      errors.push(`categories: categoria ausente (${id}).`);
  }

  if (
    !Array.isArray(value.questions) ||
    value.questions.length !==
      catalogLimits.categories * catalogLimits.perCategory
  ) {
    errors.push("questions: esperadas 120 perguntas.");
  }
  const ids = new Set<string>();
  const prompts = new Set<string>();
  if (Array.isArray(value.questions)) {
    for (const [index, question] of value.questions.entries()) {
      const at = `questions[${index}]`;
      if (!isRecord(question)) {
        errors.push(`${at}: pergunta inválida.`);
        continue;
      }
      const { category, id, prompt, options, allowsCustomAnswer } = question;
      const path = typeof id === "string" ? `${at} (${id})` : at;
      if (!isCategory(category) || !categories.has(category)) {
        errors.push(
          `${path}.category: categoria desconhecida ou não declarada.`,
        );
      } else {
        categories.set(category, (categories.get(category) ?? 0) + 1);
      }
      const prefix = typeof category === "string" ? category + "-" : "";
      if (
        !isCategory(category) ||
        typeof id !== "string" ||
        !id.startsWith(prefix) ||
        !/^(?!000)\d{3}$/.test(id.slice(prefix.length))
      ) {
        errors.push(`${path}.id: identificador inválido para a categoria.`);
      } else {
        if (ids.has(id)) errors.push(`${path}.id: identificador duplicado.`);
        ids.add(id);
      }
      if (!isText(prompt, catalogLimits.prompt)) {
        errors.push(
          `${path}.prompt: texto vazio, multilinha ou acima de ${catalogLimits.prompt} caracteres.`,
        );
      } else {
        const key = editorialKey(prompt);
        if (prompts.has(key))
          errors.push(`${path}.prompt: pergunta textualmente duplicada.`);
        prompts.add(key);
      }
      if (allowsCustomAnswer !== true)
        errors.push(`${path}: resposta personalizada obrigatória.`);
      checkOptions(options, path, errors);
    }
  }
  for (const [category, count] of categories) {
    if (count !== catalogLimits.perCategory)
      errors.push(
        `${category}: esperadas 10 perguntas, encontrado(s) ${count}.`,
      );
  }
  return errors;
}
