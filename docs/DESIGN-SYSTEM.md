# Design system proposto

A direção Editorial é a base recomendada. Os tokens do protótipo estão em [tokens.css](../design/previews/tokens.css). As outras colunas permitem comparar as alternativas, sem alterar as decisões de arquitetura.

| Papel semântico | Editorial | Utilitário | Celebração |
| --- | --- | --- | --- |
| Fundo principal | #F7F6F0 | #F1F5FA | #FAF3FC |
| Fundo secundário | #E4EBE1 | #DEEAF8 | #EEE2F8 |
| Superfície | #FFFDF8 | #FFFFFF | #FFFBFF |
| Texto principal | #192D24 | #152C46 | #352050 |
| Texto secundário | #475A50 | #455B71 | #5B466D |
| Borda de agrupamento | #C7D1C5 | #C0D0E2 | #D9C9E4 |
| Limite de controle | #718378 | #607994 | #846B96 |
| Primária | #123D30 | #153B69 | #522D78 |
| Sobre primária e seleção | #FFFFFF | #FFFFFF | #FFFFFF |
| Destaque gráfico | #DFBB76 | #F4CA70 | #EF9F88 |
| Sucesso | #21583E | #206144 | #246044 |
| Erro | #9B2835 | #A1283B | #9B2946 |
| Atenção | #735014 | #755010 | #734C17 |
| Desabilitado | #E3E5DF | #DFE6EE | #EAE0EF |
| Texto desabilitado | #475A50 | #455B71 | #5B466D |
| Foco | #7B5014 | #744B0B | #752659 |
| Selecionado | #123D30 | #153B69 | #522D78 |
| Fundo de dezena | #E4EBE1 | #DEEAF8 | #EEE2F8 |

O foco em superfícies escuras usa #FBE190. O destaque gráfico entra onde há contraste com sua base. Texto e contorno de controle têm papéis diferentes das bordas de agrupamento. Status incluem rótulos legíveis e seleção tem indicador textual, nativo ou símbolo de confirmação.

## Tipografia e dimensões

- Newsreader (Editorial), Work Sans (UI e Utilitário) e Bricolage Grotesque (Celebração) são fontes de uso comercial sob SIL OFL 1.1. Versões WOFF2 latinas fornecidas por Fontsource 5.3.1 e arquivos OFL incluídos em [assets](../design/previews/assets/). Confirmar cobertura de caracteres que ultrapassem o subconjunto latino ao preparar conteúdo definitivo. Fallbacks Georgia e system-ui. Apenas famílias referenciadas pelo tema são baixadas no navegador e a UI usa `font-display: swap`. Valores e dezenas usam numerais tabulares. Para PDF, testar glifos do português e impressão com fonte incorporada antes de adotar uma biblioteca.
- Corpo 1 rem com entrelinha de 1,55. Textos auxiliares em torno de .87 rem. Títulos responsivos com `clamp()` e pesos distintos. Container até 76 rem, texto de leitura até 43 rem. Quebra em 45 rem para reorganizar o espaço em colunas, com número de colunas da grade conforme largura efetiva.
- Espaçamento de 4, 8, 12, 16, 24, 32, 48 e 64 px com raiz de 16 px. Raio de .3 rem em controles, .6 rem em painéis e círculo nas dezenas de resumo. Sombra única suave em simulações de folha. Controles principais têm altura mínima de 44 px, mesmo com zoom. Na grade, preservar 44 × 44 px em larguras representativas.
- Foco com contorno de 3 px e afastamento de 3 px. Hover e active graduais em 120 ms, curva `cubic-bezier(.2,.65,.3,1)`. O resultado usa 180 ms da mesma curva para opacidade e deslocamento discreto de 4 px. Transições e movimento ficam reduzidos a duração desprezível com `prefers-reduced-motion`. As mudanças de estado e de pergunta são imediatas e o foco é reposicionado no título.

## Componentes e estados

| Grupo | Estados e comportamento |
| --- | --- |
| Botões primário, secundário e textual | Default, hover, foco, active e disabled. Mostrar texto em espera somente quando houver operação em andamento. |
| Campos e resposta livre | Rótulo estável, instrução, foco, inválido, caracteres limitados e mensagem contextual. Usar `aria-invalid` e descrição quando aplicável. |
| Alternativas, navegação e progresso | Rádio nativo com foco e seleção identificáveis. Navegação mostra item atual. Progresso combina texto e barra semântica. |
| Dezena, grade e resumo monetário | Controles com confirmação visível e `aria-pressed`. Valores descritivos em BRL. Contador atualizado em região de estado. |
| Item de jogo, diálogo e vazio | ID e lista de dezenas, edição e exclusão. Confirmação em diálogo nativo e foco devolvido no cancelamento. Estado vazio oferece ação direta. |
| Feedback | Informação, atenção, erro e confirmação. Preferir região de estado junto à ação a mensagens sobrepostas que desaparecem antes da leitura. |
| Compartilhamento e rodapé | Prévia com combinação e mensagens, opções voluntárias e navegação institucional. |
| Publicidade | Exemplo opcional no mostruário, separado das ações e rotulado. Em produção, reservar espaço apenas quando a área estiver habilitada. Evitar posicionamento entre perguntas ou junto a controles críticos. |

Os estados de foco e hover podem ser acionados no [mostruário navegável](../design/previews/index.html?tema=editorial#sistema). Consulte [evidências](evidence/stage-01/README.md) para estados estáticos.
