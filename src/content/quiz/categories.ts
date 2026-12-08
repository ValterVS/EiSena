export const categoryLabels = {
  personality: "Personalidade",
  everyday: "Cotidiano",
  feelings: "Sentimentos",
  "current-moment": "Momento atual",
  preferences: "Gostos pessoais",
  "food-and-drinks": "Comidas e bebidas",
  "travel-and-places": "Viagens e lugares",
  "time-and-seasons": "Tempo e estações",
  "dreams-and-goals": "Sonhos e objetivos",
  imagination: "Imaginação",
  "new-year": "Ano-Novo",
  "fun-choices": "Escolhas divertidas",
} as const;

export type CategoryId = keyof typeof categoryLabels;

export type QuestionCategory = {
  readonly id: CategoryId;
  readonly label: string;
};
