# Etapa 08 — Auditoria de acessibilidade, responsividade e navegadores

**Classificação proposta** `APPROVED_WITH_RESERVATIONS` · **Auditoria** 8 de dezembro de 2026 · **Revisão** [PR #8 em rascunho](https://github.com/ValterVS/EiSena/pull/8)

## Resumo e ambiente inicial

A auditoria cobriu as 12 rotas públicas do build e o resultado dentro de `/quiz/`. Corrigiu sete defeitos reproduzidos, preservou as regras e os vetores do quiz e manteve as 12 páginas estáticas. Foram aprovados 142 testes unitários e 58 testes de navegador. A matriz WCAG 2.2 registra os cenários testados e os que dependem de revisão complementar. [Defeitos](stage-08-defects.md) · [Matriz WCAG](stage-08-wcag-matrix.md)

A árvore de `/workspace/EiSena` estava limpa em `feat/complementary-tools`, no SHA remoto `de5df1967abe351057b1ddec239a9335200d1c37`. A `main` remota estava em `f2e38790d5e744769bc7ab9b40bb219937241074`. Os PRs [#6](https://github.com/ValterVS/EiSena/pull/6) e [#7](https://github.com/ValterVS/EiSena/pull/7) estavam abertos em rascunho. A branch `fix/accessibility-and-responsive-layouts` partiu do head do #7, que inclui o head do #6, `6a7fc107dd71f171cced4bb5c8a5a00c1ce00702`. O PR #8 aponta para `main`. A ordem de integração é #6, #7 e #8, sob aprovação do proprietário.

No Cloud, foram usados Debian 13, Node 24.22.3, npm 11.19.1, Astro 7.4.14, Playwright 1.65.2, Chromium 156.0.8078.79, axe-core 4.14.1 e Poppler 26.05.0. A tentativa adicional de Firefox ESR e WebKitGTK encontrou bloqueios do ambiente. Navegadores e leitores físicos constam do roteiro. [Matriz de navegadores e APIs](stage-08-browser-matrix.md)

## Rotas e estados

| Escopo | Caminhos | Estados exercitados |
| --- | --- | --- |
| Estrutura e navegação | `/`, `/sobre/`, `/privacidade/`, `/termos/`, `/jogo-responsavel/` | Título, landmarks, hierarquia, navegação sem JavaScript, contador, link de salto, tema, falha de gravação da preferência e rodapé. |
| Combinações e despesas | `/montar-jogos/`, `/meus-jogos/`, `/calculadora/` | Grade de 60 dezenas, 6 a 20 selecionadas, limite máximo, rascunho, edição, duplicidade, 20 dezenas, valor extenso, limite inválido, remoção, lista vazia e cheia, exclusão, seleção para PDF, falhas do armazenamento e duas abas. |
| Quiz e cartões | `/quiz/` | Perguntas, progresso, escolha de rádio e resposta livre, contagem de caracteres, erro, avanço e retorno, resultado na mesma rota, inclusão voluntária, formatos de cartão, temas, cópia, compartilhamento simulado e fallback, reinício. |
| Ferramentas complementares | `/gerador/`, `/bolao/`, `/resultados/` | Sorteio, duplicidade, falha simulada, escolhas de grupo, divisão residual, edição, exclusão, divergência do registro de origem, persistência, resultado manual inválido, comparação de até 20 dezenas. |

O projeto possui 12 rotas estáticas. O resultado do quiz é um estado interativo de `/quiz/`. O build não possui página 404 própria. Os estados da tabela reúnem a suíte anterior preservada e as regressões adicionadas.

## Matriz de responsividade

A matriz automatizada percorreu as 12 rotas, com um título de primeiro nível por página, com ambos os temas nas 16 janelas abaixo. Verificou ausência de overflow horizontal do documento, largura máxima de 1040 CSS px do conteúdo principal e centralização com tolerância de 1 CSS px em 2560 e 3440. A inspeção visual usou amostras da home, montagem, lista, calculadora, quiz, organizador e conferência. [Evidências](../evidence/stage-08/README.md)

| Perfil | Viewports em CSS px | Resultado |
| --- | --- | --- |
| Mobile em retrato | 320×568, 360×640, 375×667, 390×844, 414×896, 430×932 e 480×800 | Layout em coluna, controles e dezenas legíveis nos cenários. Inspeção por toque emulado separada. |
| Paisagem e tablet | 600×360, 768×1024, 820×1180 | Sem overflow documentado. Uma janela em paisagem curta e duas de tablet em retrato. |
| Desktop | 1024×650, 1280×720, 1440×900, 1920×1080 | Colunas e estados de conferência, lista e organizador exercitados. |
| Ultrawide | 2560×1080 e 3440×1440 | Conteúdo centralizado, fundo contínuo e largura máxima preservada. |
| Altura reduzida | 390×350, 390×380 e 320×560 | Campos focados visíveis em quiz, moedas, nome, participantes e entrada manual. Falha de tema testada com texto ampliado. |

A matriz básica totaliza 384 combinações de rota, tema e viewport. Outras 24 verificações aplicam texto a 200% via CSS e espaçamento WCAG a 320 CSS px. Os ensaios de altura reduzida simulam quanto do conteúdo permanece visível enquanto um teclado ocupa espaço. Os modos declarados são `decimal` para o valor, `numeric` para participantes e dezenas, e entrada textual padrão para o nome e a resposta livre. A inspeção de toque usou o perfil Pixel 7 do Playwright, sem hardware Android.

O zoom de página real do Chromium foi acionado por atalhos da janela nativa em Xvfb. Em cinco rotas, home, montagem, quiz, calculadora e conferência, a janela de 1280 CSS px a 100% passou a 640 CSS px a 200% e 320 CSS px a 400%. As 20 medições, duas ampliações em cinco rotas e dois temas, conservaram a largura sem overflow. [Medições](../evidence/stage-08/zoom.jsonl) · [Captura](../evidence/stage-08/zoom-navegador-400.png)

## Semântica, foco e contraste

A automação verificou `lang="pt-BR"`, título de documento, um cabeçalho, um `main`, um rodapé e um H1 por rota, e ausência de `tabindex` positivo. A inspeção das jornadas confirmou botões e links nativos, legendas dos rádios, nomes da grade, listas, alertas e rótulos dos campos. A árvore acessível mostrou o contador global, a dezena pressionada, o rádio selecionado, o progresso, o texto do limite com erro e a conferência com coincidências e aviso de origem manual. Nenhum leitor de tela real estava disponível. [Árvore](../evidence/stage-08/arvore-acessivel.txt)

A navegação por teclado cobre Tab, Shift+Tab, Espaço, Enter, setas, Escape e o atalho de conteúdo. Os fluxos auditados levam o foco à pergunta seguinte, ao erro de resposta livre, ao resultado do quiz, ao campo da conferência inválida e ao resumo de coincidências. O diálogo individual ou coletivo começa em Cancelar. Escape devolve o foco ao acionador. A confirmação bem-sucedida leva ao título da lista. Ações assíncronas que ficavam temporariamente indisponíveis agora preservam foco e têm guardas de execução. O campo monetário volta ao foco ao corrigir valor inválido ou após a retirada do botão de remoção focado. O risco de repetir uma gravação foi testado com uma única requisição na fila Web Locks.

Os alvos amostrados no perfil de toque incluem o alternador com 44×44 CSS px, as dezenas com aproximadamente 44,3×44 CSS px, os rótulos de alternativas com 44 CSS px de altura e os botões PDF, Editar e Excluir com 44 CSS px de altura. A avaliação WCAG 2.2 usa 24 CSS px como mínimo, com exceções previstas. Coincidências usam marca, contagem e nomes explícitos. A grade expõe estado pressionado e o quiz usa rádios nativos. Em movimento reduzido, a transição do cartão de ferramenta tem duração zero. [Contraste sRGB medido](../evidence/stage-08/contraste.md)

O axe-core 4.14.1 registrou **31 varreduras** na nova suíte, **zero violações** e **um resultado inconclusivo**, `color-contrast` no símbolo ✓ de nove dezenas coincidentes. A inspeção confirmou cor branca sobre verde `#146c36`, razão 6,51:1, e a presença de contagem e lista textual. O símbolo decorativo é oculto na árvore. Nenhuma regra foi suprimida nessas varreduras. [Saída do axe](../evidence/stage-08/axe.json)

## PDF, cartões e APIs

A regressão do Chromium baixou PDFs individuais, coletivos e de seleção, verificou páginas A4 e leu documentos de 1, 2, 10 e 50 registros. Poppler confirmou em dois PDFs sintéticos recém-gerados 595,28×841,89 pt, 1 e 5 páginas, acentos e texto extraível. Os documentos continham, respectivamente, 20 dezenas e total de R$ 232.560,00, e 50 registros e total de R$ 232.854,00. Os avisos e a numeração de páginas foram conferidos no texto extraído e em páginas rasterizadas. O PDF é predominantemente branco, tem texto selecionável e é sem marcação estrutural. A conformidade PDF/UA permanece sem avaliação. [Página com 20 dezenas](../evidence/stage-08/vinte-dezenas-1.png) · [Última página de 50 registros](../evidence/stage-08/cinquenta-5.png)

A suíte baixou os PNGs das quatro combinações de formato e aparência, verificou as dimensões de 1080×1080 e 1080×1920, o texto de transparência da prévia, a constância das dezenas e a ausência de dados do quiz nos artefatos. Um PNG quadrado adicional foi aberto para inspeção, com 1080×1080 e 146.552 bytes nesta execução. A cópia e o fallback textual foram testados, assim como o compartilhamento simulado de arquivo e texto, indisponibilidade, cancelamento e falha. Web Crypto, LocalStorage, Web Locks, Canvas, Blob, Object URLs, Clipboard, Web Share e fontes estão na matriz. [Matriz de APIs](stage-08-browser-matrix.md)

## Desempenho

A medição comparou os mesmos servidores estáticos locais, usando perfis limpos do Chromium. Foram somados os bytes dos arquivos produzidos, sem tamanhos de diretórios. Para JavaScript inicial, foram identificados os módulos solicitados até a rede ficar ociosa e somados os respectivos tamanhos em gzip. [Medição](../evidence/stage-08/build.json)

| Métrica | Base Etapa 07 | Etapa 08 | Variação |
| --- | ---: | ---: | ---: |
| Build, bytes | 929.584 | 930.654 | +1.070 |
| HTMLs estáticos | 12 | 12 | 0 |
| Home, JavaScript inicial em gzip | 73.421 B | 73.421 B | 0 |
| Quiz, JavaScript inicial em gzip | 92.869 B | 92.897 B | +28 B |
| Meus jogos, JavaScript inicial em gzip | 79.133 B | 79.342 B | +209 B |

As amostras da home, quiz e Meus jogos registraram apenas requisições na própria origem. A ilha da home continua sem catálogo ou código das outras ferramentas. O catálogo aparece no carregamento do quiz e o módulo de PDF foi solicitado somente após acionar o botão. A geração de cartões continua sob demanda. Dependências e código de domínio conferidos contra a base sem alterações.

## Validações, evidências e revisão

| Comando ou inspeção | Resultado |
| --- | --- |
| `npm ci --cache /tmp/eisena-npm-cache` | 408 pacotes instalados com o lockfile existente. |
| `ASTRO_TELEMETRY_DISABLED=1 npm run check` | 82 arquivos, 0 erros, avisos ou sugestões. A primeira tentativa sem a variável encontrou restrição de escrita da configuração de telemetria no Cloud. |
| `npm run lint` e `npm run format:check` | Aprovados. |
| `npm run test` | 142 de 142 aprovados, em oito arquivos. |
| `npm run quiz:review:check` | Catálogo Markdown sincronizado com o TypeScript. |
| `ASTRO_TELEMETRY_DISABLED=1 npm run build` | 12 páginas e 41 arquivos. |
| `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/chromium ASTRO_TELEMETRY_DISABLED=1 npm run test:e2e` | 58 de 58 aprovados, sem testes ignorados. A suíte anterior de 45 foi preservada e recebeu 13 testes novos. Os testes de exclusão existentes acrescentaram a confirmação individual. Um seletor de rótulo sensível a maiúsculas e minúsculas foi corrigido na iteração inicial da auditoria. |
| `npm audit --cache /tmp/eisena-npm-cache` e `git diff --check` | 0 vulnerabilidades reportadas e verificação de diff aprovada. |
| Inspeções adicionais | Zoom real com Chromium e Xvfb, árvore Chromium via CDP, contraste sRGB, Playwright com toque, `pdfinfo`, `pdftotext` e `pdftoppm`, inspeção visual de capturas. |

A auditoria entrega 33 capturas sintéticas, uma matriz WCAG, a matriz de navegadores e APIs, resultados do axe e instruções para o proprietário no Windows, Android e iPhone. O roteiro contém os comandos de instalação, validação e execução local, além da verificação de HTTPS, teclado, impressão e leitores de tela. [Evidências](../evidence/stage-08/README.md) · [Roteiro](../DEVICE-TEST-CHECKLIST.md) · [Suíte de auditoria](../../tests/e2e/accessibility.spec.ts)

## Git, custos e ressalvas

Os commits `fix: improve keyboard focus and reflow` (`afbc06d`), `fix: show the full card format` e `docs: record accessibility audit` ficam na branch remota `fix/accessibility-and-responsive-layouts`. A ponta remota e o estado de conflitos são verificáveis no PR em rascunho para `main`. A ancestralidade dos PRs #6 e #7 foi preservada. Custo adicional de R$ 0. A aplicação segue sem publicação nesta etapa. [Commits do PR #8](https://github.com/ValterVS/EiSena/pull/8/commits)

Firefox, WebKit, Windows nativo, Safari macOS e iPhone, Android físico, leitores de tela, impressão e compartilhamento nativo real ainda limitam a classificação. Na matriz WCAG, as segundas formas de localizar cada rota, o foco em navegadores móveis nativos e os anúncios de status por leitores de tela seguem parciais. Continuam as ressalvas de concorrência entre abas sem Web Locks, compatibilidade de builds antigas com novas origens, fonte oficial direta da Caixa e aprovação editorial do catálogo. A etapa aguarda revisão expressa do proprietário. A documentação de evidências serve de referência para a próxima etapa.
