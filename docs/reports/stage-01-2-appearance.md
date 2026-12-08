# Etapa 01.2 · Tema claro e tema verde

O protótipo preserva o Minimalismo funcional contemporâneo da Etapa 01.1 e abre no tema claro para novos visitantes. Um botão de 44 × 44 px no cabeçalho alterna para o tema verde e de volta ao claro. O círculo dividido indica a função e o estado pressionado identifica o tema ativo. O mesmo controle aparece na galeria.

O verde vibrante `#22C55E` cobre o fundo. O cabeçalho e o rodapé usam `#14743A` com texto branco. Cards, campos e elementos de exportação mantêm superfícies claras. As variações de texto, foco e borda são tokens CSS. Os estados de seleção, erro, sucesso, atenção e desabilitado continuam compartilhados. [Tokens](../DESIGN-SYSTEM.md#aparências-clara-e-verde)

O script [appearance.js](../../design/previews/appearance.js) lê `eisena.appearance` antes do CSS. Um valor ausente ou inválido seleciona o claro. Se o armazenamento falhar, o claro permanece ativo e uma mensagem informa a limitação ao tentar alternar. A escolha permanece após recarga e durante a navegação. Como a alternância altera atributos e tokens, o campo ativo, a seleção em andamento e os jogos da sessão não são recriados.

## Validação

- `design/validation/check-appearance.cjs`: 88 combinações de tela e largura entre 320 e 1440 px sem overflow. Confirmou alternância por teclado e toque, foco visível, alvo de 44 px, ausência de deslocamento do botão, persistência e fallback com armazenamento inválido ou bloqueado. Confirmou o fundo verde antes de carregar o script da interface e a impressão branca.
- Axe: 12 avaliações sem violações automatizadas. Dois apontamentos de contraste inconclusivos eram a marca branca da dezena selecionada. O contraste branco sobre `#146C36` foi verificado pelo cálculo dos tokens.
- `python3 design/validation/check-contrast.py`: contraste de 5,17:1 ou maior para texto e de 3,54:1 ou maior para os novos pares de foco e borda no fundo verde. Os pares preservados também passaram.
- `design/validation/check-revision.cjs`: regressão de 120 combinações de layout e dos fluxos de montagem, edição, exclusão, quiz, cartão e calculadora. Scripts de navegador executados em Chromium com Playwright e, na primeira verificação, axe 4.10.3.

Os 12 registros comparativos estão no [índice de evidências](../evidence/stage-01-2/README.md). A validação automatizada em Chromium não substitui a auditoria integral com outros navegadores, leitores de tela e dispositivos reais. Valores e resultados continuam demonstrativos.

## Visualização local

No PowerShell, a partir do checkout:

```powershell
py -3 -m http.server 4173 --bind 127.0.0.1 --directory design/previews
```

Em outro terminal, abra a galeria e use o botão **Tema verde**:

```powershell
Start-Process 'http://127.0.0.1:4173/index.html?galeria=revisao'
```

## Git e revisão

Branch `design/visual-identity`, base local `4d2f049`. Os commits e evidências anteriores foram preservados. O código do protótipo fica em `design/previews`. A revisão usa o [PR #1](https://github.com/ValterVS/EiSena/pull/1) em rascunho. A confirmação do SHA remoto acompanha a entrega.

- `8bba6df` · `feat: add persistent green theme`
- `docs: document theme switching` · commit deste relatório.

**Custo adicional:** R$ 0. **Classificação proposta:** `APPROVED_WITH_RESERVATIONS`, sujeita à aprovação visual e às verificações de acessibilidade futuras. A Etapa 02 continua pendente de autorização.
