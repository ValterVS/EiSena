# Etapa 09 — Refinamento visual do EiSena

**Classificação proposta** `APPROVED_WITH_RESERVATIONS` · **Revisão** 8 de dezembro de 2026, horário de Brasília · **Entrega** [PR #9 em rascunho](https://github.com/ValterVS/EiSena/pull/9)

A revisão inspecionou as 12 rotas, o resultado do quiz e a prévia dos cartões. Corrigiu oito problemas de hierarquia e consistência, com foco na ordem das ações, na leitura das dezenas e na identificação dos estados. Foram preservados o trevo, DM Sans, os dois temas, o fundo contínuo e o limite central de 65 rem. Os arquivos PDF e PNG comparados permaneceram idênticos byte a byte.

## Base e auditoria

O checkout `/workspace/EiSena` estava limpo em `fix/accessibility-and-responsive-layouts`, no SHA `70573c8cff7bab6cd5ed520550d715bc2cb962fd`. Os PRs [#6](https://github.com/ValterVS/EiSena/pull/6), [#7](https://github.com/ValterVS/EiSena/pull/7) e [#8](https://github.com/ValterVS/EiSena/pull/8) estavam integrados. A branch `refactor/visual-polish` parte da `main` remota em `785ce59c1812943d013e0779ef1e3e383481fe1b`. A árvore de arquivos da base coincide com a ponta da Etapa 08.

Foram consultados o design system, os protótipos de referência e os relatórios das Etapas 01.1, 01.2, 02 e 08. As imagens dos protótipos ajudaram a conferir ícones, controles e a relação entre ferramentas. A continuidade de fundo adotada na Etapa 02 orienta a interface atual. Antes de editar, a aplicação base foi compilada, executada e capturada em Chromium. As comparações usam os mesmos dados sintéticos, tema e dimensões de janela. Os casos incluem uma seleção de 20 dezenas, registros de três origens, resposta de quiz determinística, limite inválido, centavos residuais de grupo e resultado manual. [Galeria comparativa](../evidence/stage-09/README.md)

## Achados e refinamentos

Foram tratados quatro achados de impacto **médio**, que dificultavam entender uma ação, um estado ou uma leitura, e quatro de impacto **baixo**, ligados a ritmo ou consistência.

| ID · impacto | Página ou componente | Estado inicial e problema | Refinamento |
| --- | --- | --- | --- |
| V01 · baixo | Home | A descrição de montagem ocupava três linhas a 320 px. Em desktop, a coluna do ícone da seta também reduzia o espaço disponível para o texto. | Descrição curta e centrada na estimativa. No desktop, a descrição usa toda a largura interna e o espaçamento segue os tokens existentes. O terceiro card acaba aproximadamente 19 px mais cedo a 320 px. [Mobile](../evidence/stage-09/depois/home-mobile.png) · [Ultrawide](../evidence/stage-09/depois/home-ultrawide.png) |
| V02 · baixo | Montagem e calculadora | Contagem isolada do título da grade. Na lista da calculadora, valores proporcionais e quebra do valor ao lado do rótulo reduziam o alinhamento. | Contagem ao lado do título, com quebra natural do grupo de ações. Valores tabulares e estimativas de linha alinhadas ao fim. [Montagem](../evidence/stage-09/depois/montagem-maxima.png) · [Calculadora](../evidence/stage-09/depois/calculadora.png) |
| V03 · médio | Meus jogos vazio | O aviso de exportação vinha antes da informação sobre a lista vazia e da ação de montagem. | Estado vazio e ação principal primeiro. A ajuda de exportação fica abaixo. [Comparação](../evidence/stage-09/README.md#galeria-da-revisão-visual-do-eisena) |
| V04 · médio | Registros e confirmações | Editar e Excluir tinham a mesma apresentação. A origem do registro ficava visível na conferência e no PDF. | Excluir e Remover usam o token semântico de erro com verbos visíveis. As confirmações continuam explícitas. A lista reaproveita os rótulos de origem do domínio e dá espaço próprio ao valor. [Lista](../evidence/stage-09/depois/jogos-lista.png) |
| V05 · baixo | Quiz, resultado e gerador | Instruções secundárias tinham peso parecido com o enunciado. Meus jogos competia com as ações do resultado e o total estimado aparecia em texto corrido. | Enunciado com entrelinha maior, orientação em tom secundário, total no padrão monetário e cartão junto à inclusão. Navegação para Meus jogos em estilo textual. No gerador, a ação de gerar passa a secundária após o resultado. [Quiz](../evidence/stage-09/depois/quiz-resultado.png) · [Gerador](../evidence/stage-09/depois/gerador.png) |
| V06 · baixo | Estados, campos e organizador | Quiz e ferramentas duplicavam estilos de feedback. Avisos fora dos painéis podiam perder a aparência semântica. No grupo, havia espaço de seção entre a caixa e suas próprias dezenas. | Avisos de erro, atenção e sucesso usam a mesma regra. Ações textuais e preenchimento de painéis são compartilhados. O espaço menor liga a caixa de seleção à lista que controla. [Organizador](../evidence/stage-09/depois/organizador.png) |
| V07 · médio | Conferência | A 430 px, a grade automática formava uma linha de quatro campos e outra de dois. | Duas linhas de três, com a ordem do DOM e controles de pelo menos 44 × 44 CSS px nos tamanhos testados. Origem manual, marcas e texto de coincidência preservados. [Antes](../evidence/stage-09/antes/conferencia.png) · [Depois](../evidence/stage-09/depois/conferencia.png) |
| V08 · médio | Sobre, Privacidade, Termos e Jogo responsável | Parágrafos centrados em um eixo e retorno alinhado em outro. A redação de Termos permitia leitura ambígua da negação. | Título, texto e ação no mesmo eixo dentro da coluna de 37 rem. Termos explicita as três restrições e conserva o aviso preliminar. [Antes](../evidence/stage-09/antes/termos.png) · [Depois](../evidence/stage-09/depois/termos.png) |

## Identidade, leitura e comportamento

A home mantém o título, os três cards principais, a lista complementar e o acesso direto às ferramentas. Os ícones originais compartilham a mesma linguagem de traço. O cabeçalho foi conferido com marca, seletor de tema, contador e foco visível. Cabeçalho e rodapé continuam transparentes sobre o canvas claro ou verde. Os links institucionais permanecem centralizados no rodapé. Em telas ultrawide, o conteúdo se mantém centralizado em até 1040 CSS px. A composição conserva as superfícies brancas, os raios de controle e os verdes semânticos.

A inspeção cobriu 320×568, 360×640, 390×844, 414×896 e 430×932, mais 768, 1024, 1280, 1440, 1920, 2560 e 3440 CSS px. As 12 rotas foram inspecionadas visualmente a 390 px nos dois temas. A home teve captura e medição nos 12 perfis em cada tema. A suíte de regressão manteve as 384 combinações básicas da Etapa 08, ampliou texto e espaçamento em 320 CSS px e verificou teclado, foco, toque, movimento reduzido, tema persistente, diálogos e erros. [Medições](../evidence/stage-09/medicoes.json) · [Suíte](../../tests/e2e/accessibility.spec.ts)

O contraste independente em sRGB deu **7,19:1** para ações destrutivas sobre branco e **6,50:1** no hover. A orientação secundária sobre o verde mede **5,17:1**. As 16 varreduras direcionadas e as 31 da suíte de acessibilidade reportaram zero violações. Em cada conjunto, a regra `color-contrast` pediu inspeção dos símbolos decorativos de coincidência. O marcador branco sobre `#146c36` mede **6,51:1**, e a quantidade e as dezenas coincidentes também são apresentadas em texto. A cobertura WCAG e a validação com leitores de tela físicos continuam nos termos da auditoria anterior. [Resultados axe](../evidence/stage-09/axe.json) · [Matriz WCAG da Etapa 08](stage-08-wcag-matrix.md)

## PDF e cartões

O navegador baixou o PDF e os quatro PNGs em cada build com a mesma combinação. A comparação de bytes e os hashes coincidiram para os cinco arquivos. O Poppler confirmou uma página A4 de 595,28 × 841,89 pt, quatro registros, seleção de 20 dezenas, origem, total de R$ 232.578,00, paginação e avisos extraíveis. Foram inspecionados o cabeçalho, as margens e a página rasterizada. Cada cartão quadrado mede 1080 × 1080 e cada vertical 1080 × 1920. A inspeção verificou a marca, as seis dezenas, as margens e o aviso abaixo. O PDF é predominantemente branco. [PDF](../evidence/stage-09/exportados/arquivo-4-registros.pdf) · [Cartões](../evidence/stage-09/README.md#arquivos-gerados-no-navegador)

## Desempenho e integridade

Comparação em perfis limpos do Chromium, com o build servido localmente. O total soma apenas os arquivos em `dist`. O JavaScript inicial soma em gzip os módulos solicitados até a rede ficar ociosa. Foram observadas apenas requisições à própria origem nos cenários medidos. Os testes confirmaram catálogo restrito ao quiz, PDF e geração de imagens sob demanda. A inspeção de Git confirmou que domínio, catálogo, vetores, persistência, renderizadores de exportação e dependências ficaram fora do diff de código.

| Métrica | Base | Entrega | Variação |
| --- | ---: | ---: | ---: |
| Build | 930.654 B | 931.697 B | +1.043 B |
| Arquivos estáticos | 41 | 41 | 0 |
| Páginas HTML | 12 | 12 | 0 |
| Home · JS inicial em gzip | 73.421 B | 73.421 B | 0 B |
| Quiz · JS inicial em gzip | 92.897 B | 92.916 B | +19 B |
| Meus jogos · JS inicial em gzip | 79.342 B | 79.391 B | +49 B |

## Validações e revisão local

| Comando/ensaio | Resultado |
| --- | --- |
| `npm ci --cache /tmp/eisena-npm-cache` | 408 pacotes, lockfile existente. |
| `ASTRO_TELEMETRY_DISABLED=1 npm run check` | 82 arquivos, zero erros, avisos ou sugestões. |
| `npm run lint` e `npm run format:check` | Aprovados. |
| `npm run test` | 142 de 142 aprovados. |
| `npm run quiz:review:check` | Catálogo Markdown sincronizado. |
| `ASTRO_TELEMETRY_DISABLED=1 npm run build` | Build estático funcional com 12 páginas. |
| `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/chromium ASTRO_TELEMETRY_DISABLED=1 npm run test:e2e` | 60 de 60 aprovados. A cobertura anterior foi preservada. Os dois novos testes verificam origem e estado vazio da lista, e as dimensões e a ordem dos campos da conferência. |
| `npm audit --cache /tmp/eisena-npm-cache` | Zero vulnerabilidades reportadas. |
| `git diff --check` | Aprovado. |
| Chromium 156.0.8078.79, Playwright 1.65.2, axe-core 4.14.1, Poppler 26.05.0 | Revisão visual, contraste, checagem do build, validação das exportações e 37 imagens na galeria. |

No PowerShell, na raiz do clone, use Node 24 e npm 11.

```powershell
npm ci
npm run build
npm run preview -- --host 127.0.0.1 --port 4321
```

Em outro terminal, use `Start-Process 'http://127.0.0.1:4321/'`. Para navegador automatizado no Windows, execute `npx playwright install chromium` e depois `npm run test:e2e`. Para abrir a galeria use o GitHub, a prévia Markdown do editor ou `Invoke-Item .\docs\evidence\stage-09`. [Roteiro físico](../DEVICE-TEST-CHECKLIST.md)

## Git, custos e pendências

A branch remota `refactor/visual-polish` reúne `refactor: refine interface hierarchy and controls` (`871ed59`) e `docs: record visual review`. A ancestralidade já inclui os PRs #6, #7 e #8. O head remoto e a comparação com `main` são verificáveis no PR #9 em rascunho. Custo de R$ 0 e nenhuma publicação. [Commits e comparação do PR](https://github.com/ValterVS/EiSena/pull/9/commits)

Permanecem pendentes a execução nativa no Windows, Firefox, WebKit, Safari no macOS e iOS, Android físico, leitores de tela, compartilhamento nativo e impressão física. Também permanecem a concorrência de gravação sem Web Locks, a interoperabilidade com builds anteriores, a consulta direta à Caixa e a aprovação editorial definitiva do catálogo. A revisão usa Chromium e os dispositivos são simulados por dimensões de janela. Os resultados não representam aprovação visual pelo proprietário.

A aprovação visual da Etapa 09 precede a auditoria técnica da Etapa 10. O build e as medidas desta entrega servem de base para essa futura auditoria.
