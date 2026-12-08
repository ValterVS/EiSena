/** Evidência de revisão. A vigência e as regras executáveis serão tratadas na montagem. */
export const megaSenaEvidence = {
  schemaVersion: 1,
  source: "https://loterias.caixa.gov.br/Paginas/Mega-Sena.aspx",
  consultedOn: "2026-12-08",
  verifiedBy: "responsável externo pela avaliação do projeto",
  range: { min: 1, max: 60 },
  selection: { min: 6, max: 20 },
  priceInCents: { simple: 600, maximum: 23_256_000 },
} as const;
