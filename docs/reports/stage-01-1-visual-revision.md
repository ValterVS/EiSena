# Relatório da Etapa 01.1 · Revisão visual

## 1. Resumo

Entregue uma direção principal revisada, Minimalismo funcional contemporâneo, com protótipos navegáveis, componentes e evidências para aprovação visual. A Etapa 02 permanece pendente de autorização.

## 2. Problemas corrigidos

O proprietário não aprovou a recomendação Editorial contemporâneo. A introdução longa, a paisagem estilizada, o verde escuro, o dourado e os títulos serifados saíram da experiência principal. A revisão concentra a abertura nas ferramentas e preserva as propostas e evidências anteriores para comparação.

## 3. Identidade visual

Trevo vetorial original de quatro folhas e wordmark EiSena. O símbolo é usado no cabeçalho, no favicon, nos cartões e em monocromia no conceito de PDF. A escolha final cabe ao proprietário.

## 4. Paleta e tipografia

Verde principal `#15803D` para botões com texto branco, verde vibrante `#22C55E` para destaque com primeiro plano escuro, verde claro `#E1F7E9`, fundo `#F6F8F6`, superfície branca e texto `#192A20`. DM Sans variável é a única família da interface revisada, servida localmente com 36.932 bytes e licença OFL 1.1. [Tokens e escolhas tipográficas](../DESIGN-SYSTEM.md)

## 5. Página inicial

O cabeçalho reúne marca e Meus jogos com contador. O título “Ei, faça seu jogo!” é seguido por Quiz, escolha de dezenas e combinação aleatória. Calculadora, bolão e informação de indisponibilidade da conferência aparecem em uma lista compacta. O rodapé reúne os links institucionais e a indicação de independência da Caixa.

## 6. Protótipos

Início desktop e mobile, montagem desktop e mobile, lista preenchida e vazia, quiz com texto livre, resultado, calculadora, cartões e conceito A4. O cabeçalho e o resumo acompanham o estado em memória da sessão. O quiz preserva a demonstração com seis perguntas, retorno e validação de texto livre. O resultado exibido é fixo. O catálogo de 120 perguntas e o algoritmo determinístico seguem no escopo futuro. [Produto](../PRODUCT.md#quiz-personalizado) · [Fluxos](../UX-FLOWS.md)

## 7. Evidências

17 capturas de Chromium agrupadas por tela e estado. [Índice das imagens](../evidence/stage-01-1/README.md) · [Galeria navegável](../../design/previews/index.html?galeria=revisao)

## 8. Responsividade

120 checagens de tela e largura, incluindo nove larguras de 320 a 1440 px e três verificações a 320 px com texto ampliado a 200%. Sem overflow horizontal no conjunto ensaiado. Os três acessos principais aparecem completos na primeira altura de tela a 320 × 844 px. As capturas desktop e mobile foram revistas visualmente.

## 9. Acessibilidade

Foram verificados alvos de toque, atalho para o conteúdo, foco de teclado visível, seleção sem depender apenas de cor, rótulos, texto ampliado, retorno de foco e movimento reduzido. Dos pares revisados, o mínimo calculado para texto foi 5,02:1 e para controle e foco foi 3,37:1. O axe 4.10.3 avaliou 30 telas e estados, sem violações automatizadas. Na avaliação automática de contraste, seis marcas gráficas de seleção e um parágrafo do diálogo ficaram inconclusivos. As cores efetivas foram conferidas separadamente pelo cálculo de texto branco no verde selecionado e texto principal sobre branco. Permanecem pendentes testes com leitores de tela e auditoria completa.

## 10. Arquivos e validações

- `design/previews/` contém layout revisão, ativos, tipografia, galeria e rotas. As três propostas anteriores mantêm seus endereços por tema e a galeria anterior fica em `?galeria=arquivo`.
- `design/validation/check-revision.cjs`, executado com Playwright, Chromium e axe, passou pelas checagens de layout e pelos fluxos de montagem, edição, exclusão, quiz, download do cartão e calculadora.
- `python3 design/validation/check-contrast.py` passou nos pares de texto, controles e ícones. `node --check` passou nos scripts revisados.
- A impressão pelo Chromium foi conferida com `pdfinfo` e `pdftotext`: uma página A4, total estimado e aviso de documento não oficial.
- Os guias de direção, sistema, fluxo, decisões e estado do projeto foram atualizados, preservando o histórico das decisões e as capturas anteriores.

## 11. Commits

- `38266abfb5941e9d9aa5c07389cd3b9778e6ec6b` · `feat: add functional visual prototypes`
- `docs: record visual revision` · commit deste relatório. Consulte o hash com `git log -1 --format=%H -- docs/reports/stage-01-1-visual-revision.md`.

## 12. Estado do Git

Trabalho na branch `design/visual-identity`, a partir de `2513eb0`. O commit deste relatório é o HEAD da revisão. Os commits das Etapas 00 e 01 são ancestrais da revisão.

## 13. Revisão no GitHub

Branch de trabalho direcionada ao [pull request #1](https://github.com/ValterVS/EiSena/pull/1), em rascunho para avaliação visual. A confirmação do SHA remoto e do estado do pull request acompanha a entrega. A integração à `main` depende do proprietário.

## 14. Execução local no Windows

No PowerShell, com a branch `design/visual-identity` no checkout e Python disponível:

```powershell
py -3 -m http.server 4173 --bind 127.0.0.1 --directory design/previews
```

Em outro terminal:

```powershell
Start-Process 'http://127.0.0.1:4173/index.html'
Start-Process 'http://127.0.0.1:4173/index.html?galeria=revisao'
```

## 15. Custos

R$ 0 de custo adicional. Fontes, protótipos e verificações são locais. Não houve publicação em produção.

## 16. Ressalvas

Valores e combinações são demonstrativos. A confirmação das regras e dos preços da Caixa permanece pendente. O PDF é um conceito estático de impressão. A validação usou Chromium e não substitui auditoria com tecnologias assistivas ou testes de impressão física. A direção e a assinatura aguardam aprovação visual e pesquisa formal de disponibilidade da marca antes de seu uso público. Astro, React e TypeScript estrito permanecem aprovados.

## 17. Classificação proposta

**APPROVED_WITH_RESERVATIONS** para entrega da revisão visual, com aprovação do proprietário e verificações futuras pendentes.
