# Etapa 06 · Exportação em PDF, cartões e compartilhamento

## Resumo e base

O EiSena exporta PDFs A4 de uma combinação, de uma seleção ou de todos os registros de **Meus jogos**. O quiz gera cartões PNG claros e verdes em 1080 × 1080 e 1080 × 1920. A pessoa pode conferir a prévia, baixar a imagem, usar o compartilhamento nativo quando compatível ou copiar um resumo. As combinações continuam sendo registros pessoais ou resultados recreativos. [PDFs, cartões e capturas](../evidence/stage-06/README.md)

O checkout inicial em `/workspace/EiSena` estava limpo em `feat/personalized-quiz`, no SHA `fa07f3bfcd2f645624dc647752d0cb8780aec599`. O GitHub confirmou os PRs #3, #4 e #5 integrados. A branch `feat/export-and-sharing` começou na ponta remota da `main`, `f2e38790d5e744769bc7ab9b40bb219937241074`, que preserva a ancestralidade da Etapa 05. Foram conferidos os contratos de jogos, regra de cálculo, quiz, armazenamento e os protótipos visuais A4, cartões, Meus jogos e resultado. [PR #3](https://github.com/ValterVS/EiSena/pull/3) · [PR #4](https://github.com/ValterVS/EiSena/pull/4) · [PR #5](https://github.com/ValterVS/EiSena/pull/5)

## Tecnologias e arquitetura

| Opção avaliada | Resultado |
| --- | --- |
| pdf-lib 1.17.1, MIT | Selecionada. Gera bytes de PDF no navegador, controla A4, margens, texto e páginas. Permite usar Helvetica Base 14 em WinAnsi com caracteres pt-BR testados. |
| jsPDF 4.2.1, MIT | Também permite download direto e desenho paginado. A alternativa com fonte personalizada exigiria outro caminho de incorporação; a exportação por HTML traz dependências opcionais. |
| Impressão nativa | Útil em fluxos manuais, com CSS de impressão. O diálogo do navegador pressupõe que a pessoa escolha salvar e a paginação varia por implementação. |
| Canvas API | Selecionada para gerar PNG com dimensões fixas e composição própria por formato, usando só a fonte e a marca locais. |

