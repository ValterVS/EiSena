# Etapa 12.1 · Homologação pré-lançamento

**Classificação proposta da entrega — APPROVED_WITH_RESERVATIONS. Prontidão para lançamento — BLOCKED.** A candidata está funcional no Chromium, com uma correção de hidratação, desindexação verificada e retorno local ensaiado. A publicação depende das verificações operacionais, da fonte oficial, da revisão institucional e dos testes físicos essenciais. [Matriz](../LAUNCH-CHECKLIST.md) · [Ações do proprietário](../OWNER-PRELAUNCH.md)

## Base e versão candidata

Em 09/12/2026, o checkout de `ValterVS/EiSena` estava limpo. O remoto manteve `main` em `ef7bc3b35e3c42cff946500cdc6800ec658f3a22`, com o PR #9 integrado. Os PRs #10 e #11 estão abertos em rascunho para `main`, reportados como sem conflitos, e seus checks Vercel terminaram com sucesso. A branch `fix/prelaunch-validation` parte de `f9be3bf6b9872fdf15e40169956dad5369d4330f` do #11, descendente de `d5630c45a5933d5d1231b20a25aae849b488d087` do #10. A revisão segue essa cadeia. [PR #10](https://github.com/ValterVS/EiSena/pull/10) · [PR #11](https://github.com/ValterVS/EiSena/pull/11)

O código da candidata ficou no commit `f5ced13937fc8b681f655115877629401ea8183c`. O build padrão tem 46 arquivos, 12 rotas e 404, com 1.004.137 bytes. A diferença de 54 bytes em relação à Etapa 11 vem da correção da calculadora. Os documentos e as evidências do commit seguinte ficam fora do build. O ZIP de revisão foi conferido contra o manifesto. [Evidências e manifesto](../evidence/stage-12-1/README.md)

## Defeito encontrado e encerrado

A primeira execução de navegador teve 67 aprovações e uma falha. A seleção da quantidade na calculadora ficava habilitada antes da hidratação. Em reprodução com atraso controlado do módulo, foi possível selecionar 10 dezenas e a hidratação voltou o campo a seis, sem atualizar a estimativa. O campo agora aguarda a leitura inicial do estado, fica habilitado mesmo se o armazenamento retornar uma falha após carregar e mantém o cálculo de 210 combinações após a seleção. O novo teste verifica o estado desabilitado com o módulo retido e exercita a seleção depois de liberar o módulo. Inspeção visual em 390 e 1440 CSS px. [Componente](../../src/features/games/CostCalculator.tsx) · [Teste](../../tests/e2e/games.spec.ts) · [Captura](../evidence/stage-12-1/calculadora-pronta.png)

## Validações

| Comando | Resultado |
| --- | --- |
| `npm ci --cache /tmp/eisena-npm-cache` | 408 pacotes instalados, dependências do projeto preservadas. |
| `npm run check`, `npm run lint`, `npm run format:check` | Aprovados após a correção. Astro sem erros, avisos ou sugestões na checagem. |
| `npm run test` | 151 aprovados em nove arquivos. |
| `npm run quiz:review:check` | Conteúdo editorial e Markdown em sincronia. |
| `npm run build` | Padrão e duas configurações sintéticas aprovados. Aviso preexistente de Shiki e CSP durante o build. |
| `npm run test:e2e` | 69 aprovados em Chromium 156. Inclui teclado, axe, tema, montagem, quiz, persistência, PDF/PNG, Web Share simulado, fallback, CSP e 404. |
| `npm audit --cache /tmp/eisena-npm-cache`, `git diff --check` | Zero vulnerabilidades reportadas e diff sem problemas de whitespace. |

