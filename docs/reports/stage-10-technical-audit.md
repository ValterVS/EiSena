# Etapa 10 — Auditoria técnica do EiSena

**Classificação proposta** `APPROVED_WITH_RESERVATIONS` · **Auditoria** 9 de dezembro de 2026, horário de Brasília · **Revisão** [PR da auditoria](https://github.com/ValterVS/EiSena/pulls?q=is%3Apr+head%3Afix%2Ftechnical-audit)

A auditoria corrigiu a perda de preferências e rascunhos incompatíveis, a substituição de limites desatualizados e a confirmação de escritas com conflito observado. O build passou a ter CSP com hashes, página 404 própria e avisos de licenças do runtime distribuído. Os 211 testes passaram. Regras matemáticas, quiz, gerador, modelos de exportação e dependências foram preservados. A hospedagem ainda precisa de verificação antes de uma publicação. [Achados](stage-10-findings.md) · [Matriz de prontidão](stage-10-readiness.md)

## Base, ambiente e inventário

A árvore inicial em `/workspace/EiSena` estava limpa na branch `refactor/visual-polish`, com SHA `f5edd8cd371f2973f8f464440cc4bae22af74ede`. GitHub confirmou o [PR #9](https://github.com/ValterVS/EiSena/pull/9) integrando a `main` no SHA `ef7bc3b35e3c42cff946500cdc6800ec658f3a22`. A branch `fix/technical-audit` partiu desse merge e inclui os PRs #6, #7 e #8. O Cloud informou uma instância operacional com portal SSH. A aplicação e a versão histórica foram servidas em loopback durante os ensaios.

Foram consultados AGENTS.md, README, documentação técnica e de produto, relatórios 02 a 09, especificação do quiz e roteiro físico. O ambiente efetivo foi Debian 13, Node 24.22.3, npm 11.19.1, Astro 7.4.14, React/React DOM 19.3.1 e TypeScript 6.0.3. A instalação limpa usou o lockfile v3. Vite 8.4.2 e Rolldown 1.3.4 fazem o build. Vitest 5.1.2, Playwright 1.65.2, Chromium 156.0.8078.79, axe-core 4.14.1, Poppler 26.05.0 e Lighthouse 13.7.0 foram usados na validação. O Lighthouse ficou em diretório temporário, fora das dependências do projeto. [Inventário de versões, scripts e APIs](../evidence/stage-10/inventario.json)

| Item | Inventário confirmado |
| --- | --- |
| Rotas | `/`, `/montar-jogos/`, `/meus-jogos/`, `/calculadora/`, `/quiz/`, `/gerador/`, `/bolao/`, `/resultados/`, `/sobre/`, `/privacidade/`, `/termos/`, `/jogo-responsavel/`. Mais `404.html` como documento de erro. |
| Ilhas | Tema e contador global em todas as páginas. Uma ilha de ferramenta em cada uma das sete rotas interativas. Cada rota hidrata duas ou três ilhas. |
| LocalStorage | `eisena:games` com combinações v1 e limite em centavos ou nulo. `eisena:local-group` com cópias versionadas, nome opcional, participantes e entradas. `eisena:preferences:appearance` com preferência v1 claro ou verde. |
| SessionStorage | `eisena:game-draft:new` e `eisena:game-draft:<id>`, envelopes v1, seleção e registro original quando em edição. Quiz e conferência guardam entradas em memória. |
| Recursos e serviços | Trevo SVG, DM Sans WOFF2, licenças, estilos sem JavaScript, HTML e módulos estáticos. Nenhum backend ou fonte externa consumida pelo aplicativo nos percursos observados. `vercel.json` prepara cabeçalhos. |

## Segurança, configuração e dependências

A revisão auditou código, fronteiras de armazenamento e exportação, componentes, parâmetros de edição e saída de build. Buscas estáticas por fontes e destinos verificaram eventos, URLs, logs, renderização HTML e padrões de credenciais em arquivos rastreados e na saída. Nenhum segredo foi localizado pelos padrões utilizados. A edição valida um ID hexadecimal e procura o registro na lista local. Dados v1 inválidos e versões desconhecidas foram recusados. React mantém os valores como texto. A interpolação de HTML na inicialização do tema recebe somente o arquivo estático de confiança que entra no hash do build. [Modelo de ameaças](stage-10-threat-model.md)

O teste usou texto literal com sinais de marcação no quiz, registrou as requisições de origem, recuperou o tema após recarga e gerou a prévia Blob. A resposta ficou em memória e não apareceu na URL ou nas chaves de armazenamento. A inspeção do código não encontrou logs de respostas. URLs de edição podem ter um ID local e a política de referrer usa `no-referrer`. Arquivos exportados, nomes de arquivos e resumos excluem respostas, identificadores internos, digest, semente e limite pessoal. As requisições nas rotas, quiz e exportações se restringiram a recursos próprios ou URLs Blob. O tráfego do provedor de hospedagem fica fora dessa amostra.

A CSP do Astro é emitida antes do bootstrap e autoriza scripts e estilos calculados pelo build. `default-src`, `connect-src` e fontes se restringem à própria origem. Imagens aceitam também `blob:`. Objetos, rebase e envio HTML de formulários são bloqueados nessa política. As tarefas hidratadas continuam usando seus fluxos já existentes. Os testes de zoom passaram a receber seu CSS de ensaio pela própria origem, com as mesmas asserções e a CSP ativa. A versão sem JavaScript usa uma folha local dentro de `noscript`. O arquivo estático tem meta de referrer e `noindex, nofollow`, inclusive na 404.

A configuração HTTP em `vercel.json` prepara `frame-ancestors 'none'`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer` e restrições para câmera, geolocalização, microfone, pagamentos e USB. Os fluxos de Clipboard e Web Share permanecem sujeitos ao navegador e ao contexto seguro. A CSP de HTML, a 404 e o referrer em meta foram observados no Astro Preview. Os cabeçalhos de Vercel, HSTS e o HTTP de rotas inexistentes na hospedagem continuam por verificar. [Inventário e medições locais](../evidence/stage-10/README.md)

O lockfile contém 500 entradas com integridade e URLs do registro npm. O único sinalizador de script de instalação no lockfile é `fsevents`, opcional para macOS. O `npm audit` integral e com `--omit=dev` reportou zero alertas. `pdf-lib` 1.17.1 é a versão estável indicada pelo registro na consulta. Foram revisados `@pdf-lib/standard-fonts`, `@pdf-lib/upng`, `pako` e `tslib` resolvidos pelo PDF. Os avisos de React, Astro, Vite e Rolldown foram incluídos nos recursos estáticos junto aos avisos já existentes de PDF e fonte. As versões e o lockfile foram preservados. O resultado depende do alcance do registro de advisories e da árvore auditada. [Auditorias npm](../evidence/stage-10/README.md#dados-e-execuções)

## Integridade, concorrência e compatibilidade

A base sobrescrevia envelopes sintéticos v2 de tema e rascunho após uma edição e deixava a aba com valor antigo substituir o limite recém-gravado em outra aba. A entrega preserva a versão incompatível e informa falha de persistência. O limite conserva a edição pendente e exige uma nova ação se o valor observado ao começar mudou. Jogos e grupos revalidam a representação persistida antes da escrita e verificam o valor após `setItem`. Essas verificações detectam conflitos observáveis. O fallback de LocalStorage continua sujeito a corrida entre chamadas.

Em Chromium foram executadas seis rodadas de inclusões e seis de exclusões em duas abas por modalidade, tanto com Web Locks quanto com sua indisponibilidade simulada. Houve dois registros ao fim de cada rodada de inserção e zero ao fim de cada rodada de exclusão de registros distintos. Edição obsoleta e atualização divergente de grupo foram recusadas, e o contexto privado separado começou vazio. Os testes controlados de armazenamento também exercitam alterações no intervalo entre leitura e escrita e após a escrita. A matriz de regressão verifica contador, atualização entre abas, rascunho, falhas de quota, bloqueio e opções incompatíveis. [Resultados de concorrência](../evidence/stage-10/concorrencia.json)

Os builds históricos `cf14082` e `6a7fc10` foram recriados a partir dos respectivos lockfiles. O primeiro só entende origem manual e o segundo entende manual e quiz. Ambos avisaram sobre o conjunto sintético moderno com origem aleatória e preservaram os quatro registros. O build atual abriu a lista. Não se introduziu migração de dados. O piso para restaurar uma aplicação com origens recentes continua uma versão que as reconheça. [Medições de compatibilidade](../evidence/stage-10/medicoes.json) · [Estratégia de rollback](../ROLLBACK.md)

## Regras, quiz e conferência

- **Estimativas e fronteiras.** As 15 quantidades de 6 a 20 foram comparadas com `math.comb(n, 6) × 600` do Python. Fora dessa faixa, 5 e 21 foram rejeitados. O máximo de R$ 232.560,00 e as divisões em quatro casos, inclusive no limite de inteiros seguros, coincidiram. A formatação mantém BRL e centavos inteiros. [Resultados independentes](../evidence/stage-10/domain.json)
- **Quiz e sorteio.** Catálogo de 120 perguntas preservado. Vetores de `eisena-quiz-v1` reexecutados, incluindo NFKC, limites em pontos de código, ordem canônica, serialização, SHA-256, rejeição e falha da fonte. O gerador mantém Web Crypto e seleção sem reposição. Em 2.048 seleções sintéticas internas, todas tiveram seis dezenas distintas, crescentes, de 1 a 60. As operações não alteram as probabilidades da loteria. [Especificação](../QUIZ-ALGORITHM.md)
- **Grupo e conferência.** Os snapshots do grupo preservam as dezenas guardadas e sinalizam registro de origem alterado ou removido. Participantes, centavos residuais, persistência inválida e dados ausentes foram exercitados. A conferência recusa entradas incompletas, repetidas ou fora da faixa e conserva o aviso de origem manual. Os testes incluem comparação com 20 dezenas. [Arquitetura](../ARCHITECTURE.md#ferramentas-complementares)
- **Fontes oficiais.** Em 09/12/2026, `curl` de leitura pelo proxy do Cloud recebeu HTTP CONNECT 403 no [portal Mega-Sena](https://loterias.caixa.gov.br/Paginas/mega-sena.aspx) e no [endpoint da Caixa](https://servicebus2.caixa.gov.br/portaldeloterias/api/megasena). As respostas de origem, termos e CORS não puderam ser avaliados. O preço e os limites permanecem fundamentados na evidência externa de 08/12/2026. A conferência manual continua disponível. [Evidência das regras](../../src/config/lottery-evidence.ts)

## PDF, cartões e compartilhamento

O navegador baixou novos PDFs de 4 e 50 registros e as quatro variantes PNG. O Poppler confirmou A4 de 595,28 × 841,89 pt, 1 e 5 páginas, texto extraível, separação de registros de 20 dezenas, cabeçalhos, paginação e totais R$ 232.578,00 e R$ 232.854,00. Os documentos contêm os avisos recreativos. A inspeção de texto e bytes não encontrou o marcador privado sintético, os identificadores testados ou o limite pessoal. O PDF é sem tags estruturais. A suíte cobre a falha de geração e a guarda durante cliques repetidos. [PDFs e inspeção](../evidence/stage-10/README.md#exportações)

Os PNGs têm 1080 × 1080 ou 1080 × 1920, com os mesmos seis números nas quatro variantes e sem blocos de texto ou EXIF. A inspeção visual confirmou dimensões, margens, contraste e avisos. No ensaio instrumentado de troca de formato, aparência e downloads, após 31 segundos simulados por download havia no máximo uma URL ativa de prévia. Após fechar a prévia havia zero. Esse método mede o ciclo de vida das URLs, sem extrapolar o uso de memória de todos os navegadores. A API de compartilhamento foi testada por simulação nos estados disponível, cancelada, com erro e indisponível. O fallback da cópia foi exercitado. Os downloads foram reais no Chromium local. [Medições](../evidence/stage-10/medicoes.json)

## Desempenho, arquitetura e build

| Métrica | Base | Entrega |
| --- | ---: | ---: |
| Arquivos em `dist` | 41 | 44 |
| HTML estático | 12 | 13, incluindo o documento 404 |
| Build total | 931.697 B | 961.173 B |
| Home · JavaScript inicial gzip | 73.421 B | 73.527 B |
| Quiz · JavaScript inicial gzip | 92.916 B | 93.021 B |
| Meus jogos · JavaScript inicial gzip | 79.391 B | 79.569 B |

Os módulos efetivamente solicitados na primeira visita foram somados em gzip. O relatório por rota inclui ilhas, fontes, requisições e ausência de requisições externas. O catálogo aparece somente no quiz. PDF e Canvas de cartão carregam após a ação. Os avisos de licença, documento 404 e hashes da política explicam a maior parte do aumento em disco. A medição com 400 registros, em uma execução local, observou 202 ms da navegação até a lista, 340 ms na calculadora, 158 ms no grupo e 432 ms da ação até a lista comparada na conferência. O PDF de 50 registros terminou em cerca de 1,2 s no cenário medido. A auditoria preservou a separação entre domínio puro, ilhas por rota e armazenamento versionado. A galeria editorial, protótipos, relatórios e capturas ficaram fora de `dist`. Dois builds locais consecutivos tiveram os mesmos hashes nos 44 arquivos. [Medições](../evidence/stage-10/medicoes.json) · [Hashes](../evidence/stage-10/build.sha256)

### Lighthouse

Lighthouse 13.7.0 em Chromium headless, 2 execuções por rota e perfil em cada build com o mesmo servidor Python estático em loopback. O perfil mobile simulou CPU com fator 4, RTT de 150 ms e rede de 1.638,4 Kbit/s. Desktop usou a predefinição correspondente. Foram feitas oito execuções adicionais da entrega no Astro Preview para observar a variação no servidor local. Os valores são medianas de duas execuções e pontuações no intervalo observado.

| Perfil e rota | LCP base → entrega | CLS base → entrega | TBT base → entrega | Pontuação de performance base → entrega |
| --- | --- | --- | --- | --- |
| Mobile · home | 2,48 → 0,75 s | 0,00 → 0,00 | 0 → 0 ms | 97–98 → 100 |
| Mobile · quiz | 3,38 → 3,38 s | 0,04 → 0,03 | 0 → 0 ms | 92 → 92 |
| Desktop · home | 0,57 → 0,20 s | 0,01 → 0,01 | 0 → 0 ms | 100 → 100 |
| Desktop · quiz | 0,73 → 0,70 s | 0,03 → 0,03 | 0 → 0 ms | 100 → 100 |

Acessibilidade e boas práticas ficaram em 100 nas combinações comparáveis. SEO preliminar mediu 63 com a diretiva de desindexação ativa. O maior elemento do quiz mobile foi o enunciado, que depende de hidratação e carregamento local do catálogo. Seu LCP ultrapassou a meta de laboratório de 2,5 s no servidor estático e ficou em 2,18 s no Astro Preview. A diferença indica sensibilidade ao cenário de ensaio. Reavaliar com o ambiente de entrega escolhido. Não foram coletadas métricas de campo. [Runs e condições](../evidence/stage-10/lighthouse.json)

## Vercel, navegadores e dispositivos

O GitHub confirmou o check Vercel do PR #9 e um check Vercel `success` também no commit de merge `ef7bc3b`. O bot identificou o ambiente do PR #9 como preview. O painel informado e a URL de preview do PR #9 devolveram 403 no túnel do Cloud. Assim, a branch efetiva de produção, visibilidade da prévia, configuração do build remoto, cabeçalhos HTTP e gatilhos de promoção não foram verificados. Um merge pode atualizar a produção se a branch de destino estiver vinculada. O proprietário deve conferir isso no painel antes de autorizar operações que possam publicar. A sincronização do PR da auditoria pode acionar um preview automático pelo vínculo existente. [PR anterior e checks](https://github.com/ValterVS/EiSena/pull/9/checks) · [Procedimento operacional](../ROLLBACK.md)

- **Chromium** aprovado na suíte local. O fallback sem Web Locks foi simulado no mesmo motor.
- **Firefox e WebKit** `BLOCKED`. As tentativas `npx playwright install firefox webkit` e `npx playwright install webkit` receberam 403 do CDN e do fallback. O Firefox ESR 153.5.1 existente não abriu a página headless e o processo reportou `/proc/self/uid_map: EROFS`. O helper autorizado de pacotes nativos não está disponível. Os limites anteriores de WebKitGTK continuam documentados.
- **Dispositivos físicos** `NOT_TESTED`. Windows, Safari macOS/iOS, Android, leitores de tela, impressão, teclado virtual real e compartilhamento real exigem o roteiro do proprietário. A prévia existente só atende esse uso após confirmação de acesso restrito e versão. A auditoria não comprova WCAG ou PDF/UA integrais. [Roteiro físico](../DEVICE-TEST-CHECKLIST.md)

## Validação e revisão do proprietário

| Comando | Resultado |
| --- | --- |
| `npm ci --cache /tmp/eisena-npm-cache` | 408 pacotes instalados na plataforma auditada. |
| `ASTRO_TELEMETRY_DISABLED=1 npm run check` | 86 arquivos, 0 erros, avisos ou sugestões. |
| `npm run lint` e `npm run format:check` | Aprovados. Foi formatado o helper CSS após a checagem intermediária. |
| `npm run test` | 146 aprovados em 8 arquivos, quatro a mais. |
| `npm run quiz:review:check` | Fonte e Markdown sincronizados. |
| `ASTRO_TELEMETRY_DISABLED=1 npm run build` | Build estático funcional, com 12 rotas e 404. |
| `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/chromium ASTRO_TELEMETRY_DISABLED=1 npm run test:e2e` | 65 aprovados, cinco a mais. Na primeira execução a CSP recusou CSS inline de 18 testes. O CSS de ensaio passou à mesma origem e as asserções foram preservadas. |
| `npm audit --cache /tmp/eisena-npm-cache` e `npm audit --omit=dev --cache /tmp/eisena-npm-cache` | Zero vulnerabilidades reportadas. |
| `git diff --check` | Aprovado antes dos commits. |
| Axe 4.14.1 | 31 varreduras registradas no conjunto de acessibilidade, zero violações e um inconclusivo já conhecido sobre o símbolo decorativo de coincidência. |

No PowerShell, instale Node 24 e npm 11, entre na branch do PR e configure `$env:ASTRO_TELEMETRY_DISABLED = '1'`. Execute `npm ci`, `npm run build`, `npx playwright install chromium`, `npm run test:e2e` e `npm run preview -- --host 127.0.0.1 --port 4321`. Abra `http://127.0.0.1:4321/` para a checagem local. [Roteiro com comandos e cenários](../DEVICE-TEST-CHECKLIST.md)

Os commits `fix: protect local data and browser boundaries` (`3f47fc2`) e `docs: record technical audit` ficam em `fix/technical-audit`. O PR em rascunho aponta para `main` e preserva a ancestralidade do PR #9. O SHA final e a comparação podem ser verificados no PR. A auditoria teve R$ 0 de novas despesas e a aplicação não foi promovida a produção pela etapa. A preparação da Etapa 11 aguarda aprovação expressa. [Evidências](../evidence/stage-10/README.md) · [Prontidão](stage-10-readiness.md)
