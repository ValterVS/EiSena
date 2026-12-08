# Amostras de contraste

Cálculo independente com luminância relativa sRGB e a razão `(Lmax + 0,05) / (Lmin + 0,05)`. As cores são os tokens do build auditado. O mínimo AA para texto normal é 4,5:1. O mínimo para informação necessária à identificação de controles e indicadores é de 3:1 contra as cores adjacentes pertinentes.

| Amostra | Primeiro plano | Fundo ou superfície adjacente | Razão |
| --- | --- | --- | --- |
| Texto principal no tema claro | `#192a20` | `#f6f8f6` | 14,12:1 |
| Texto principal no tema verde | `#192a20` | `#22c55e` | 6,61:1 |
| Texto secundário no tema claro | `#465a4d` | `#f6f8f6` | 6,95:1 |
| Texto secundário no tema verde | `#253d2d` | `#22c55e` | 5,17:1 |
| Texto em painel branco | `#192a20` | `#ffffff` | 15,07:1 |
| Botão primário | `#ffffff` | `#15803d` | 5,02:1 |
| Dezena selecionada | `#ffffff` | `#146c36` | 6,51:1 |
| Erro | `#a52631` | `#fff0f1` | 6,50:1 |
| Aviso de limite | `#745115` | `#fff5d9` | 6,59:1 |
| Sucesso | `#176537` | `#e1f7e9` | 6,33:1 |
| Texto em ação desabilitada | `#4f6054` | `#e5ebe6` | 5,54:1 |
| Borda de controle sobre branco | `#70897a` | `#ffffff` | 3,78:1 |
| Borda do cabeçalho contra o fundo externo verde | `#70897a` | `#22c55e` | 1,66:1 |
| Foco no fundo claro | `#087766` | `#f6f8f6` | 5,12:1 |
| Foco sobre branco no tema claro | `#087766` | `#ffffff` | 5,47:1 |
| Foco no fundo verde | `#16422a` | `#22c55e` | 4,99:1 |
| Foco sobre branco no tema verde | `#16422a` | `#ffffff` | 11,37:1 |

No cabeçalho verde, o ícone do tema em sua superfície e o texto visível de Meus jogos identificam os controles. A borda tem 3,78:1 contra a superfície branca interna. O contorno de foco tem 4,99:1 contra o fundo verde. O estado de jogo selecionado também usa marca e estado semântico. O estado desabilitado tem exceção no critério, com a razão registrada como informação adicional.
