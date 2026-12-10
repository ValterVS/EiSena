import { megaSenaRules } from "./lottery-rules";

export type IconName =
  | "quiz"
  | "grid"
  | "dice"
  | "calculator"
  | "group"
  | "check"
  | "list"
  | "arrow";

export type PageMetadata = {
  slug: string;
  title: string;
  description: string;
};

type Tool = PageMetadata & {
  icon: IconName;
  primary?: true;
  workspace?:
    "builder" | "games" | "calculator" | "generator" | "group" | "results";
};

export const quizRoute = {
  slug: "quiz",
  title: "Quiz personalizado",
  description: "Seis perguntas para criar uma combinação simbólica.",
  icon: "quiz",
  primary: true,
} satisfies Tool;

export const homePage = {
  slug: "",
  title: "Combinações de dezenas e organização pessoal",
  description:
    "Monte e organize combinações de dezenas, simule despesas e experimente um quiz recreativo gratuito no EiSena.",
} satisfies PageMetadata;

export const notFoundPage = {
  slug: "404",
  title: "Página não encontrada",
  description:
    "Volte à página inicial do EiSena para encontrar suas ferramentas.",
} satisfies PageMetadata;

export const tools: readonly Tool[] = [
  quizRoute,
  {
    slug: "montar-jogos",
    title: "Escolher minhas dezenas",
    description: `Escolha de ${megaSenaRules.selection.min} a ${megaSenaRules.selection.max} dezenas e veja o custo estimado.`,
    workspace: "builder",
    icon: "grid",
    primary: true,
  },
  {
    slug: "gerador",
    title: "Combinação aleatória",
    description: "Sorteie seis dezenas para uso recreativo.",
    icon: "dice",
    primary: true,
    workspace: "generator",
  },
  {
    slug: "calculadora",
    title: "Calculadora de gastos",
    description: "Simule uma seleção e acompanhe o total da sua lista.",
    workspace: "calculator",
    icon: "calculator",
  },
  {
    slug: "bolao",
    title: "Organizador em grupo",
    description: "Reúna combinações e divida estimativas de despesas.",
    icon: "group",
    workspace: "group",
  },
  {
    slug: "resultados",
    title: "Conferência de resultados",
    description: "Compare seus registros com seis dezenas informadas por você.",
    icon: "check",
    workspace: "results",
  },
];

export const savedGames: Tool = {
  slug: "meus-jogos",
  title: "Meus jogos",
  description: "Organize as combinações salvas neste navegador.",
  icon: "list",
  workspace: "games",
};

export const institutionalPages = [
  {
    slug: "sobre",
    title: "Sobre",
    description:
      "Conheça o EiSena, um projeto independente e gratuito para adultos que desejam montar e organizar combinações de dezenas por recreação.",
  },
  {
    slug: "privacidade",
    title: "Privacidade",
    description:
      "Veja quais informações o EiSena guarda no navegador, como o quiz, os arquivos e o compartilhamento funcionam e como remover dados locais.",
  },
  {
    slug: "termos",
    title: "Termos",
    description:
      "Leia a minuta de termos do EiSena, incluindo o uso recreativo das ferramentas, as estimativas e os limites dos arquivos exportados.",
  },
  {
    slug: "jogo-responsavel",
    title: "Transparência e jogo responsável",
    description:
      "Entenda por que os resultados de loteria são incertos e como estabelecer limites de tempo e gastos sem comprometer despesas essenciais.",
  },
] as const satisfies readonly PageMetadata[];

export type InstitutionalSlug = (typeof institutionalPages)[number]["slug"];

export const publicPages: readonly PageMetadata[] = [
  homePage,
  ...tools,
  savedGames,
  ...institutionalPages,
];
