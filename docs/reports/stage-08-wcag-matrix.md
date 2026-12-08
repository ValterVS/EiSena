# Matriz WCAG 2.2 A e AA

A matriz registra a cobertura por critério. `PASS` vale para o cenário descrito. `PARTIAL` identifica cobertura com uma parte pendente. `NOT_APPLICABLE` descreve a ausência do tipo de conteúdo ou interação neste build. A árvore do Chromium mostra o que o motor expõe às tecnologias assistivas. A leitura e os anúncios em NVDA, VoiceOver e TalkBack ainda precisam de ensaio físico. [Referência W3C](https://www.w3.org/TR/WCAG22/) · [Fonte oficial do W3C usada na auditoria](https://github.com/w3c/wcag/tree/main/guidelines)

| Critério e nível | Aplicabilidade e método | Estado | Evidência e ressalvas |
| --- | --- | --- | --- |
| 1.1.1 Conteúdo não textual · A | Axe e inspeção do trevo, ícones decorativos e cartão. | PASS | O cartão tem descrição com as dezenas no HTML. Texto dos documentos exportados avaliado separadamente. |
| 1.2.1–1.2.5 Mídia temporal · A/AA | Inventário das rotas. | NOT_APPLICABLE | Sem áudio ou vídeo nos fluxos auditados. |
| 1.3.1 Informações e relações · A | Landmarks, títulos, listas, formulário, legenda dos rádios, diálogo e associações de erro. Axe e árvore acessível. | PASS | [Árvore](../evidence/stage-08/arvore-acessivel.txt) |
| 1.3.2 Sequência significativa · A | Ordem de leitura do HTML e uso por teclado na home, montagem, quiz e conferência. | PASS | [Suíte](../../tests/e2e/accessibility.spec.ts) |
| 1.3.3 Características sensoriais · A | Textos de instrução, nomes de ações e marcadores de números. | PASS | Coincidências têm contagem e lista textual. |
| 1.3.4 Orientação · AA | Retrato e paisagem nas 12 rotas. | PASS | [Matriz de viewports](stage-08-accessibility-and-responsiveness.md#matriz-de-responsividade) |
| 1.3.5 Identificar a finalidade de entrada · AA | Inspeção das entradas de valor, quiz, nome de grupo e dezenas, que são dados da tarefa. | NOT_APPLICABLE | O formulário não pede dados pessoais com finalidade definida pela especificação. |
| 1.4.1 Uso de cor · A | Seleções pressionadas, rádios nativos, marca de coincidência, mensagens de erro, sucesso e limite. | PASS | [Conferência](../evidence/stage-08/conferencia-coincidencias.png) |
| 1.4.2 Controle de áudio · A | Inventário das rotas. | NOT_APPLICABLE | Sem áudio iniciado pela aplicação. |
| 1.4.3 Contraste mínimo · AA | Axe e cálculo sRGB de 17 pares representativos. | PASS | [Medições](../evidence/stage-08/contraste.md) |
| 1.4.4 Redimensionar texto · AA | Texto a 200% em todas as rotas, mais zoom de navegador a 200% em cinco rotas nos dois temas. | PASS | [Zoom Chromium](../evidence/stage-08/zoom.jsonl) · [Cartão ampliado](../evidence/stage-08/depois-cartao.png) |
| 1.4.5 Imagens de texto · AA | Rótulos e dezenas disponíveis em HTML. Cartão PNG como formato de exportação escolhido. | PASS | Prévia tem equivalente textual, inclusive alternativa de cópia. |
| 1.4.10 Reflow · AA | Todas as rotas a 320 CSS px, zoom de navegador a 400% em cinco rotas e estados de maior risco. | PASS | [Matriz](stage-08-accessibility-and-responsiveness.md#matriz-de-responsividade) |
| 1.4.11 Contraste não textual · AA | Medições de foco, borda e seleção em superfícies adjacentes. | PASS | [Medições](../evidence/stage-08/contraste.md) |
| 1.4.12 Espaçamento · AA | Altura de linha 1,5, parágrafo 2 em, letras 0,12 em e palavras 0,16 em. Reflow a 320 px nos dois temas. | PASS | [Suíte](../../tests/e2e/accessibility.spec.ts) |
| 1.4.13 Conteúdo em hover ou foco · AA | Inspeção de hover e foco das ferramentas, botões e links. | NOT_APPLICABLE | Mudanças de estilo no hover. Prévia e diálogo dependem de ativação. |
| 2.1.1 Teclado · A | Tab, Shift+Tab, Enter, Espaço, setas e Escape no menu, montagem, quiz, diálogos, exportação e conferência. | PASS | [Suíte](../../tests/e2e/) |
| 2.1.2 Sem armadilha · A | Navegação no diálogo e Escape com retorno ao acionador. | PASS | [Diálogo](../evidence/stage-08/dialogo-teclado.png) |
| 2.1.4 Atalhos de caractere · A | Inspeção dos handlers de teclado. | NOT_APPLICABLE | As interações por tecla ocorrem em controles focados ou nos atalhos nativos do navegador. |
| 2.2.1–2.2.2 Tempo, pausa e parada · A | Inventário dos fluxos. | NOT_APPLICABLE | Sem tempo limite ou conteúdo móvel que exija pausa. Preferência por movimento reduzido verificada como usabilidade. |
| 2.3.1 Três flashes · A | Inventário de efeitos. | NOT_APPLICABLE | Nenhum efeito de flash foi identificado. |
| 2.4.1 Ignorar blocos · A | Link de salto por teclado e confirmação de destino. | PASS | [Teste de fundação](../../tests/e2e/foundation.spec.ts) |
| 2.4.2–2.4.4 Títulos, ordem de foco e propósito de links · A | Títulos e landmarks de 12 rotas, navegação geral, ações assíncronas e retorno dos diálogos. | PASS | [Registro de defeitos](stage-08-defects.md) |
| 2.4.5 Mais de uma maneira · AA | Home, cabeçalho, rodapé e ligações entre ferramentas. | PARTIAL | A home é o diretório das ferramentas. Falta avaliar a descoberta de cada destino por uma segunda via em toda a navegação. |
| 2.4.6–2.4.7 Títulos, rótulos e foco visível · AA | Axe, percurso por teclado e contraste independente do contorno. | PASS | [Contraste](../evidence/stage-08/contraste.md) · [Diálogo](../evidence/stage-08/dialogo-teclado.png) |
| 2.4.11 Foco não obscurecido, mínimo · AA | Janela curta, aviso do tema, foco em diálogos e campos. | PARTIAL | [Correção do cabeçalho](../evidence/stage-08/depois-tema.png). Teclados nativos e barras móveis do navegador pendentes. |
| 2.5.1–2.5.2 Gestos e cancelamento · A | Toque único em alvos e semântica nativa de clique. | PASS | Ensaios com eventos emulados, mais interfaces nativas. |
| 2.5.3 Rótulo no nome · A | Axe e correspondência dos nomes da grade, exportação e edição. | PASS | [Árvore](../evidence/stage-08/arvore-acessivel.txt) |
| 2.5.4 Acionamento por movimento · A e 2.5.7 Arrastar · AA | Inventário de interações. | NOT_APPLICABLE | As ferramentas usam cliques, toques ou controles nativos. |
| 2.5.8 Tamanho do alvo, mínimo · AA | Axe WCAG 2.2 e medição representativa a 412 px. | PASS | Controles principais medidos a 44 CSS px de altura. Links textuais são avaliados no contexto e por espaçamento. [Medições](../evidence/stage-08/arvore-acessivel.txt) |
| 3.1.1–3.1.2 Idioma · A/AA | `lang="pt-BR"` e inspeção de conteúdo. | PASS | Siglas, nomes de tecnologia e termos de formato aparecem no contexto do texto em português. |
| 3.2.1–3.2.4 Contexto, navegação e identificação consistentes · A/AA | Foco em controles, entrada inválida, navegação, tema e elementos repetidos. | PASS | [Testes de fundação e auditoria](../../tests/e2e/) |
| 3.2.6 Ajuda consistente · A | Inspeção do menu e rodapé institucional. | PASS | Links institucionais repetidos no rodapé na mesma ordem. |
| 3.3.1–3.3.3 Identificação de erro, instruções e sugestões · A/AA | Conferência, campos monetários, resposta livre e organizador mostram instruções e correção textual. | PASS | [Campo inválido](../evidence/stage-08/limite-invalido.png) · [Árvore](../evidence/stage-08/arvore-acessivel.txt) |
| 3.3.4 Prevenção de erros · AA | Confirmação de remoção individual, coletiva e da organização. | PASS | O novo diálogo individual mostra as dezenas e permite cancelar com retorno de foco. [Evidência](../evidence/stage-08/depois-exclusao-individual.png) |
| 3.3.7 Entrada redundante · A | Retorno às perguntas, edição e reuso da lista local. | PASS | O quiz conserva respostas ao voltar. O organizador reutiliza os registros selecionados. |
| 3.3.8 Autenticação acessível · AA | Inventário da aplicação. | NOT_APPLICABLE | Sem contas ou autenticação. |
| 4.1.2 Nome, função e valor · A | Axe, árvore e consulta de estados `pressed`, `checked`, `invalid` e `disabled`. | PASS | [Árvore](../evidence/stage-08/arvore-acessivel.txt) |
| 4.1.3 Mensagens de status · AA | Regiões dinâmicas e alertas na árvore. Inspeção de erro, resultado, atividade de download e cópia. | PARTIAL | Anúncios reais, repetição e latência precisam de leitores de tela físicos. |

O critério 4.1.1 foi removido na WCAG 2.2. A auditoria de movimento reduzido usou `prefers-reduced-motion` e verificou duração zero na transição da home. A inspeção de PDF confirma que o texto é extraível. O arquivo gerado por `pdf-lib` é sem estrutura de marcação e sua conformidade PDF/UA permanece sem avaliação.