Os comandos Astro usaram `ASTRO_TELEMETRY_DISABLED=1`. As instalações oficiais de Firefox e WebKit foram bloqueadas pelo proxy. O Firefox ESR extraído atingiu timeout e o WebKitGTK carece da instalação nativa dos auxiliares. A validação física e assistiva permanece pendente. Os comandos de seleção de testes e o roteiro físico estão no guia do proprietário. [Compatibilidade](../evidence/stage-12-1/README.md#limites-da-compatibilidade) · [Roteiro físico](../DEVICE-TEST-CHECKLIST.md)

## Segurança, privacidade, persistência e SEO

O Astro Preview serviu as 12 rotas e respondeu 404 no endereço inexistente. Os fluxos conservaram CSP incorporada, origem local e exportação voluntária. A navegação inicial das rotas e da 404 fez apenas requisições à origem local. A suíte também cobriu entrada em texto livre, ausência de respostas nos registros e arquivos, falhas de armazenamento e proteção a envelopes desconhecidos. A varredura de assinaturas comuns no código do runtime e build não encontrou chaves privadas ou tokens no escopo examinado, nem assinaturas conhecidas de publicidade e rastreamento no build. [HTTP observado](../evidence/stage-12-1/http-local.json)

O retorno ao build do #10 foi ensaiado sem mudar a origem. A lista com registros manuais, do quiz e aleatórios, o tema e o grupo mantiveram os envelopes. O limite gravado na candidata apareceu no predecessor. A janela residual de gravação sem Web Locks e o suporte limitado de builds históricas exigem aceitação. A restauração no provedor fica pendente. [Evidência](../evidence/stage-12-1/rollback-local.json) · [Procedimento](../ROLLBACK.md)

No padrão e no preview simulado, os 13 HTML permaneceram com `noindex, nofollow`, sem canonicals, imagem social absoluta ou sitemap. Em produção sintética local, XML e canonicals coincidem em 12 rotas e a 404 continua desindexada. Conferidos robots, Open Graph, imagem institucional e ausência de URLs privadas ou fictícias na candidata. O endereço local `/quiz` sem barra final respondeu 404 no Astro Preview. A política de redirecionamento e os cabeçalhos efetivos do host ficam para a validação operacional. [Metadados](../evidence/stage-12-1/seo-build.json) · [Variáveis da Etapa 12.3](../SEO.md#mudanças-previstas-para-a-etapa-123)

## Desempenho do quiz

Lighthouse 13.7.0, perfil mobile simulado, três rodadas por cenário. Todos os cenários serviram os mesmos arquivos. As sessões usaram cache inicialmente frio e o quiz manteve o sorteio normal das perguntas.

| Servidor local | LCP mediano | TBT mediano |
| --- | ---: | ---: |
| Estático HTTP/1.0 sem compressão | 3,38 s | 0 ms |
| Estático HTTP/1.1 sem compressão | 3,20 s | 0 ms |
| Mesmo HTTP/1.1 com gzip de HTML/JS/CSS | 2,10 s | 0 ms |
| Astro Preview com gzip observado | 2,11 s | 0 ms |

O enunciado hidratado da primeira pergunta foi o elemento de LCP em 9 de 12 rodadas. O catálogo é buscado no cliente e a fonte DM Sans é local. No teste HTTP/1.1, o catálogo transferiu cerca de 29,2 kB sem compressão e 10,2 kB com gzip. A fonte transferiu cerca de 37,1 kB nos dois cenários. A compressão explica a maior parte da diferença reproduzida no laboratório. O JS inicial ficou em 73.527 bytes em gzip na home e 93.021 no quiz. A verificação do cache e da compressão efetiva no host e as métricas de campo seguem pendentes. O algoritmo do quiz e o carregamento de fontes foram preservados. [Rodadas, métricas e transferências](../evidence/stage-12-1/lighthouse-quiz.json) · [Auditoria de rede](../evidence/stage-12-1/http-local.json)

## Hospedagem, fontes e decisões pendentes

O painel da Vercel, o preview do #11 e a documentação oficial de planos, preços, limites, proteção e rollback retornaram CONNECT 403 no Cloud. O plano efetivo, tráfego e largura de banda, condições pessoal/comercial, proteção privada, custos e suporte a futuras integrações seguem sem confirmação. O status do GitHub sinaliza o gatilho automático e não comprova as configurações do ambiente. Antes de integrar, confirmar especialmente os gatilhos de produção. [Fontes e resultados](../evidence/stage-12-1/hospedagem.md) · [Roteiro do painel](../OWNER-PRELAUNCH.md#inspeção-visual-na-vercel)

O mesmo bloqueio impediu atualizar a confirmação da Caixa. Permanecem o universo 01–60, a seleção de 6–20 e a referência de R$ 6,00 conforme evidência externa de 08/12/2026. A ferramenta de conferência continua manual. Sobre, Privacidade, Termos e Jogo responsável estão transcritos para revisão, com campos para responsável, contato, hospedagem e retenção. O catálogo aguarda aceite editorial. [Textos integrais](stage-12-1-institutional-review.md) · [Catálogo](../content/quiz-catalog.md)

A candidata segue sem anúncios e analytics. A análise de monetização depende do plano, das políticas vigentes e de autorização comercial separada. O custo adicional desta etapa foi **R$ 0**. A árvore limpa, os commits, o SHA remoto, as dependências e o status de eventual preview automático são confirmados no PR em rascunho. Integração, Etapa 12.2, publicação e indexação aguardam autorização expressa. [Avaliação comercial](../COMMERCIAL-READINESS.md) · [PR da candidata](https://github.com/ValterVS/EiSena/pulls?q=is%3Apr+head%3Afix%2Fprelaunch-validation)
