# Etapa 05 · Quiz personalizado e algoritmo determinístico

## Resumo e base de trabalho

O EiSena oferece um quiz recreativo com seis perguntas e uma combinação simbólica de seis dezenas. A pessoa pode usar alternativas ou respostas livres, voltar e editar escolhas e incluir voluntariamente o resultado em **Meus jogos**. A aplicação executa o fluxo no navegador. O catálogo `1.0.0` manteve integralmente as 120 perguntas, 12 categorias, 630 alternativas e os IDs.

O ambiente Linux Cloud começou com árvore limpa em `/workspace/EiSena`, branch `feat/question-catalog`, commit `ccb6ba484e02ded848386ad29af3d077fb5faea9`. O remoto aponta para `ValterVS/EiSena`. A ponta da `main` estava em `85328c9`. Os PRs #3 e #4 estavam abertos. A branch `feat/personalized-quiz` parte do SHA do PR #4, que inclui `ce9181c` do PR #3. Foram consultados os contratos, regras da modalidade, esquema local, layout, temas, protótipos, instruções e documentos da etapa anterior. [Montagem e gestão · PR #3](https://github.com/ValterVS/EiSena/pull/3) · [Catálogo · PR #4](https://github.com/ValterVS/EiSena/pull/4)

## Arquitetura, sessão e seleção

A página estática [`/quiz/`](../../src/pages/quiz.astro) hidrata uma ilha React. O catálogo entra por importação dinâmica nessa rota. A home oferece **Quiz personalizado** com acesso direto. A [implementação do domínio](../../src/domain/quiz/session.ts) mantém separado o sorteio de perguntas, o estado local da sessão, a canonicalização das respostas e o digest.

A sessão associa ID efêmero, edição exata do catálogo e versão do algoritmo a seis perguntas em ordem fixa, posição atual e respostas tipadas. A seleção usa Fisher–Yates parcial sobre as 120 perguntas com `crypto.getRandomValues`, rejeição da cauda de módulo e limite de 128 leituras. A seleção sem reposição permite categorias repetidas e não usa dados pessoais ou pesos. São independentes o sorteio das perguntas e a derivação das dezenas.

## Normalização, serialização e SHA-256

`eisena-quiz-v1` valida o catálogo e as seis respostas distintas por ID. A opção predefinida usa `["option", idOpcao]`. A livre usa `["custom", textoCanonico]`, mesmo quando o texto coincide com o rótulo de uma alternativa. O texto passa por validação Unicode de uma linha e até 80 pontos de código, NFKC, redução de espaços Unicode, minúsculas sem locale e nova validação. Acentos, pontuação e emojis são preservados conforme as equivalências documentadas.

A serialização ordena os pares pelo ID da pergunta e produz um array JSON compacto em UTF-8 com domínio, versão do algoritmo e versão semântica do catálogo. O SHA-256 de Web Crypto fornece a semente e expande blocos separados por domínio com contador big-endian. O algoritmo retira seis elementos sem reposição do intervalo 01 a 60, com rejeição de palavras fora da faixa divisível. A faixa e o número de dezenas seguem a regra usada pela aplicação. O limite de 32 blocos impede processamento indefinido. [Especificação reproduzível](../QUIZ-ALGORITHM.md)

Três vetores foram produzidos independentemente com Python `hashlib` e `unicodedata`. Os hashes foram conferidos com Node.js `crypto.createHash` e Web Crypto. Os testes exercitam rejeição de palavras, repetição de palavras e expansão por digest simulado. O vetor misto resultou em **04, 25, 26, 31, 32, 36** também no Chromium, com ordem diferente, relógio controlado, tema diferente e novo ID de sessão. Colisões de combinações são possíveis. [Entradas sintéticas, JSON, hashes e dezenas](../../tests/fixtures/quiz-vectors.json)

## Fluxo, privacidade e armazenamento

