/** Evidência externa que fundamenta a configuração inicial de estimativas. */
export const megaSenaEvidence = {
  modality: "mega-sena",
  schemaVersion: 1,
  confirmation: "external-verification",
  currency: "BRL",
  source: "https://loterias.caixa.gov.br/Paginas/mega-sena.aspx",
  consultedOn: "2026-12-08",
  verifiedBy: "responsável externo pela avaliação do projeto",
  range: { min: 1, max: 60 },
  selection: { min: 6, max: 20 },
  priceInCents: { simple: 600, maximum: 23_256_000 },
} as const;
