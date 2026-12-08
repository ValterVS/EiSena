# Relatório da Etapa 03 · Montagem e despesas

## 1. Resumo executivo

As rotas de montagem manual, Meus jogos e calculadora agora funcionam. A execução e a guarda de dados são locais. A identidade aprovada e as rotas provisórias das próximas etapas foram preservadas.

## 2. Ambiente inicial

Checkout `/workspace/EiSena` de `ValterVS/EiSena`, árvore limpa em `feat/app-foundation`, commit `79dd3ae`. Node.js 24.22.3, npm 11.19.1 e Chromium 156 disponíveis.

## 3. PR anterior

O PR #2 já estava integrado à `main`. A nova branch `feat/game-management` partiu do merge `85328c9`. [PR #2](https://github.com/ValterVS/EiSena/pull/2)

## 4. Arquitetura

Domínio em funções puras, fonte e versão centralizadas, repositório de dados versionado, store compartilhado por ilhas e um editor de rascunho. Astro continua estático. React é hidratado por ferramenta e no contador. [Arquitetura](../ARCHITECTURE.md#montagem-manual-e-despesas)

## 5. Regras e evidência

Mega-Sena, configuração `mega-sena-v1`, valores em BRL. Universo 01–60, seleção de 6 a 20, valor simples de R$ 6,00 e valor máximo de R$ 232.560,00. O responsável externo pela avaliação verificou os dados em 08/12/2026. A tentativa direta do Codex Cloud retornou HTTP 403 no túnel do proxy. [Fonte oficial](https://loterias.caixa.gov.br/Paginas/mega-sena.aspx) · [Configuração](../../src/config/lottery-rules.ts)

## 6. Estratégia de cálculo

O custo deriva de C(n, 6) × 600 centavos, calculado em seis passos multiplicativos. Seleções inválidas não produzem estimativa. O total soma custos inteiros. A exibição usa `Intl.NumberFormat` em pt-BR, mantendo centavos exatos inclusive para valores altos.

| Dezenas | Estimativa |
| --- | --- |
| 6 | R$ 6,00 |
| 7 | R$ 42,00 |
| 8 | R$ 168,00 |
| 10 | R$ 1.260,00 |
| 15 | R$ 30.030,00 |
| 20 | R$ 232.560,00 |

## 7. Montagem manual

Grade de 60 botões, seleção/desmarcação individual, marca visível e semântica de seleção, contador, limpeza e limite de 20. Antes de salvar, a página exibe custo, total atual, total projetado e limite quando aplicável. Salvar limpa o rascunho da nova combinação. Alternar tema e recarregar durante a sessão da aba preservam a seleção quando o armazenamento de sessão está disponível.

## 8. Gerenciamento

Registros locais contêm ID estável, dezenas ordenadas, origem manual, versão da regra, data de criação e, quando editado, data de edição. Quantidade e custo são derivados. A lista exibe itens e total ou mostra um estado vazio.

## 9. Duplicidades

A chave canônica é a sequência numérica ordenada. A lista recusa uma combinação exatamente igual, mesmo em ordem inversa. Sobreposições parciais são permitidas.

## 10. Edição e exclusão

Editar restaura as dezenas e preserva o ID e a criação. Cancelar descarta somente o rascunho daquela edição. Excluir um jogo afeta apenas o registro correspondente. A limpeza total pede confirmação e mantém o limite pessoal. A edição e a exclusão conferem o registro atual antes de aplicar uma ação que começou em outra tela.

## 11. Persistência

`eisena:games` guarda envelope versão 1 com combinações e limite. Entradas corrompidas, versões incompatíveis e registros inválidos são preservados, e a interface informa que o acesso ou a alteração está indisponível. Uma falha de gravação não altera a lista nem confirma sucesso. `sessionStorage` guarda rascunhos separados por aba e por jogo. A falha nesse armazenamento deixa o rascunho em memória na página e mostra aviso.

## 12. Contador global

Uma ilha pequena no cabeçalho lê o mesmo store das ferramentas. A contagem é restaurada na abertura, atualizada nas gravações e sincronizada com outras abas por `storage`. Web Locks serializa operações nas abas cooperantes em navegadores compatíveis.

## 13. Calculadora

Simulação independente por quantidade de dezenas, composição do custo, custos individuais e total da lista. Simular uma quantidade não altera o acervo local.

## 14. Limite pessoal

Aceita valores brasileiros como `50,00` e `R$ 1.200,00`, convertidos a centavos inteiros. Pode ser salvo, alterado ou removido. O alerta sinaliza que o total passou do valor informado e não sugere como gastar a diferença.

## 15. Responsividade

Verificação das três ferramentas em 320, 360, 390, 430, 768, 1024, 1440, 1920, 2560 e 3440 px nos dois temas, com registros de 20 dezenas e totais extensos. O conteúdo mantém largura máxima e centralização. A grade adapta as colunas para manter alvos de toque.

## 16. Acessibilidade

Botões nativos, foco visível, rótulos, `aria-pressed`, avisos de validação, região de status para ações e diálogo modal de confirmação. As seleções não anunciam o contador inteiro a cada mudança. A ampliação a 200% foi verificada a 320 px. O axe foi executado nas três ferramentas por tema, além da regressão da fundação.

## 17. Desempenho

O build tem 12 páginas e 449.082 bytes em 29 arquivos, cerca de 438,6 KiB. Em navegação de produção no Chromium, a home solicitou 72.818 bytes de JavaScript em gzip e a montagem 75.836. A lista solicitou 75.721 e a calculadora, 75.185 bytes. Em relação aos 69.723 bytes de JavaScript da fundação, a montagem acrescentou 6.113 bytes em gzip. A home tem duas ilhas hidratadas e cada ferramenta tem três. Não foram introduzidas dependências.

Em uma lista representativa com 50 registros entre 6 e 20 dezenas, o navegador renderizou os 50 e somou R$ 2.095.020,00, com valor confirmado por um cálculo independente. Nas 20 seleções e desmarcações disparadas no DOM, a mediana entre o clique programático e a atualização do atributo de seleção foi de 0,95 ms e o máximo de 5,1 ms. São medidas locais, sem emulação de rede ou dispositivo e sem equivalência a Core Web Vitals. A home e as três ferramentas fizeram apenas requisições à origem local.

## 18. Testes executados

Passaram `npm ci`, `npm run check`, `npm run lint`, `npm run format:check`, `npm run test`, `npm run build`, `npm run test:e2e` e `git diff --check`. Foram 73 testes unitários e 17 testes de navegador em Chromium. O axe não encontrou violações nas rotas e nos estados examinados. A regressão da Etapa 02 passou. `npm audit` reportou zero vulnerabilidades.

## 19. Defeitos corrigidos

O primeiro ensaio de navegador detectou divergência entre o texto visível e o nome acessível do contador. O cabeçalho passou a derivar o nome do próprio texto e da contagem, com a unidade acessível. Os testes da fundação foram adequados às novas rotas operacionais e ao estado sem JavaScript. A revisão incluiu os estados em que o armazenamento bloqueia a leitura ou recusa a escrita.

## 20. Evidências

15 capturas reais do build mostram montagem vazia e válida, limite máximo, duplicidade, lista vazia e preenchida, edição, limite de despesas e os dois temas. [Índice de evidências](../evidence/stage-03/README.md)

## 21. Arquivos relevantes

`src/config/lottery-rules.ts`, `src/domain/`, `src/lib/versioned-storage.ts`, `src/features/games/`, `src/pages/[section].astro`, `src/styles/games.css`, `tests/unit/` e `tests/e2e/games.spec.ts`.

## 22. Windows

O README tem os comandos para clonar, selecionar `feat/game-management`, instalar, abrir o servidor e executar os testes. A validação do agente foi feita em Linux no Cloud. [Comandos](../../README.md#executar-no-windows)

## 23. Commits

- `158619a` · `feat: add game rules and persistence`
- `cf14082` · `feat: add manual game management`
- `docs: record game management validation` · documentação e capturas desta entrega.

O primeiro commit também incluiu a remoção do estado vazio estático, cujo uso foi substituído no commit seguinte. A validação de build e navegador refere-se à implementação completa.

## 24. Git

A árvore final foi verificada limpa em `feat/game-management`. O merge do PR #2 e os commits anteriores permanecem ancestrais da branch. Os protótipos e capturas anteriores foram preservados.

## 25. Revisão no GitHub

O [PR #3](https://github.com/ValterVS/EiSena/pull/3) está em rascunho para revisão, com destino à `main`. O PR #2 já foi integrado, portanto o PR #3 não depende de outro PR em aberto. O SHA remoto final foi conferido contra o HEAD local.

## 26. Custos

Custo adicional de R$ 0. A aplicação permanece sem publicação em produção.

## 27. Riscos e ressalvas

A fonte da Caixa não pôde ser confirmada diretamente no Cloud. A evidência externa foi usada como base e os dados de concurso e bolão continuam pendentes. Sem Web Locks, gravações simultâneas podem concorrer, apesar da releitura antes de escrever e da sincronização depois. Permanecem pendentes a auditoria integral de acessibilidade e a execução nativa no Windows.

## 28. Classificação proposta

**APPROVED_WITH_RESERVATIONS**, sujeita à aprovação do proprietário.

## 29. Próxima etapa

A Etapa 04 permanece pendente de autorização. A fundação dos jogos e da persistência já está separada do futuro catálogo de perguntas.