A primeira tela apresenta o propósito recreativo, progresso e opções nativas. **Outra resposta** abre o campo e a contagem. A validação impede avançar com seleção ausente, texto vazio ou inválido. Voltar mantém a resposta. Alternar o tema conserva o estado. Na última etapa, um bloqueio impede finalizar simultaneamente. Se Web Crypto ou o digest falhar, a pergunta e suas respostas continuam disponíveis para recuperação.

Ao concluir, a aplicação conserva somente as seis dezenas para a tela. Ao sair, reiniciar ou recarregar, a sessão de respostas é descartada. O navegador não precisa de `sessionStorage` para o quiz. Nenhuma resposta entra em URLs, registros, requisições ou telemetria. O digest é temporário e serve à derivação.

A ação **Adicionar à lista** reutiliza validação, duplicidade, regras de gravação e aviso informativo de limite. Mantive o envelope v1 e ampliei o contrato de origem. O registro opcional contém as dezenas e metadados existentes, `origin: "quiz"` e `quizAlgorithmVersion: "eisena-quiz-v1"`. Nenhuma migração é necessária para os jogos manuais. A leitura de um envelope anterior e a inclusão posterior preservam registros e limite. A combinação também pode ser editada na montagem, com origem original e data de atualização. Uma build antiga preserva os dados, mas considera uma lista que contenha a nova origem inválida. Duplicidade ou falha de gravação mantém o resultado e não confirma sucesso. [Testes de armazenamento](../../tests/unit/quiz-games.test.ts)

## Layout e acessibilidade

A coluna do quiz usa os tokens aprovados, DM Sans, trevo, canvas contínuo, superfícies arredondadas, largura máxima e os dois temas. A interface tem agrupamento nativo de rádios, etiquetas, progresso acessível, foco no enunciado ou resultado após transições, campos com indicação de erro e alvos de toque testados em pelo menos 44 px. O resultado aparece sem animação.

O Playwright mediu pergunta e resultado em 320, 360, 390, 430, 768, 1024, 1440, 1920, 2560 e 3440 px nos dois temas. Verificou 320 px com texto a 200%, teclado, foco e um viewport de altura reduzida de 410 px. Esse último cenário simula o espaço disponível para digitação e ainda requer validação com teclado virtual físico. A amostra axe cobriu o estado de erro e o resultado nos dois temas com zero violações. A auditoria completa com leitores de tela, dispositivos móveis reais e outros motores segue pendente. [18 capturas inspecionadas](../evidence/stage-05/README.md)

## Desempenho no Cloud

| Medida | Base `ccb6ba4` | Entrega |
| --- | ---: | ---: |
| Páginas HTML | 12 | 12 |
| Arquivos em `dist/` | 29 | 32 |
| Bytes totais de `dist/` | 449.082 | 498.471 |
| JavaScript carregado pela home, bruto | 228.538 B | 229.211 B |
| JavaScript carregado pela home, soma gzip | 72.818 B | 73.075 B |
| Ilhas hidratadas na home | 2 | 2 |
| JavaScript carregado por `/quiz/`, bruto | — | 276.825 B |
| JavaScript carregado por `/quiz/`, soma gzip | — | 90.295 B |
| Ilhas hidratadas em `/quiz/` | — | 3 |

O JavaScript adicional da rota em relação à home atual soma 47.614 B brutos e 17.220 B na soma gzip. A ilha do quiz ocupa 16.958 B brutos e 6.343 B gzip. O chunk dinâmico do catálogo ocupa 29.006 B brutos e 9.897 B gzip, além do registro compartilhado de categorias na rota. O catálogo serializado tem 46.175 B brutos e 10.562 B gzip. Nenhuma requisição ao chunk do catálogo saiu da home nas medições. O acréscimo de 673 B brutos no JavaScript inicial da home veio do store compartilhado de jogos. As duas páginas fizeram zero requisições a origens externas.

