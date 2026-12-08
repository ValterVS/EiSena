# Evidências do catálogo do quiz

Capturas da galeria gerada a partir da edição `1.0.0`, feitas com Playwright e Chromium no Cloud. A versão completa inclui 120 perguntas e pode ser revisada pelo Markdown ou na galeria offline. [Catálogo completo](../../content/quiz-catalog.md) · [Como abrir a galeria](../../../README.md#revisar-o-catálogo-do-quiz)

| Captura | O que mostra |
| --- | --- |
| [Categorias em desktop](galeria-categorias-desktop.png) | Sumário com 12 categorias, contagem por categoria e início da primeira seção. |
| [Perguntas em desktop](galeria-perguntas-desktop.png) | A seção Imaginação com IDs, enunciados, opções e sinalização de resposta livre. |
| [Pergunta em mobile](galeria-pergunta-mobile.png) | Uma pergunta com seis alternativas, aberta por link direto a 390 px. |

A inspeção verificou todos os 120 enunciados e alternativas no DOM, navegação por âncora, foco inicial pelo teclado e ausência de rolagem horizontal em 320, 390, 768 e 1440 px. A amostra com axe registrou zero violações e zero itens inconclusivos. [Validações e limites](../../reports/stage-04-question-catalog.md)
