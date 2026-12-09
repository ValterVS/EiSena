# Evidências da auditoria

As 33 capturas usam dados sintéticos. O Chromium foi executado como motor real no Cloud. O perfil Pixel 7, a altura reduzida e os tamanhos de tela representam condições emuladas. As capturas de antes foram produzidas no build de `de5df19` e as demais na branch auditada. As comparações de foco e exportação usam registros sintéticos que podem variar entre as duas execuções.

## Correções

| Cenário | Capturas |
| --- | --- |
| Aviso do tema com texto a 200% | [Antes](antes-tema.png) · [Depois](depois-tema.png) |
| Foco durante exportação PDF | [Antes](antes-pdf.png) · [Depois](depois-pdf.png) |
| Limite pessoal | [Antes de corrigir remoção](antes-limite.png) · [Limite inválido](limite-invalido.png) · [Depois da remoção](depois-limite.png) |
| Formato do cartão e resumo | [Antes](antes-cartao.png) · [Depois](depois-cartao.png) · [Cópia](depois-copia.png) |
| Espera por Web Locks na montagem | [Antes](antes-montagem-pendente.png) · [Depois](depois-montagem-pendente.png) |
| Exclusão e foco por teclado | [Individual antes](antes-exclusao-individual.png) · [Individual depois](depois-exclusao-individual.png) · [Diálogo coletivo](dialogo-teclado.png) |

## Perfis, estados e exportação

| Cenário | Capturas |
| --- | --- |
| Home | [Mobile claro](home-390-light.png) · [Ultrawide verde](home-3440-green.png) |
| Montagem | [320 CSS px com zoom de navegador a 400%](zoom-navegador-400.png) · [390 px](montar-jogos-390-light.png) · [Toque emulado](montagem-toque-emulado.png) |
| Meus jogos e calculadora | [Lista em tablet](meus-jogos-820-light.png) · [Calculadora mobile](calculadora-390-green.png) |
| Quiz | [Mobile claro](quiz-390-light.png) · [Altura reduzida](quiz-janela-reduzida.png) · [Resposta inválida](quiz-erro-campo.png) · [Resultado verde](quiz-resultado-verde.png) |
| Organizador e conferência | [Organizador desktop](bolao-1024-green.png) · [Conferência mobile](resultados-390-green.png) · [Campo em janela curta](resultado-janela-reduzida.png) · [Erro](conferencia-invalida.png) · [Coincidências](conferencia-coincidencias.png) |
| PDF renderizado por Poppler | [20 dezenas](vinte-dezenas-1.png) · [Página 5 de 5](cinquenta-5.png) |

Os arquivos `*-janela-reduzida.png` são capturas de página inteira feitas em janelas curtas. A visibilidade dos campos após foco usa a interseção com a janela no teste automatizado.

[Saída axe](axe.json) · [Árvore acessível](arvore-acessivel.txt) · [Contraste](contraste.md) · [Zoom real](zoom.jsonl) · [Build e rede](build.json) · [Relatório completo](../../reports/stage-08-accessibility-and-responsiveness.md)
