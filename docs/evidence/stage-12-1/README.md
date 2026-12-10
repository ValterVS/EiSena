# Evidências da candidata 12.1

Ensaios de 09/12/2026 em horário de Brasília. Build a partir de `f5ced13937fc8b681f655115877629401ea8183c`, com Node 24.22.3, npm 11.19.1, Astro 7.4.14, Playwright 1.65.2 e Chromium 156.0.8078.79. A compilação padrão produz 46 arquivos, 12 rotas, 404 e 1.004.137 bytes. Confira o [manifesto SHA-256](build.sha256) dentro de `dist` com `sha256sum --check ../docs/evidence/stage-12-1/build.sha256`. O ZIP local de revisão contém exatamente os 46 arquivos verificados, 429.041 bytes e SHA-256 `542732f842fee3cc8b381fa77717daff58b247965e3bfd25912cb104938c5bc6`.

| Evidência | Cobertura |
| --- | --- |
| [Validações](../../reports/stage-12-1-prelaunch-validation.md#validações) | 151 testes unitários, 69 testes de navegador, revisão do catálogo, tipos, lint, formatação, build e auditoria npm. |
| [Contratos de SEO](seo-build.json) | Inventário dos builds padrão, preview simulado e origem de teste. A URL sintética ficou restrita ao ensaio e seus registros, fora da candidata. |
| [HTTP local](http-local.json) | Cabeçalhos realmente recebidos no Astro Preview, status 404, rota sem barra final, carga de JavaScript e ausência de requisições externas na navegação inicial. |
| [Lighthouse do quiz](lighthouse-quiz.json) | Doze rodadas localmente, três por cenário, incluindo comparação controlada de gzip com o mesmo servidor HTTP/1.1. |
| [Rollback local](rollback-local.json) | Leitura e atualização em uma única origem durante ida e volta ao build anterior, com dados sintéticos. |
| [Calculadora](calculadora-pronta.png) | Captura do seletor hidratado, com 10 dezenas e a estimativa atualizada. A regressão de hidratação atrasou o módulo de forma determinística. |
| [Hospedagem e fontes oficiais](hospedagem.md) | Resultados observados, restrições do Cloud e questões para o proprietário. |

## Limites da compatibilidade

O Playwright tentou instalar Firefox 159.0 (build 1572) e WebKit 27.2 (build 2388). O CDN oficial e o host de fallback recusaram com HTTP 403 e `Domain forbidden`. A tentativa de captura com o Firefox ESR 153.5.1 extraído localmente encerrou por timeout e registrou `/proc/self/uid_map: EROFS`. O WebKitGTK extraído carece de instalação com dependências e processo auxiliar no local esperado. O ensaio anterior detalha essa restrição. Nenhum fluxo foi homologado nesses motores. As listas de testes filtrados foram validadas pelo CLI. [Roteiro no Windows](../../DEVICE-TEST-CHECKLIST.md#motores-em-automação-no-windows) · [Histórico WebKitGTK](../../reports/stage-08-browser-matrix.md)
