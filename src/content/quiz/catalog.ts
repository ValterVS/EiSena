import { categoryLabels, type CategoryId } from "./categories.ts";
import personality from "./questions/personality.ts";
import everyday from "./questions/everyday.ts";
import feelings from "./questions/feelings.ts";
import currentMoment from "./questions/current-moment.ts";
import preferences from "./questions/preferences.ts";
import foodAndDrinks from "./questions/food-and-drinks.ts";
import travelAndPlaces from "./questions/travel-and-places.ts";
import timeAndSeasons from "./questions/time-and-seasons.ts";
import dreamsAndGoals from "./questions/dreams-and-goals.ts";
import imagination from "./questions/imagination.ts";
import newYear from "./questions/new-year.ts";
import funChoices from "./questions/fun-choices.ts";
import type { QuestionCatalog, QuizQuestion } from "./types.ts";

const questionsByCategory = {
  personality,
  everyday,
  feelings,
  "current-moment": currentMoment,
  preferences,
  "food-and-drinks": foodAndDrinks,
  "travel-and-places": travelAndPlaces,
  "time-and-seasons": timeAndSeasons,
  "dreams-and-goals": dreamsAndGoals,
  imagination,
  "new-year": newYear,
  "fun-choices": funChoices,
} satisfies Record<CategoryId, readonly QuizQuestion[]>;

const ids = Object.keys(categoryLabels) as CategoryId[];

export const quizCatalog = {
  version: "1.0.0",
  locale: "pt-BR",
  categories: ids.map((id) => ({ id, label: categoryLabels[id] })),
  questions: ids.flatMap((id) => questionsByCategory[id]),
  customAnswer: {
    label: "Outra resposta",
    placeholder: "Escreva sua resposta...",
    privacyHint: "Evite informações pessoais ou sensíveis.",
    maxCodePoints: 80,
    singleLine: true,
    rejectBlank: true,
  },
} as const satisfies QuestionCatalog;
