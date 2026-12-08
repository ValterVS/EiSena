import type { CategoryId, QuestionCategory } from "./categories.ts";

export type CatalogVersion = `${number}.${number}.${number}`;
export type QuestionId<C extends CategoryId = CategoryId> = `${C}-${number}`;
export type OptionId = `a${number}`;

export type QuizOption = {
  readonly id: OptionId;
  readonly label: string;
};

type Alternatives<T> = readonly [T, T, T, T, T] | readonly [T, T, T, T, T, T];

export type QuizQuestion = {
  readonly id: QuestionId;
  readonly category: CategoryId;
  readonly prompt: string;
  readonly options: Alternatives<QuizOption>;
  readonly allowsCustomAnswer: true;
};

export type CustomAnswerPolicy = {
  readonly label: string;
  readonly placeholder: string;
  readonly privacyHint: string;
  readonly maxCodePoints: number;
  readonly singleLine: true;
  readonly rejectBlank: true;
};

export type QuizAnswer =
  | { readonly kind: "option"; readonly optionId: OptionId }
  | { readonly kind: "custom"; readonly text: string };

export type QuestionCatalog = {
  readonly version: CatalogVersion;
  readonly locale: "pt-BR";
  readonly categories: readonly QuestionCategory[];
  readonly questions: readonly QuizQuestion[];
  readonly customAnswer: CustomAnswerPolicy;
};

type OptionEntry = readonly [OptionId, string];

export function questionsFor<C extends CategoryId>(
  category: C,
  entries: readonly (readonly [
    QuestionId<NoInfer<C>>,
    string,
    Alternatives<OptionEntry>,
  ])[],
): readonly QuizQuestion[] {
  return entries.map(([id, prompt, entries]) => {
    const [a, b, c, d, e, f] = entries;
    const option = ([id, label]: OptionEntry): QuizOption => ({ id, label });
    const required = [
      option(a),
      option(b),
      option(c),
      option(d),
      option(e),
    ] as const;
    return {
      id,
      category,
      prompt,
      options: f ? [...required, option(f)] : required,
      allowsCustomAnswer: true,
    };
  });
}
