import { megaSenaRules } from "../../config/lottery-rules";
import {
  gameCost,
  gameOriginLabel,
  gamesTotal,
  isGame,
  type Game,
} from "../games";
import { numberLabel } from "../lottery";
import { formatCents, isCents } from "../money";

const timeZone = "America/Sao_Paulo";
const dateLabel = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone,
});
const filenameDate = new Intl.DateTimeFormat("sv-SE", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone,
});

export const exportNotices = [
  "EiSena independente da Caixa. Registro pessoal para uso recreativo.",
  "O EiSena não registra apostas nem processa pagamentos.",
  "A personalização não altera as probabilidades de premiação.",
] as const;

export function selectGames(
  games: readonly Game[],
  selected: ReadonlySet<string>,
) {
  return games.filter((game) => selected.has(game.id));
}

export function buildGameDocument(games: readonly unknown[], date: Date) {
  if (!games.length) return { ok: false, reason: "empty" } as const;
  const records = [...games];
  if (!records.every(isGame) || !Number.isFinite(date.valueOf())) {
    return { ok: false, reason: "invalid" } as const;
  }

  const total = gamesTotal(records);
  if (!isCents(total)) return { ok: false, reason: "invalid" } as const;
  const rows = records.map((game, index) => ({
    number: index + 1,
    labels: game.numbers.map(numberLabel),
    origin: gameOriginLabel[game.origin],
    estimatedCost: formatCents(gameCost(game)),
  }));

  return {
    ok: true,
    document: {
      rows,
      total: formatCents(total),
      date: dateLabel.format(date),
      filename: `eisena-combinacoes-${filenameDate.format(date)}.pdf`,
      ruleVersion: megaSenaRules.ruleVersion,
      referencePrice: formatCents(megaSenaRules.priceInCents.simple),
    },
  } as const;
}

export type GameDocument = Extract<
  ReturnType<typeof buildGameDocument>,
  { ok: true }
>["document"];