Uma dependência direta foi adicionada, com quatro transitivas. O pacote npm de pdf-lib tem 19.461.112 B descompactados, incluindo outras distribuições. O navegador carrega somente o chunk otimizado sob demanda. A Helvetica foi escolhida para o PDF porque a DM Sans local está em WOFF2 variável e o custom font de pdf-lib requer `@pdf-lib/fontkit`. A fonte Base 14 mantém texto selecionável com acentos, cedilha e R$ validados. A interface e os cartões usam a DM Sans já licenciada sob SIL OFL 1.1. Os avisos de licenças seguem no build estático. [pdf-lib](https://github.com/Hopding/pdf-lib#fonts-and-unicode) · [jsPDF](https://github.com/parallax/jsPDF#use-of-unicode-characters--utf-8) · [Impressão nativa](https://developer.mozilla.org/en-US/docs/Web/API/Window/print) · [Licenças distribuídas](../../public/licenses/pdf-export.txt) · [OFL da DM Sans](../../public/fonts/dmsans-OFL.txt)

[Modelos puros](../../src/domain/export/game-document.ts) validam os registros, fixam a data e copiam dezenas, origem e estimativas do domínio existente. [O renderizador PDF](../../src/features/export/render-pdf.ts) recebe o instantâneo e entrega um Blob. [O renderizador de cartão](../../src/features/export/render-card.ts) recebe um modelo só com dezenas e campos públicos. [A camada de arquivos](../../src/features/export/files.ts) organiza download e URLs temporários. Os controles permanecem dentro das ilhas de Meus jogos e do quiz. A persistência e o catálogo foram preservados.

## PDF

O resumo de exportação apresenta formato, quantidade e estimativa da seleção. O usuário inicia o download pela linha individual, pelos jogos marcados ou pela lista inteira. O modelo copia os dados antes do carregamento da biblioteca. Atualizações posteriores do armazenamento não alteram o arquivo. A lista vazia mostra como liberar a exportação. Registro inválido, regra incompatível, armazenamento indisponível e falha de geração recebem feedback e conservam os dados.

O documento usa A4 vertical, fundo branco, trevo original, acento verde e margem nominal de 42 pt. Cada página repete cabeçalho, data de geração em horário de Brasília, contagem, total estimado, código da configuração da modalidade, preço de referência e avisos. O nome usa a data real da geração nesse fuso. Cabem até 11 registros por página, com duas linhas de dezenas por registro quando necessárias. As linhas da tabela são indivisíveis. O arquivo inclui texto selecionável, rótulos de origem, estimativa por item e rodapé “Este documento não constitui comprovante oficial de aposta”. O domínio aceita a regra atual `mega-sena-v1`. Registros incompatíveis são recusados sem conversão ou recálculo com outra regra.

Os arquivos de evidência cobrem um registro manual, um registro do quiz, uma seleção de dois registros, um jogo com 20 dezenas e lotes de dez e cinquenta. O lote de 50 gerou cinco páginas com total estimado de **R$ 232.854,00**. O jogo máximo mostrou as 20 dezenas e a estimativa de **R$ 232.560,00**. As estimativas seguem a referência de preços já adotada na aplicação. [PDFs reais](../evidence/stage-06/README.md#pdfs-a4)

## Cartões, compartilhamento e privacidade

O cartão carrega a aparência global inicial, permite escolher variante local e tamanho e usa composição centralizada. O quadrado tem seis dezenas na mesma linha e o vertical tem duas linhas de três. O formato pode mudar sem alterar as dezenas, o tema da página ou o estado da lista. A prévia mostra as dezenas em texto além da imagem. O Canvas usa DM Sans com fonte de sistema como alternativa. A geração começa quando a pessoa abre ou altera o cartão. O PNG é mantido para as ações do painel e a URL da prévia é revogada ao trocar de opção ou fechar.

A opção nativa usa `navigator.share` em contexto seguro e consulta `navigator.canShare` para oferecer o PNG ou texto. O arquivo fica pronto antes do clique. O cancelamento tem status informativo. Falhas mantêm download e cópia disponíveis. Se o Clipboard API falhar, um campo de texto somente leitura recebe foco e apresenta o resumo selecionado. A escolha do destinatário pertence à pessoa, pelo seletor do sistema. O app não envia arquivos a um servidor nem confirma postagem em rede social. [Canvas](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob) · [Web Share](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share) · [Clipboard](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText)

A exportação inclui apenas campos permitidos. Respostas, digest, sementes, IDs, limite pessoal e conteúdo bruto da lista ficam fora dos arquivos. O cartão também exclui valores. O PDF contém o título, o criador EiSena e o idioma pt-BR como metadados informativos. Os PNGs inspecionados não tinham chunks de texto ou EXIF.

## Validação dos arquivos e da interface

Usei `pdfinfo`, `pdftotext -layout` e `pdftotext -bbox-layout` do Poppler para examinar os PDFs baixados. Verifiquei todos os registros e totais dos lotes, a ordem e os glifos, avisos, margens de conteúdo e ausência de marcadores sintéticos de dados privados. As páginas são 595,28 × 841,89 pt. A rasterização para inspeção visual foi feita com os binários do sistema `pdftocairo` e `pdftoppm`. O atalho `pdftoppm` padrão do ambiente apresentou espaçamento anormal. Os binários do sistema exibiram a tipografia corretamente e o texto extraído foi conferido independentemente. O documento não é etiquetado para PDF/UA.

Validei os quatro PNGs com Pillow, incluindo assinatura, dimensões, fundos e metadados. As dezenas **06, 14, 34, 52, 55 e 57** são iguais nas quatro versões de evidência. Conferi visualmente as cores, o trevo, os avisos e os espaços nas bordas. As 18 capturas incluem uso em mobile e ultrawide, estado vazio, seleção, falha e páginas do PDF renderizadas. [Arquivos e inspeção visual](../evidence/stage-06/README.md)

Os testes exercitaram as dez larguras entre 320 e 3440 px em ambos os temas, texto a 200% em 320 px, alvos de pelo menos 44 px, foco por teclado, movimento reduzido e amostras axe sem violações em PDF e cartão. As simulações de Web Share cobriram aceite de arquivo, fallback para texto, cancelamento e falha. A cópia real foi verificada no Chromium com permissões concedidas e o fallback manual foi verificado sem API. A auditoria integral, o download em Safari iOS e a folha nativa em dispositivos físicos seguem pendentes.

## Desempenho local

Medi os arquivos do build estático e o JavaScript solicitado no primeiro carregamento de cada rota, em Chromium 156 no Linux Cloud. Para gzip, somei os tamanhos dos arquivos compactados individualmente. Os chunks das rotas referem-se ao estado inicial, antes de clicar nos controles de exportação.

| Medida | Base `f2e3879` | Etapa 06 |
| --- | ---: | ---: |
| Páginas estáticas | 12 | 12 |
| Arquivos em `dist/` | 32 | 38 |
| Tamanho de `dist/` | 498.471 B | 901.474 B |
| JavaScript inicial da home, bruto / gzip | 229.211 / 73.075 B | 229.719 / 73.347 B |
| JavaScript inicial de Meus jogos, bruto / gzip | 235.987 / 75.981 B | 242.647 / 78.944 B |
| JavaScript inicial do quiz, bruto / gzip | 276.825 / 90.295 B | 283.675 / 92.668 B |

O chunk PDF soma **420.808 B brutos e 175.772 B gzip**, carregados no primeiro download. A primeira prévia Canvas acrescenta **3.091 B brutos e 1.758 B gzip**. Na home, o aumento de 508 B brutos vem principalmente do runtime de importação dinâmica. A biblioteca e o gerador PNG não entram no JavaScript inicial da home. Foram observadas zero requisições externas. A home manteve duas ilhas, Meus jogos e quiz mantiveram três cada.

Em seis repetições por operação, medi do clique ao Blob entregue para gerar a URL, incluindo carregamento do módulo no primeiro uso. O PDF com 50 registros demorou **113,3 ms** na primeira execução e **53,2 ms** de mediana nas cinco seguintes. O PNG quadrado demorou **44,3 ms** na primeira e **36,7 ms** de mediana nas seguintes. Os PDFs de evidência têm entre **5.637 e 15.087 B**. Os quatro PNGs têm entre **145.060 e 186.573 B**. São medições de laboratório local.

## Testes e execução no Windows

| Checagem | Resultado |
| --- | --- |
| `npm ci` | 408 pacotes instalados com npm 11.19.1 e cache em `/tmp`. |
| `npm run check` | 72 arquivos, zero erros, avisos e sugestões. |
| `npm run lint` e `npm run format:check` | Aprovados. |
| `npm run test` | 132 aprovados, cinco novos. |
| `npm run quiz:review:check` | Catálogo sincronizado. |
| `npm run build` | 12 páginas estáticas. |
| `npm run test:e2e` | 35 aprovados, 11 novos e os 24 anteriores preservados. |
| `npm audit` | Zero vulnerabilidades reportadas. |
| `git diff --check` | Aprovado. |

O Playwright encontrou um problema ao reaplicar o mesmo valor de um seletor. A prévia era limpa sem mudança de estado. Os controles agora preservam a prévia ao receber o mesmo valor. Também foram verificados lista vazia, recuperação de falha de Canvas, falha da fonte e tentativas repetidas. O Cloud usou Chromium em `/usr/bin/chromium` e `ASTRO_TELEMETRY_DISABLED=1`.

No PowerShell, com Node 24.22.3 e npm 11, faça checkout de `feat/export-and-sharing`, rode `npm ci` e `npm run dev`. Em `http://localhost:4321/meus-jogos/`, use os controles de PDF. Em `http://localhost:4321/quiz/`, conclua o quiz e crie o cartão. Para validar em Chromium, execute `npx playwright install chromium` e `npm run test:e2e`. [README](../../README.md#executar-no-windows)

## Git e classificação

Todos os PRs anteriores já estavam integrados. A revisão está no PR #6 aberto em rascunho para `main`. A branch remota é `feat/export-and-sharing`. [PR #6](https://github.com/ValterVS/EiSena/pull/6) · [Ponta remota](https://github.com/ValterVS/EiSena/commits/feat/export-and-sharing/)

| Commit | Entrega |
| --- | --- |
| `b4b0d9c` · `feat: generate local PDFs and cards` | Modelos, renderizadores, dependência e licenças. |
| `e608c8d` · `feat: add export and sharing controls` | Interface, downloads, compartilhamento e testes de navegador. |
| `docs: document exports and evidence` | Relatório, documentação e exemplos reais. |

**Classificação proposta · `APPROVED_WITH_RESERVATIONS`.** Custo adicional de **R$ 0**. A etapa aguarda avaliação do proprietário. Permanecem pendentes as verificações em Windows, Safari mobile e dispositivos físicos, a auditoria integral de acessibilidade, a revisão editorial definitiva e a verificação direta da Caixa. As ressalvas de concorrência sem Web Locks e de leitura de listas com origem quiz por builds antigas são herdadas. A próxima etapa poderá usar as regras e o domínio existentes após autorização expressa. A Etapa 06 não foi publicada em produção.
