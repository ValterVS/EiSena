# Etapa 07 · Ferramentas complementares

## Resumo e base de trabalho

O EiSena passou a oferecer **Combinação aleatória**, **Organizador em grupo** e **Conferência de resultados** nas rotas já presentes na home. As ferramentas operam no próprio navegador. Continuam disponíveis montagem, Meus jogos, calculadora, quiz, PDFs e cartões. [Capturas](../evidence/stage-07/README.md)

O checkout Cloud em `/workspace/EiSena` começou limpo na branch `feat/export-and-sharing`, no SHA `6a7fc107dd71f171cced4bb5c8a5a00c1ce00702`. Na verificação inicial, o PR #6 estava aberto e a ponta remota da `main` era `f2e38790d5e744769bc7ab9b40bb219937241074`. A branch `feat/complementary-tools` partiu de `6a7fc10`, preservando a ancestralidade e os arquivos da Etapa 06. Foram consultados os contratos, as decisões, o roadmap, os relatórios anteriores e os protótipos renderizados das três ferramentas. [PR #6](https://github.com/ValterVS/EiSena/pull/6)

## Arquitetura e gerador

O Astro mantém 12 páginas estáticas. Cada rota das ferramentas complementares hidrata uma ilha React própria. O cabeçalho, o contador global, os avisos, a apresentação de dezenas e os estilos continuam compartilhados. Regras de domínio e persistência ficam separadas das interfaces. [Rotas](../../src/config/routes.ts) · [Componentes](../../src/features/complementary)

O gerador sorteia seis dezenas de 01 a 60 com `crypto.getRandomValues`. A cada leitura aceita, retira a dezena escolhida da lista disponível. O cálculo do índice rejeita a cauda de palavras de 32 bits que não pode ser repartida igualmente entre as opções. O processo termina em até 128 leituras. Um erro de entropia mostra um aviso, e o resultado anterior, se houver, permanece disponível. A interface ordena e usa dois dígitos. O sorteio não utiliza respostas, horários nem dados pessoais. O algoritmo `eisena-quiz-v1`, o catálogo e seus vetores não foram alterados. [Domínio do sorteio](../../src/domain/random-game.ts)

Só **Adicionar à lista** persiste a combinação. O envelope v1 de `eisena:games` continua aceitando registros manuais e de quiz, além da origem `random`. O mesmo store aplica duplicidade, gravação, contador, edição e limite informativo. A origem original permanece após edição e aparece na conferência e no PDF. Uma build anterior à Etapa 07 preserva o envelope, mas considera a lista indisponível se houver origem `random`. A mesma restrição já existia para origem `quiz` ao voltar a builds anteriores à Etapa 05. [Validação e persistência](../../src/domain/games.ts) · [Cenários testados](../../tests/unit/complementary.test.ts)

## Organização em grupo e divisão

O acesso `/bolao/` apresenta a ferramenta como **Organizador em grupo**. Aceita um nome opcional com orientação de privacidade, quantidade positiva de participantes e escolha de registros. O limite de 60 pontos de código para o nome e a validação de inteiro seguro positivo para participantes são requisitos da interface local. A ferramenta exibe as dezenas, o total estimado e as partes informativas. Nenhum participante é registrado individualmente.

Em centavos, para total `T` e `n` participantes, a parcela-base é o quociente inteiro `q`, e `r` é o resto. O resumo mostra `n − r` partes de `q` centavos e `r` partes de `q + 1`. O cálculo usa `BigInt` internamente. As partes somam o total e não são atribuídas a pessoas. R$ 12,00 entre quatro rende quatro parcelas de R$ 3,00. R$ 10,00 entre três rende duas parcelas de R$ 3,33 e uma de R$ 3,34. Valores zerados, entradas inválidas e totais extensos também passaram pela suíte. [Domínio e divisão](../../src/domain/groups.ts)

`eisena:local-group` guarda uma organização com ID estável em envelope v1. Cada item conserva ID de referência, dezenas e versão da regra, usando o domínio existente para estimar o custo. A validação recusa duplicidade de referência, formato incompatível, regra desconhecida e dados corrompidos. Quando um jogo é editado, a tela indica a divergência. Uma ação explícita atualiza as dezenas da cópia, seguida de **Salvar organização**. Quando um jogo é excluído, a cópia permanece identificada até a pessoa desmarcá-la ou remover a organização. Remover a organização substitui seu valor por `null` no envelope, sem alterar `eisena:games`.

