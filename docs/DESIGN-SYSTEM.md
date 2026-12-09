# Design system proposto

## Aplicação da Etapa 02

A identidade Minimalismo funcional contemporâneo, com DM Sans, trevo e temas claro e verde, está aprovada. Na aplicação, o canvas é contínuo do cabeçalho ao rodapé, em `#F6F8F6` no claro e `#22C55E` no verde. O verde mantém superfícies brancas nos cards e texto escuro no canvas. Introdução e rodapé são centralizados. Os elementos dentro dos cards e estados provisórios mantêm alinhamento adequado à leitura. O conteúdo tem largura máxima de 65 rem, inclusive em ultrawide, e a grade principal passa a três colunas a partir de 48 rem. O controle de tema e o acesso a Meus jogos têm alvos de 44 px.

Os [tokens da aplicação](../src/styles/tokens.css) organizam as cores, o foco, o espaçamento, a tipografia, os raios, a sombra, a largura e o tempo de transição. A preferência por movimento reduzido elimina a transição dos cards. Os tokens do protótipo seguem disponíveis como referência histórica abaixo. A composição aprovada substitui, na aplicação, o cabeçalho e o rodapé cromaticamente separados da Etapa 01.2.

## Ferramentas da Etapa 03

A grade usa botões de pelo menos 44 px, com número, marca de confirmação e `aria-pressed` para as dezenas selecionadas. Listas de dezenas quebram em várias linhas. Superfícies, campos e avisos usam os tokens dos dois temas. Totais têm destaque tipográfico e rótulo de estimativa. Formulários de limite informam a sintaxe em reais e erros seguem o mesmo padrão visual. Somente a limpeza total usa diálogo de confirmação.

## Quiz personalizado

A ilha do quiz usa coluna central de até 37 rem, progresso nativo, alternativas em superfícies arredondadas de pelo menos 44 px e verde de seleção acompanhado do rádio marcado. O campo de texto aparece junto à opção livre. Erros usam a linguagem visual dos formulários da aplicação, com rótulos associados. O resultado reaproveita as dezenas tabulares, os estilos de ação e os avisos de Meus jogos. Os dois temas mantêm o mesmo layout e o resultado aparece sem animação. [Capturas do quiz](evidence/stage-05/README.md)

## Arquivos de exportação

O PDF A4 usa branco, trevo original, um traço verde curto, Helvetica e separadores discretos para economizar tinta. Os cartões usam DM Sans, fundo branco ou verde vibrante e dezenas em círculos. No formato quadrado, as dezenas ficam em uma linha. No vertical, ficam em duas linhas, com margens ampliadas nas extremidades. A interface reaproveita superfícies, foco, estados e botões dos temas existentes. [Arquivos reais](evidence/stage-06/README.md)

## Ferramentas complementares

O gerador reutiliza a superfície de leitura centralizada. O organizador e a conferência usam dois painéis em desktop e uma coluna em mobile. Campos, caixas de seleção e ações reaproveitam raios, estados e alvos de toque do sistema. Na conferência, as dezenas coincidentes têm marca ✓, indicação textual acessível e cor de seleção. [Capturas nos dois temas](evidence/stage-07/README.md)

## Sistema principal

A Etapa 01.1 propõe Minimalismo funcional contemporâneo. Os [tokens revisados](../design/previews/functional.css) complementam os componentes compartilhados do protótipo.

| Papel | Valor | Aplicação |
| --- | --- | --- |
| Fundo, superfície | `#F6F8F6`, `#FFFFFF` | Páginas e controles |
| Texto principal, texto secundário | `#192A20`, `#465A4D` | Cabeçalhos, rótulos, descrições |
| Verde principal, verde vibrante | `#15803D`, `#22C55E` | Botões com texto branco, ícone de destaque com traço escuro |
| Verde claro | `#E1F7E9` | Ícones, números de resumo, contagem e realce |
| Borda de agrupamento, borda de controle | `#D4E0D8`, `#70897A` | Divisores, contorno de campos e dezenas |
| Foco | `#087766` | Contorno de 3 px com afastamento de 3 px |
| Seleção | `#146C36` com `#FFFFFF` | Dezena ativa, com marca de seleção e estado semântico |
| Erro | `#A52631` sobre `#FFF0F1` | Campo inválido e mensagem de correção |
| Atenção | `#745115` sobre `#FFF5D9` | Avisos sobre disponibilidade e limites |
| Sucesso | `#176537` sobre `#E1F7E9` | Feedback de ação e ícones |
| Desabilitado | `#4F6054` sobre `#E5EBE6` | Ações indisponíveis |

