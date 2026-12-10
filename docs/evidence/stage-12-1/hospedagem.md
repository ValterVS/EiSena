# Vercel, plano e fontes oficiais

Consulta em 09/12/2026, horário de Brasília. O GitHub mostrou os PRs [#10](https://github.com/ValterVS/EiSena/pull/10/checks) e [#11](https://github.com/ValterVS/EiSena/pull/11/checks) em rascunho, com status Vercel `SUCCESS`. O comentário do bot identifica uma URL de preview para #11 e vincula o deployment. O HEAD e o artefato de homologação foram conferidos em Git e no build local.

| Fonte consultada | Resultado do Cloud | O que ficou pendente |
| --- | --- | --- |
| [Deployment do PR #11](https://vercel.com/valtervs-projects/ei-sena/2npEQ8TKP6WRmL53MSot5zooa25v) e URL de preview fornecida pelo bot | HTTP CONNECT 403 nos dois. A solicitação não alcançou a origem. | Branch e gatilhos de produção, política de proteção, aliases e origem efetiva, HTTPS, cabeçalhos, CSP, 404, redirecionamentos, escopo de variáveis, build e rollback no host. |
| [Hobby](https://vercel.com/docs/plans/hobby) e [preços](https://vercel.com/pricing) | HTTP CONNECT 403. | Plano efetivamente atribuído à conta, regras de uso pessoal e comercial e alterações de custo para publicidade futura. |
| [Limites de uso](https://vercel.com/docs/limits) | HTTP CONNECT 403. | Franquias e excedentes de requests, transferência de dados e largura de banda, builds e tráfego de pico. |
| [Proteção de deployment](https://vercel.com/docs/deployment-protection) | HTTP CONNECT 403. | Mecanismo de acesso privado, modalidades cobertas, ambientes e eventual custo no plano efetivo. |
| [Instant Rollback](https://vercel.com/docs/deployments/instant-rollback) | HTTP CONNECT 403. | Alcance e disponibilidade no plano, aliases afetados, reversão de cache e vínculo com variáveis de build. |
| [Loterias Caixa · Mega-Sena](https://loterias.caixa.gov.br/Paginas/Mega-Sena.aspx) | HTTP CONNECT 403. | Confirmar universo 01–60, seleção 6–20, R$ 6,00 da combinação simples e vigência. Valores preservados da evidência externa de 08/12/2026. |

O status GitHub comprova o retorno da integração. O bloqueio local deixa desconhecidos a disponibilidade pública, a proteção efetiva e o plano. Sem acesso à conta e às fontes vigentes, os números de franquia, preço e condições comerciais ficaram em aberto. O custo marginal desta etapa foi R$ 0. [Ações do proprietário](../../OWNER-PRELAUNCH.md) · [Configuração versionada](../../../vercel.json) · [Referência registrada da Caixa](../../../src/config/lottery-evidence.ts)
