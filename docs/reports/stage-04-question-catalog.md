# Etapa 04 · Catálogo de perguntas

## Entrega e ponto de partida

A edição `1.0.0` reúne 120 perguntas originais em português brasileiro, 630 alternativas predefinidas e suporte a resposta personalizada em todas as perguntas. O catálogo tem validação automatizada, testes de contrato e duas formas de revisão geradas a partir da fonte TypeScript. [Catálogo completo](../content/quiz-catalog.md) · [Como abrir a galeria](../../README.md#revisar-o-catálogo-do-quiz)

O checkout Cloud começou com árvore limpa em `feat/game-management`, no commit `ce9181c038d49622db3ade4bf98507ebda29a722`. O remoto `origin` apontava para `ValterVS/EiSena`. A `main` remota estava em `85328c9e007a897fda38b9012308fdbb72481393`. A inspeção incluiu `AGENTS.md`, os documentos de produto, arquitetura, UX, design, qualidade, decisões e roadmap, o relatório da Etapa 03, o protótipo aprovado e a rota provisória do quiz.

O PR #3 estava aberto com destino à `main`. A branch `feat/question-catalog` partiu de `ce9181c` para preservar a ancestralidade da montagem manual, da lista e da calculadora. A revisão pode começar pelo diff `ce9181c...feat/question-catalog`. Integrar o PR #3 primeiro e conferir o diff do catálogo antes de integrar o novo PR. [PR #3](https://github.com/ValterVS/EiSena/pull/3)

## Arquitetura, contratos e distribuição

[`catalog.ts`](../../src/content/quiz/catalog.ts) agrega os módulos temáticos de `src/content/quiz/questions/`. O registro tipado de categorias fornece IDs e rótulos. `QuestionCatalog` fixa a versão, o locale `pt-BR`, as categorias, as perguntas e `CustomAnswerPolicy`. `QuizQuestion` exige um enunciado, uma categoria válida, cinco ou seis entradas `QuizOption` e `allowsCustomAnswer: true`. `QuizAnswer` representa uma escolha como `option` com `optionId` ou `custom` com texto. O processamento futuro associa esse valor à pergunta e à versão da sessão. [Contratos TypeScript](../../src/content/quiz/types.ts)

| Categoria | Perguntas | Com cinco opções | Com seis opções | Alternativas |
| --- | ---: | ---: | ---: | ---: |
| Personalidade | 10 | 8 | 2 | 52 |
| Cotidiano | 10 | 7 | 3 | 53 |
| Sentimentos | 10 | 7 | 3 | 53 |
| Momento atual | 10 | 8 | 2 | 52 |
| Gostos pessoais | 10 | 6 | 4 | 54 |
| Comidas e bebidas | 10 | 6 | 4 | 54 |
| Viagens e lugares | 10 | 8 | 2 | 52 |
| Tempo e estações | 10 | 8 | 2 | 52 |
| Sonhos e objetivos | 10 | 9 | 1 | 51 |
| Imaginação | 10 | 8 | 2 | 52 |
| Ano-Novo | 10 | 7 | 3 | 53 |
| Escolhas divertidas | 10 | 8 | 2 | 52 |
| **Total** | **120** | **90** | **30** | **630** |

As perguntas usam IDs explícitos como `personality-001`. As alternativas usam IDs locais como `a01`. Alterações de ordem e correções de redação preservam os IDs. Uma mudança de significado exige novo ID para o item afetado e nova versão principal. Remoções aposentam IDs de forma permanente. A edição exata de cada sessão futura permite recuperar o significado histórico no catálogo correspondente. O repositório mantém snapshots e a política documenta alterações compatíveis e incompatíveis. [Política de versão](../ARCHITECTURE.md#catálogo-do-quiz)

**Outra resposta** usa “Escreva sua resposta...” e a orientação “Evite informações pessoais ou sensíveis.” A política exige texto de uma linha, preenchido, com até 80 pontos de código. O limite preserva o protótipo aprovado diante da sugestão de 120 caracteres. A validação da entrada real e a normalização canônica serão definidas no fluxo futuro.

## Revisão editorial, privacidade e transparência

A revisão desta entrega percorreu individualmente as 120 perguntas e suas opções. A leitura procurou clareza, naturalidade, ortografia, gramática, adequação cultural, variedade, coerência, legibilidade em celular e temas sensíveis. A comparação entre categorias levou em conta a situação apresentada e o tipo de resposta esperado. O catálogo combina hábitos, sons, cenas, lembranças genéricas, pequenas escolhas, hipóteses e invenções. Aguarda a leitura do proprietário.

| Achado durante a revisão | Ajuste realizado |
| --- | --- |
| A pausa depois do quiz em `current-moment-003` repetia a intenção de `everyday-006`. | A pergunta de momento atual passou a representar o dia por um sinal de pontuação. |
| A cor para uma foto em `current-moment-007` se aproximava da escolha de cor para vestir. | A pergunta passou a explorar a luz da cena. |
| A preguiça aparecia em duas escolhas com animais. | A corrida de `fun-choices-007` passou a oferecer jabuti. |
| Um gibi destoava de materiais de desenho em `preferences-004`. | A opção passou a ser “Canetinha”. |
| A associação genérica de saudade em `feelings-010` precisava de um contexto mais concreto. | O enunciado passou a perguntar que objeto dá um toque de nostalgia. |
| A viagem em `travel-and-places-003` precisava de um cenário comum às alternativas. | As opções passaram a responder à vista que se gostaria de encontrar pela janela do trem. |

As escolhas recreativas não pedem identificação, contato, renda, histórico de apostas, saúde, política, religião, intimidade ou relatos traumáticos. A galeria é de leitura e não coleta respostas. O futuro quiz deve manter o processamento local e omitir respostas de logs, links e compartilhamento. Categorias, enunciados e alternativas não atribuem perfis, pesos, índices de sorte ou recomendações financeiras. As escolhas não alteram a probabilidade de premiação.

## Validações e regressão

O validador recebe `unknown` e verifica versão numérica, locale, política de opção livre, categorias registradas, cotas, tipos, forma e unicidade de IDs, enunciados e alternativas. Os textos têm limites de 110 pontos de código no enunciado e 42 na alternativa. A chave editorial usa equivalência Unicode NFKC, caixa e espaços para detectar textos repetidos na coleção de enunciados e dentro das opções de cada pergunta. Os testes mantêm a referência de IDs da primeira edição independente da posição e exercitam cópias inválidas, incluindo categorias ausentes, IDs duplicados, texto longo, versão malformada e falta de resposta personalizada. [Validador](../../src/content/quiz/validate.ts) · [Testes unitários](../../tests/unit/quiz-catalog.test.ts)

| Comando | Resultado no Linux Cloud |
| --- | --- |
| `npm ci` | Instalação concluída com Node.js 24.22.3 e npm 11.19.1. |
| `npm run check` | 52 arquivos, zero erros, avisos e sugestões. |
| `npm run lint` e `npm run format:check` | Aprovados, incluindo o gerador de revisão. |
| `npm run test` | 102 testes aprovados, incluindo 29 do catálogo. |
| `npm run quiz:review` e `npm run quiz:review:check` | Geração concluída e Markdown sincronizado. |
| `npm run build` | 12 páginas estáticas geradas. |
| `npm run test:e2e` | 17 testes aprovados em Chromium nos fluxos existentes. |
| `npm audit` | Zero vulnerabilidades reportadas. |
| `git diff --check` | Aprovado. |

Configurei `ASTRO_TELEMETRY_DISABLED=1` porque o sandbox não disponibiliza a pasta pessoal de configuração do Astro. No E2E, a tentativa com o navegador padrão parou antes de executar os testes por ausência do binário empacotado. A execução usou o Chromium instalado no Cloud via `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/chromium`. Os testes da aplicação cobrem os dois temas, montagem, edição, lista, calculadora, navegação, sincronização e falhas de armazenamento. A galeria recebeu uma checagem adicional de fidelidade dos 120 itens e 630 alternativas, navegação por âncora e teclado, ausência de requisições externas, reflow em quatro larguras e uma amostra axe sem violações ou itens inconclusivos. [Evidências em desktop e mobile](../evidence/stage-04/README.md)

## Build, dependências e revisão no Windows

O catálogo serializado em JSON ocupa 46.175 bytes, ou 10.562 bytes com gzip. A galeria HTML autônoma ocupa 135.341 bytes. O build Astro manteve 12 páginas e 29 arquivos. A base `ce9181c` produziu 449.097 bytes e a branch desta etapa produziu 449.082 bytes. A diferença de 15 bytes veio dos identificadores `uid` que o Astro gera para as ilhas em diretórios de checkout diferentes. Com esses atributos normalizados, os arquivos públicos coincidiram byte a byte. O JavaScript somou 243.539 bytes idênticos nas duas árvores. O catálogo e a galeria ficaram fora de `dist/`, e `/quiz/` manteve o aviso de preparação. O arquivo de travamento e as dependências foram preservados. O custo adicional foi de **R$ 0**.

No PowerShell, com Node.js 24, npm 11 e a branch `feat/question-catalog` ativa, execute `npm ci` e depois:

```powershell
npm run quiz:review
Start-Process '.quiz-review\quiz-catalog.html'
npm run quiz:review:check
```

A galeria é um arquivo HTML autônomo. Os links do sumário levam às categorias e cada cartão mostra ID, enunciado, contagem e disponibilidade da opção livre. O Chromium gerenciado do Cloud bloqueou a abertura por `file://`. A verificação de navegador usou um servidor local restrito a `127.0.0.1`. Se a política do navegador no Windows também bloquear a abertura direta, use `py -3 -m http.server 4175 --bind 127.0.0.1 --directory .quiz-review` com Python disponível e abra `http://127.0.0.1:4175/quiz-catalog.html`. Para rever pelo GitHub, use o Markdown completo, gerado pelo mesmo comando. [Markdown gerado](../content/quiz-catalog.md)

## Sincronização e classificação

`feat/question-catalog` preserva `ce9181c` como ancestral. O PR #4 tem como destino a `main` e está aberto em rascunho. O GitHub indicou ausência de conflitos com a `main`. A integração da Etapa 03 continua como dependência. [PR #4](https://github.com/ValterVS/EiSena/pull/4) · [SHA da ponta remota](https://github.com/ValterVS/EiSena/commits/feat/question-catalog/)

| Commit | Conteúdo |
| --- | --- |
| `6919133` · `feat: add validated quiz catalog` | Catálogo versionado, contratos, validador e testes. |
| `842afe3` · `feat: add catalog review tools` | Gerador da galeria e do Markdown, com ajustes finais de redação. |
| `docs: document quiz catalog` | Relatório, evidências e instruções de revisão. |

**Classificação proposta · `APPROVED_WITH_RESERVATIONS`.** A revisão do proprietário, a execução nativa no Windows e a auditoria integral de acessibilidade permanecem pendentes. A concorrência de gravações sem Web Locks e a verificação direta da Caixa continuam como ressalvas da Etapa 03. Essas verificações são distintas das validações do catálogo realizadas no Cloud. A entrega não teve publicação nem custos adicionais.

O próximo passo é revisar o conteúdo e os PRs. O contrato prepara uma sessão futura com seis perguntas distintas selecionadas aleatoriamente, IDs canônicos, respostas normalizadas localmente e derivação simbólica por SHA-256 de seis dezenas únicas de 01 a 60, independente da ordem dos mesmos pares. Autorização expressa é necessária para iniciar a Etapa 05.