**Tipografia.** Manrope, DM Sans e Inter foram avaliadas conceitualmente por forma, numerais e uso em interface. Manrope tem desenho geométrico mais marcado. Inter tem aparência neutra. A proposta usa DM Sans pela abertura dos caracteres e pelo equilíbrio entre leitura e tom amigável. O arquivo latino variável, Fontsource 5.3.1, tem 36.932 bytes, cobertura para português brasileiro e licença SIL OFL 1.1, incluída no repositório. A família é servida localmente com `font-display: swap` e fallback de sistema. Valores e dezenas usam numerais tabulares.

**Composição.** Um único cabeçalho, largura de conteúdo até 65 rem e áreas de leitura até 37 rem. Cards com raio de 1 rem agrupam somente as ações centrais e blocos de trabalho. Links de navegação, alternativas e botões principais preservam área de toque de pelo menos 44 px nas larguras testadas. O verde vibrante destaca ícones com traço escuro. Para texto branco, os botões usam o verde principal mais profundo. As dezenas usam número, marca de seleção e `aria-pressed`.

**Movimento.** A interface dá feedback imediato. Transições de estado usam até 120 ms e são suprimidas sob preferência por movimento reduzido. O resultado do quiz aparece sem animação nesta direção. A marca revisada pode ser vista em fundo claro e invertida no [mostruário](../design/previews/index.html#sistema).

### Aparências clara e verde

O tema claro mantém o fundo `#F6F8F6` e as superfícies brancas. O verde usa `#22C55E` no fundo, `#14743A` no cabeçalho e no rodapé, branco nessas faixas, bordas de faixa `#155C30`, texto secundário `#253D2D` e foco `#16422A` no conteúdo e branco nas faixas. A cor dos cartões, campos, seleção, erros, sucessos, alertas e estados desabilitados continua definida pelos tokens compartilhados. Texto escuro no fundo vibrante mantém a legibilidade.

O seletor `data-appearance` altera tokens e decorações do tema funcional no mesmo HTML. `data-theme` continua identificando a direção visual, inclusive as propostas históricas. O botão com círculo dividido tem alvo de 44 px, nome constante “Tema verde” e estado `aria-pressed`. A prévia A4 e a impressão usam fundo branco. Os cartões mantêm a identidade fixa do artefato.

## Referência histórica da Etapa 01

Editorial foi a direção recomendada na Etapa 01 e não foi aprovada pelo proprietário. Os tokens do protótipo estão em [tokens.css](../design/previews/tokens.css). As outras colunas permitem comparar as alternativas, sem alterar as decisões de arquitetura.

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

## Controles com texto ampliado e foco

O aviso de falha do tema ocupa uma linha no próprio cabeçalho e pode quebrar internamente. O seletor do cartão usa nomes curtos de formato e mostra o formato completo e as dimensões em texto associado. Ações que aguardam gravação, PDF ou compartilhamento mantêm o foco visível e indicam indisponibilidade temporária. Os alvos medidos da grade, do tema e das ações principais têm altura mínima de 44 CSS px. [Evidências](evidence/stage-08/README.md)

## Acabamento da interface

Os cards de desktop usam a largura interna para título e descrição. Título, corpo e retorno das páginas institucionais compartilham uma coluna de leitura de 37 rem. Os valores monetários usam numerais tabulares, com rótulos comuns entre montagem, lista, quiz e ferramentas. O token de erro distingue ações destrutivas, com rótulos explícitos e confirmação onde o fluxo já exige. Estados de erro, atenção e sucesso usam a mesma regra visual nos jogos e no quiz. [Comparações](evidence/stage-09/README.md)
