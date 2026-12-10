# Ações do proprietário

1. Escolha o domínio, a conta e a hospedagem pretendidos. Registre o plano efetivo e aprove o orçamento máximo ou a opção sem custo. Confira as condições para o uso atual e para eventual monetização antes de decidir.
2. No painel da Vercel, execute a inspeção somente de leitura abaixo. Registre os resultados sem tokens, cookies, valores secretos ou dados pessoais.
3. Na página oficial da Mega-Sena, confirme dezenas **01 a 60**, seleção de **6 a 20** e preço da combinação simples **R$ 6,00** como referência atual do app. Registre valores observados, URL, data e vigência. Se houver divergência, envie a evidência para revisão da regra. [Loterias Caixa](https://loterias.caixa.gov.br/Paginas/Mega-Sena.aspx)
4. Defina a identificação pública do responsável e um canal de contato real. Confirme hospedagem e retenção de dados técnicos. Aprove os textos após revisão institucional e jurídica e aprove o catálogo separadamente. [Textos integrais](reports/stage-12-1-institutional-review.md) · [Catálogo](content/quiz-catalog.md)
5. Execute ou delegue os testes essenciais em Windows, Android, iPhone, leitores de tela e impressão. Registre observações nos campos do roteiro e assinale a decisão sobre riscos residuais. [Testes físicos](DEVICE-TEST-CHECKLIST.md) · [Matriz e riscos](LAUNCH-CHECKLIST.md)
6. Antes de autorizar integração, confirme o efeito de um merge e revise a sequência #10, #11 e candidata. Registre aprovações separadas para integração, configuração da Etapa 12.2, publicação da Etapa 12.3 e indexação. Preserve os previews privados e desindexados durante a preparação. [Checklist de decisões](LAUNCH-CHECKLIST.md#decisões-do-proprietário)

## Inspeção visual na Vercel

Abra a conta e o projeto **EiSena** com seu acesso habitual. Use a tabela para localizar cada grupo no painel. Os nomes podem variar conforme interface e plano. Registre uma captura sem dados sensíveis ou preencha a última coluna.

| Tela a abrir | O que verificar | Resultado observado |
| --- | --- | --- |
| Projeto → Settings → Git ou Environments → Production | Branch que alimenta produção, gatilhos por push ou merge, branches de preview e promoção automática. | |
| Projeto → Settings → Build and Deployment | SHA, framework Astro, raiz, Node, comando de build, diretório `dist`, uso de cache e origem do build no detalhe do deployment. | |
| Projeto → Settings → Environment Variables | Escopo por ambiente. Confirme `EISENA_INDEXING` ausente/desativada nesta etapa e exposição do indicador de ambiente em build. Registre só nomes e escopos. | |
| Projeto → Settings → Deployment Protection | Método disponível e escopo aplicado. Teste o preview com e sem autenticação em sessões diferentes. Confirme se um visitante sem autorização fica bloqueado. | |
| Projeto → Deployments → candidato | Ambiente, origem/alias autorizado, certificado HTTPS e estado do preview. Abra DevTools → Network e confira home e rota inexistente com status 404. Exercite HTTP e aliases já autorizados e registre cadeia de redirecionamento. | |
| Preview autenticado → DevTools → Network e HTML | Confira CSP e `frame-ancestors`, X-Frame-Options, Referrer-Policy, Permissions-Policy, X-Content-Type-Options. Confirme `noindex, nofollow`, canonical ausente, robots sem anúncio de sitemap e XML indisponível. | |
| Conta ou equipe → Billing e Usage | Plano efetivo, franquia e uso de tráfego/bandwidth, limites de requests e build, custos excedentes, proteção de preview e regras pessoal/comercial. Compare com a documentação vigente. | |
| Deployments → último artefato compatível | Registre SHA, viabilidade de retorno, efeito nos aliases, cache e variáveis. Consulte o procedimento e agende o ensaio privado em separado. | |

[Planos e preços](https://vercel.com/pricing) · [Limites](https://vercel.com/docs/limits) · [Proteção](https://vercel.com/docs/deployment-protection) · [Rollback](ROLLBACK.md)
