# Relatório da Etapa 01 · Identidade visual

## 1. Resumo executivo

Três propostas visualmente distintas foram produzidas e reunidas em uma galeria navegável. A direção recomendada, Editorial contemporâneo, tem fluxos conceituais completos, tokens, componentes, cartões e conceito de PDF. A escolha final é de Valter da Silva.

## 2. Estado inicial

O checkout `/workspace/EiSena` correspondia a `ValterVS/EiSena`, na branch `main` em `628442652de46a1f753d8192f4eed66dba33c9ff`, com árvore limpa. A documentação completa da Etapa 00 estava presente. A aprovação com ressalvas e a arquitetura aprovada foram registradas no estado do projeto e em decisões. O trabalho visual foi feito na branch local `design/visual-identity`.

## 3. Referências exploradas

O proxy respondeu HTTP 403 no túnel para dez endereços públicos. A exploração usou referências conceituais registradas com fonte candidata, aplicação e elementos a evitar. Ativos de terceiros usados na interface se limitam às fontes WOFF2 licenciadas sob OFL 1.1. [Referências](../DESIGN-DIRECTION.md#exploração-de-referências)

## 4. Proposta A

**Editorial contemporâneo**, assinatura Horizonte, verde, marfim e ouro fosco. Newsreader e Work Sans separam voz editorial e controles. Paisagem geométrica, navegação direta e lista de ferramentas. O título expressivo precisa de controle de quebras em telas estreitas. [Início desktop](../evidence/stage-01/editorial-home-desktop.png) · [Início mobile](../evidence/stage-01/editorial-home-mobile.png)

## 5. Proposta B

**Utilitário brasileiro**, assinatura Mosaico, fundo azul-claro e detalhes de azul profundo. Uma única família, Work Sans, facilita a leitura de controles e números. Montagem, lista e quiz aparecem em módulos compactos. A composição é eficiente e o símbolo geométrico tem menor distinção fora do produto. [Início desktop](../evidence/stage-01/utility-home-desktop.png) · [Início mobile](../evidence/stage-01/utility-home-mobile.png)

## 6. Proposta C

**Celebração contemporânea**, assinatura Ritmo, ameixa, lavanda e salmão. Bricolage Grotesque amplia a personalidade da chamada, com Work Sans nos controles. Um traço gráfico contínuo enfatiza quiz e cartões. A área expressiva demanda cuidado para manter as ferramentas descobríveis. [Início desktop](../evidence/stage-01/celebration-home-desktop.png) · [Início mobile](../evidence/stage-01/celebration-home-mobile.png)

## 7. Comparação das propostas

A destaca identidade e longevidade, B destaca visibilidade das tarefas e facilidade de implementação, e C destaca expressão e compartilhamento. A matriz fundamenta as notas por critério em escala de 1 a 5. [Matriz completa](../DESIGN-DIRECTION.md#comparação)

## 8. Direção recomendada

Editorial contemporâneo. A composição dá destaque parecido à montagem e ao quiz, preserva leitura nos controles e usa uma assinatura reconhecível em telas, cartões e papel. A recomendação é uma proposta para aprovação.

## 9. Design system

Paletas semânticas das três direções, escala de espaçamento e tipografia, foco, movimento, raios e adaptações de largura. O mostruário apresenta botões, formulários, progresso, dezenas, estados vazios e de feedback e publicidade conceitual. Fluxos mostram diálogo, itens de jogo, navegação, rodapé e partilha. [Especificação](../DESIGN-SYSTEM.md) · [Mostruário](../evidence/stage-01/editorial-design-system.png)

## 10. Protótipos e fluxos

HTML, CSS e JavaScript isolados. As três direções incluem início responsivo, quiz de demonstração e resultado. A direção recomendada inclui montagem, seleção, lista vazia e preenchida, edição, exclusão, limite pessoal, calculadora, navegação institucional e ferramentas complementares. Os preços, dezenas ilustrativas e resultados fixos estão sinalizados. [Fluxos](../UX-FLOWS.md)

## 11. Cartões e PDF

Conceitos de cartões 1:1, 9:16 e horizontal. Cada proposta tem um cartão SVG quadrado de amostra para download. O conceito de PDF é um layout A4 monocromático com tabela, estimativa fictícia, paginação e aviso de documento não oficial. [Formatos de cartão](../evidence/stage-01/editorial-card-formats.png) · [Conceito A4](../evidence/stage-01/editorial-pdf-a4.png)

## 12. Responsividade

Verificadas as larguras 320, 360, 375, 390, 430, 768, 1024, 1280 e 1440 px. As 144 combinações regulares passaram nas checagens de largura e os alvos da grade tiveram pelo menos 44 × 44 px. A grade foi ajustada à largura disponível, o contador e o aviso foram aproximados das dezenas e títulos ganharam quebra de contingência para ampliação. Também foi verificado o quiz editorial em 320 px com fonte-base ampliada a 200%.

## 13. Acessibilidade

Verificados foco por teclado e atalho para o conteúdo, rótulos, seleção sem depender só de cor, diálogo nativo, erros, movimento reduzido, imagens e contraste. O cálculo passou em 39 pares de texto, 24 pares de controles e foco e cinco pares adicionais para composições escuras. A revisão visual levou à correção do contraste das dezenas em Celebração, e o axe identificou um agrupamento que passou a ter papel semântico. O axe 4.10.3 avaliou 16 telas, sem violações detectadas ou itens inconclusivos nessa execução. A validação não incluiu auditoria integral, leitores de tela em dispositivos reais nem ensaio físico de impressão.

## 14. Evidências

26 capturas de Chromium, produzidas no protótipo e revisadas em conjunto visual, com destaque para os fluxos, estados e formatos de exportação. [Índice das capturas](../evidence/stage-01/README.md) · [Galeria navegável](../../design/previews/index.html?galeria=arquivo)

## 15. Execução local

No PowerShell, a partir do checkout com Python disponível:

```powershell
py -3 -m http.server 4173 --bind 127.0.0.1 --directory design/previews
```

Em outro terminal:

```powershell
Start-Process 'http://127.0.0.1:4173/index.html'
```

O Chromium gerenciado da nuvem bloqueou o esquema `file:`. As validações usaram servidor local em loopback. O protótipo usa recursos locais. [Instruções](../UX-FLOWS.md#visualização-local-no-windows)

## 16. Arquivos criados ou alterados

`design/previews/` contém HTML, estilos, interações, símbolos, cartões e fontes licenciadas. `design/validation/` contém as verificações. `docs/evidence/stage-01/` reúne os PNGs e seu índice. Os documentos permanentes de direção, sistema, fluxos, arquitetura, decisões e status foram atualizados ou criados, junto com a navegação do README.

## 17. Validações

- `node --check design/previews/preview.js` e checagem de sintaxe dos scripts de validação. Resultados bem-sucedidos.
- `python3 design/validation/check-contrast.py`. Todos os 68 pares passaram os limiares aplicáveis.
- `PLAYWRIGHT_MODULE=/opt/codex/cua_node/lib/node_modules/playwright CHROMIUM_PATH=/usr/bin/chromium EVIDENCE_DIR=docs/evidence/stage-01 node design/validation/check-previews.cjs`. Resultados de 145 verificações de layout, navegação, foco, quiz, resposta livre, download, edição de jogos e calculadora. Nenhum erro de página ou solicitação externa pelo protótipo.
- `PLAYWRIGHT_MODULE=/opt/codex/cua_node/lib/node_modules/playwright CHROMIUM_PATH=/usr/bin/chromium AXE_BUNDLE=/tmp/eisena-axe.min.js node design/validation/check-accessibility.cjs`. Checagem automatizada em 16 telas com axe 4.10.3.
- Revisão visual das 26 capturas, checagem de links e âncoras e `git diff --cached --check`. Os fluxos exercitados são protótipos.

## 18. Commits

- `9d60739bfc75d33c59259bf59ee30edd1a1b7d99` · `feat: add visual identity prototypes`
- `docs: record visual identity review` · commit que introduz este relatório. Consulte o hash com `git log -1 --format=%H -- docs/reports/stage-01-visual-identity.md`.

## 19. Estado final do Git

Branch local `design/visual-identity`. O commit que inclui este relatório é o HEAD de entrega. O comando `git status --short --branch --untracked-files=all` confirma a árvore limpa após versionar. A integração fica sob os mecanismos do Codex Cloud.

## 20. Custos

Custo adicional de R$ 0. Fontes de uso aberto e ferramentas de validação foram usadas sem contratação. Nenhum anúncio foi integrado e nenhuma publicação em produção foi realizada.

## 21. Riscos e ressalvas

As fontes oficiais da Caixa permanecem pendentes de consulta e as representações de valores são fictícias. A rede impediu visitar as páginas de referência. A validação foi concentrada em Chromium e ainda exige testes manuais com leitores de tela, navegadores e dispositivos representativos nas etapas adequadas. Disponibilidade jurídica da assinatura depende de pesquisa formal.

## 22. Decisões do proprietário

Aprovar ou solicitar ajustes na direção criativa, assinatura, paleta, tipografia, slogan e fluxos prioritários. Autorizar expressamente o avanço após avaliação.

## 23. Classificação proposta

**APPROVED_WITH_RESERVATIONS**. Os protótipos navegáveis, os conceitos e as evidências estão entregues. A pesquisa pública de referências ficou bloqueada, as regras oficiais continuam pendentes e a auditoria completa de acessibilidade permanece futura.

## 24. Próxima etapa

Após aprovação expressa, iniciar a Etapa 02 com a estrutura técnica Astro, React e TypeScript estrito já aprovada. Incorporar as escolhas visuais aceitas em tokens e componentes de produção e configurar as ferramentas de qualidade. A Etapa 02 permanece aguardando autorização.