O repositório relê o estado antes de gravar e recusa uma alteração baseada em um estado antigo. Usa o Web Lock da chave quando disponível. Sem Web Locks, duas abas ainda podem disputar gravações simultâneas. Falha de leitura ou gravação informa o usuário e preserva os dados recuperáveis. [Repositório](../../src/features/complementary/group-repository.ts) · [Fluxo](../UX-FLOWS.md#ferramentas-complementares)

## Conferência, fontes e privacidade

A comparação recebe exatamente seis campos preenchidos com inteiros distintos de 01 a 60, aceita um ou dois dígitos e ordena as dezenas. A primeira entrada inválida recebe foco. Corrigir ou limpar um campo apaga a comparação anterior. A lista usa apenas jogos validados do armazenamento, de seis a vinte dezenas. Cada jogo mostra origem, dezenas, quantidade de coincidências e a lista de coincidências. Cor, marca ✓ e texto acessível identificam as dezenas em comum. O resultado tem o aviso “Resultado informado pelo usuário — não verificado oficialmente pelo EiSena”. Para uma seleção múltipla, seis coincidências ainda são apenas uma propriedade da comparação numérica. [Validador e comparação](../../src/domain/result-check.ts)

Em 08/12/2026, no horário de Brasília, as tentativas diretas a três fontes oficiais devolveram **403 no túnel CONNECT do Cloud**. O curl registrou HTTP 000 da origem porque a conexão não chegou à aplicação da Caixa. Não houve tentativa de contornar a política.

| Fonte consultada | O que ficou pendente |
| --- | --- |
| [Loterias Caixa · Mega-Sena](https://loterias.caixa.gov.br/Paginas/Mega-Sena.aspx) | Confirmação direta da regra vigente e dados de concurso. |
| [Endpoint Mega-Sena no domínio da Caixa](https://servicebus2.caixa.gov.br/portaldeloterias/api/megasena) | Resposta, documentação do contrato, autenticidade dos dados retornados, CORS, termos, limite de requisições, atualização, concurso, datas, horários e comportamento de indisponibilidade. |
| [Loterias Caixa · Bolão](https://loterias.caixa.gov.br/Paginas/Bolao.aspx) | Regras oficiais de participantes, cotas, tarifas, comercialização e divisão de prêmios. |

A Etapa 07 usa somente a faixa e as estimativas da configuração existente, provenientes de verificação externa registrada em `lottery-evidence.ts`. Nenhuma regra de bolão oficial ou informação de concurso foi incorporada. A integração automática permanece indisponível. A conferência manual funciona com registros locais sem consulta de rede. O resultado informado é efêmero. Nome, quantidade de participantes e cópias locais não são transmitidos. O organizador não coleta contatos, documentos ou dados financeiros. [Evidência de regras anteriormente adotadas](../../src/config/lottery-evidence.ts)

## Responsividade e acessibilidade

O gerador mantém uma coluna central. Grupo e conferência usam dois painéis no desktop e uma coluna no mobile. Em ambos os temas, a suíte verificou 320, 360, 390, 430, 768, 1024, 1440, 1920, 2560 e 3440 px. Também verificou texto a 200% em 320 px, controles de pelo menos 44 px, teclado, foco, movimento reduzido e amostras de axe sem violações. Ao atualizar ou retirar uma cópia, o foco retorna a um controle estável. Foram inspecionadas 15 capturas sintéticas. [Evidências](../evidence/stage-07/README.md)

## Desempenho local

Medi o build e o JavaScript carregado pela navegação em Chromium 156 no Linux Cloud. Os tamanhos gzip somam a compactação individual dos arquivos solicitados.

| Medida | Base `6a7fc10` | Etapa 07 |
| --- | ---: | ---: |
| Páginas estáticas | 12 | 12 |
| Arquivos em `dist/` | 38 | 41 |
| Tamanho de `dist/` | 901.474 B | 929.584 B |
| JavaScript inicial da home, bruto / gzip | 229.719 / 73.347 B | 229.901 / 73.421 B |
| JavaScript inicial de `/gerador/`, bruto / gzip | 229.719 / 73.347 B | 233.764 / 75.444 B |
| JavaScript inicial de `/bolao/`, bruto / gzip | 229.719 / 73.347 B | 241.226 / 77.923 B |
| JavaScript inicial de `/resultados/`, bruto / gzip | 229.719 / 73.347 B | 235.540 / 75.977 B |

A home manteve duas ilhas. Cada ferramenta passou de duas para três e carrega sua própria ilha. O JavaScript das ilhas de gerador, grupo e conferência ocupa, respectivamente, 2.362 B, 9.824 B e 4.138 B brutos, ou 1.207 B, 3.686 B e 1.740 B em gzip. O JavaScript inicial da home cresceu 182 B brutos, sem os módulos específicos das ferramentas. A geração de PDF e cartão mantém o carregamento sob demanda. Foram observadas zero requisições externas na navegação e nas operações medidas. O manifesto e o lockfile não mudaram.

Em dez amostras por ferramenta após duas execuções de aquecimento, medi entre a ação e a atualização do DOM. As medianas foram **1,0 ms** para gerar seis dezenas, **1,4 ms** para mudar a divisão de uma organização com 50 itens e **14,6 ms** para comparar e renderizar 50 resultados. São medidas locais com dados sintéticos, incluindo a atualização da interface.

## Testes, correções e Windows

| Comando | Resultado |
| --- | --- |
| `npm ci` | 408 pacotes instalados com Node 24.22.3, npm 11.19.1 e cache gravável em `/tmp`. |
| `npm run check` | 81 arquivos, zero erros, avisos e sugestões. |
| `npm run lint` e `npm run format:check` | Aprovados. |
| `npm run test` | 142 passaram, dez novos e os 132 anteriores preservados. |
| `npm run quiz:review:check` | Catálogo sincronizado. |
| `npm run build` | 12 páginas estáticas. |
| `npm run test:e2e` | 45 passaram, dez novos e os 35 anteriores preservados. |
| `npm audit` | Zero vulnerabilidades reportadas. |
| `git diff --check` | Aprovado. |

Os testes usaram `ASTRO_TELEMETRY_DISABLED=1` e Chromium instalado via `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/chromium`. Durante a revisão, corrigi o foco que podia se perder ao atualizar ou retirar uma cópia e o estilo de erro que aparecia brevemente no estado de carregamento do grupo. A verificação posterior incluiu as regressões de PDF, cartão, quiz, montagem e armazenamento.

No Windows, use Node.js 24 e npm 11, faça checkout de `feat/complementary-tools`, rode `npm ci` e depois `npm run dev` no PowerShell. Abra `http://localhost:4321/` e selecione a ferramenta. Para a suíte de navegador, use `npx playwright install chromium` e `npm run test:e2e`. [Comandos de execução](../../README.md#executar-no-windows)

## Git, custos e classificação

Os commits estão em `feat/complementary-tools`, com o PR #7 aberto em rascunho para a `main`. O PR #6 segue como dependência. Revise e integre o #6 antes do #7. A diferença exclusiva da etapa pode ser consultada com `git diff 6a7fc10...feat/complementary-tools`. [PR #6](https://github.com/ValterVS/EiSena/pull/6) · [PR #7](https://github.com/ValterVS/EiSena/pull/7) · [Ponta remota](https://github.com/ValterVS/EiSena/commits/feat/complementary-tools/)

| Commit | Entrega |
| --- | --- |
| `7d16c58` · `feat: add complementary tool rules` | Domínio, persistência, integração da origem e testes unitários. |
| `6fa994f` · `feat: launch complementary tools` | Rotas, interface, navegação e testes de navegador. |
| `docs: document complementary tools` | Relatório, documentação e evidências. |

**Classificação proposta · `APPROVED_WITH_RESERVATIONS`.** O custo adicional foi de **R$ 0** e o trabalho aguarda aprovação do proprietário. Seguem pendentes Windows nativo, Safari iOS e dispositivos físicos, compartilhamento nativo em dispositivo, auditoria integral de acessibilidade, verificação direta da Caixa e aprovação editorial definitiva. Permanecem as ressalvas de concorrência sem Web Locks e leitura por builds antigas. O trabalho foi sincronizado para revisão, sem publicação em produção. A Etapa 08 poderá usar a matriz de viewport, teclado e as capturas como ponto de partida após autorização expressa.
