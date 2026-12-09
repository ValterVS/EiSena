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

type Route = {
  slug: string;
  title: string;
  description: string;
};

type Tool = Route & {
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

export const tools: readonly Tool[] = [
  quizRoute,
  {
    slug: "montar-jogos",
    title: "Escolher minhas dezenas",
    description: `Selecione de ${megaSenaRules.selection.min} a ${megaSenaRules.selection.max} dezenas e veja a estimativa antes de salvar.`,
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

export const institutionalPages: readonly Route[] = [
  {
    slug: "sobre",
    title: "Sobre",
    description:
      "EiSena é uma ferramenta gratuita e independente para entretenimento e organização de combinações. O projeto é voltado a adultos e não tem vínculo com a Caixa Econômica Federal.",
  },
  {
    slug: "privacidade",
    title: "Privacidade",
    description:
      "O navegador guarda o tema, as combinações, a organização em grupo, o limite opcional de despesas e o rascunho da montagem na aba. As respostas do quiz e as dezenas informadas na conferência ficam em memória durante o uso. O EiSena não solicita cadastro nem envia esses dados a serviços externos.",
  },
  {
    slug: "termos",
    title: "Termos",
    description:
      "O conteúdo desta versão é preliminar e tem finalidade recreativa. As ferramentas não registram apostas, recebem pagamentos ou emitem comprovantes.",
  },
  {
    slug: "jogo-responsavel",
    title: "Transparência e jogo responsável",
    description:
      "Combinações não são previsões e não oferecem garantia de ganho. Defina seus próprios limites de tempo e gastos e consulte as fontes oficiais quando precisar de informações sobre concursos.",
  },
];
