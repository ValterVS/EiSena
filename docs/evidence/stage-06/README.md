# Evidências de exportação e compartilhamento

Arquivos baixados da aplicação em Chromium no Cloud. As combinações, os registros e o relógio usados nas evidências de PDF são sintéticos. Os quatro PNGs representam o mesmo resultado de quiz de teste. [Relatório da Etapa 06](../../reports/stage-06-export-and-sharing.md)

## PDFs A4

| Exemplo | Páginas | O que conferir |
| --- | ---: | --- |
| [Registro manual](arquivos/registro-manual.pdf) | 1 | Exportação individual com seis dezenas. |
| [Registro do quiz](arquivos/registro-quiz.pdf) | 1 | Origem Quiz e dezena canônica, sem campos privados. |
| [Seleção de dois registros](arquivos/selecao-dois-registros.pdf) | 1 | Origem Manual e Quiz, com total estimado de R$ 232.566,00. |
| [Registro de 20 dezenas](arquivos/vinte-dezenas.pdf) | 1 | Duas linhas de dezenas no mesmo registro e estimativa de R$ 232.560,00. |
| [Lote de 10 registros](arquivos/lote-10-registros.pdf) | 1 | Ordem da lista e total de R$ 232.614,00. |
| [Lote de 50 registros](arquivos/lote-50-registros.pdf) | 5 | Cabeçalhos, total de R$ 232.854,00, avisos e páginas numeradas. |

## Cartões PNG

| Variante | 1080 × 1080 | 1080 × 1920 |
| --- | --- | --- |
| Clara | [Quadrado claro](arquivos/cartao-square-light.png) | [Vertical claro](arquivos/cartao-vertical-light.png) |
| Verde | [Quadrado verde](arquivos/cartao-square-green.png) | [Vertical verde](arquivos/cartao-vertical-green.png) |

## Capturas da aplicação

| Cenário | Capturas |
| --- | --- |
| PDF em Meus jogos | [Lista](capturas/01-pdf-resumo-claro.png) · [Seleção](capturas/02-pdf-selecao-claro.png) · [Lista vazia](capturas/03-pdf-lista-vazia.png) · [Falha no mobile](capturas/04-pdf-falha-verde-mobile.png) |
| Prévia de cartão no mobile | [Quadrado claro](capturas/05-previa-square-light.png) · [Quadrado verde](capturas/05-previa-square-green.png) · [Vertical claro](capturas/05-previa-vertical-light.png) · [Vertical verde](capturas/05-previa-vertical-green.png) |
| Compartilhamento e cópia | [Cancelamento simulado](capturas/06-cartao-cancelamento.png) · [Falha simulada](capturas/07-cartao-falha-compartilhamento.png) · [Texto selecionável](capturas/08-cartao-texto-alternativo-mobile.png) |
| Reflow de PDF e cartão | [PDF a 390 px](capturas/09-pdf-light-390.png) · [PDF a 3440 px](capturas/09-pdf-green-3440.png) · [Cartão a 390 px](capturas/10-cartao-light-390.png) · [Cartão a 3440 px](capturas/10-cartao-green-3440.png) |

## Páginas renderizadas de arquivos exportados

[Registro de 20 dezenas](capturas/11-pdf-vinte-renderizado.png) · [Primeira página de 50 registros](capturas/12-pdf-lote-primeira-pagina.png) · [Última página de 50 registros](capturas/13-pdf-lote-ultima-pagina.png)

Para regenerar os exemplos e capturas da interface, defina `EISENA_EXPORT_EVIDENCE_DIR` e execute `npm run test:e2e -- tests/e2e/export.spec.ts`. As três páginas renderizadas foram obtidas de downloads reais com `pdftocairo -png`. A Web Share API foi simulada nos testes de navegador.