Em Chromium 156 no Linux Cloud, 20 amostras após cinco aquecimentos mediram de **0,20 a 0,40 ms**, com mediana de **0,30 ms**, da entrada no primeiro digest à conclusão do segundo. Esse intervalo inclui a expansão do bloco, mas exclui a validação, a serialização anterior e a renderização. Os tamanhos comprimidos são somas de gzip por arquivo e as medições são locais, sem inferência de Core Web Vitals. O arquivo de travamento e as dependências foram preservados.

## Verificações e correções

| Verificação | Resultado |
| --- | --- |
| `npm ci` | Concluído com Node 24.22.3, npm 11.19.1 e cache gravável em `/tmp`. |
| `npm run check` | 63 arquivos. Zero erros, avisos e sugestões. |
| `npm run lint` e `npm run format:check` | Aprovados. |
| `npm run test` | 127 aprovados, dos quais 25 novos para algoritmo, sessão e persistência. |
| `npm run quiz:review:check` | Documento editorial sincronizado. |
| `npm run build` | 12 páginas estáticas. |
| `npm run test:e2e` | 24 aprovados, incluindo sete testes do quiz e 17 de regressão. |
| `npm audit` | Zero vulnerabilidades reportadas. |
| `git diff --check` | Aprovado. |

A instalação inicial tentou escrever em `~/.npm`, indisponível no sandbox. Repeti com `npm ci --cache /tmp/eisena-npm-cache`. Os testes usaram `ASTRO_TELEMETRY_DISABLED=1` e `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/chromium` no Cloud. Corrigi o atributo de importação do JSON dos vetores para o Playwright, os tipos de DOM das simulações e a checagem de foco a 410 px para exercer de fato o toque no campo após reduzir a janela. A asserção antiga de rota provisória passou a verificar o progresso inicial da rota implementada. A suíte anterior foi preservada.

No Windows, faça checkout de `feat/personalized-quiz` e inicie a aplicação em localhost. Os comandos completos, incluindo a instalação do navegador para E2E, estão no [README](../../README.md#executar-no-windows).

```powershell
npm ci
$env:ASTRO_TELEMETRY_DISABLED = '1'
npm run dev
```

Com o servidor rodando, abra o quiz em outro terminal do PowerShell:

```powershell
Start-Process 'http://localhost:4321/quiz/'
```

## Git, custos e próximo passo

A branch remota é `feat/personalized-quiz`, com PR #5 aberto em rascunho para `main`. O GitHub indicou ausência de conflitos. O primeiro push recebeu HTTP 503 por timeout na conexão upstream. A tentativa seguinte criou a branch remota. A integração é sequencial, com revisão dos PRs #3, #4 e #5, nessa ordem. O diff só da Etapa 05 pode ser consultado com `git diff ccb6ba4...feat/personalized-quiz`. [PR #5](https://github.com/ValterVS/EiSena/pull/5) · [SHA da ponta remota](https://github.com/ValterVS/EiSena/commits/feat/personalized-quiz/)

| Commit | Entrega |
| --- | --- |
| `d53129f` · `feat: add deterministic quiz derivation` | Sessão, seleção, canonicalização, digest e vetores. |
| `f2039b4` · `feat: support quiz games in local storage` | Compatibilidade com jogos manuais e inclusão de origem quiz. |
| `bfe9fba` · `feat: build personalized quiz flow` | Rota, fluxo, temas, erros e testes de navegador. |
| `docs: document personalized quiz` | Especificação, relatório e evidências. |

**Classificação proposta · `APPROVED_WITH_RESERVATIONS`.** O custo adicional foi de **R$ 0**. A revisão pelo proprietário, a aprovação editorial definitiva, a auditoria integral de acessibilidade e o Windows nativo permanecem pendentes. A limitação de concorrência em navegadores sem Web Locks e a consulta direta à Caixa permanecem como ressalvas herdadas. A entrega está disponível para revisão e não teve publicação em produção. A Etapa 06 aguarda autorização expressa. Sua integração futura poderá usar as dezenas e a versão do algoritmo sem depender das respostas do quiz.
