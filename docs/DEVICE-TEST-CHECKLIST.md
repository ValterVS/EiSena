# Homologação em dispositivos físicos

Use a candidata da Etapa 12.1, dados sintéticos e um perfil separado. Anote data, SHA, aparelho, sistema, navegador e versão, origem usada e se a conexão é HTTPS. Marque cada caso como `PASS`, `FAIL` ou `BLOCKED` após executá-lo. Registre passos e evidência de falha. P0 é essencial e impede aprovação da capacidade afetada se falhar. P1 é complementar e pode ser avaliado separadamente.

## Preparação

No Windows, instale Node 24.22.3 ou versão compatível da série 24 e npm 11. No PowerShell, abra o checkout da candidata.

```powershell
$env:ASTRO_TELEMETRY_DISABLED = '1'
npm ci
npm run build
npm run preview -- --host 127.0.0.1 --port 4321
```

Abra `http://localhost:4321/` no Windows. Para Android e iPhone, use uma origem HTTPS privada, autenticada e autorizada, ou uma rede local de confiança para os fluxos que aceitam HTTP. Em HTTP pelo IP do computador, Web Crypto, Clipboard e Web Share podem estar indisponíveis. Registre o fallback como tal. Teste o compartilhamento real somente em contexto seguro e com destino controlado.

## Essenciais

| Caso | Procedimento | Resultado esperado e critério de aprovação | Gravidade | Resultado observado |
| --- | --- | --- | --- | --- |
| WIN-01 · Windows Chrome ou Edge | Troque de tema na home, monte as dezenas 01–06, salve e recarregue Meus jogos. Abra a calculadora e escolha 10 dezenas. | Tema e combinação persistem. O simulador mostra 210 combinações simples e R$ 1.260,00 quando a referência simples confirmada for R$ 6,00. | P0 | |
| WIN-02 · Teclado | Use Tab, Shift+Tab, Espaço e Enter na montagem. Abra o diálogo de exclusão e cancele com Escape. Repita com zoom a 200%. | Atalho para conteúdo, foco visível e ordem coerente. Cancelar preserva o registro, devolve o foco e mantém as ações acessíveis. | P0 | |
| AND-01 · Android Chrome | Salve uma combinação, recarregue, conclua o quiz com uma resposta livre sintética e crie um cartão. Abra o PDF e o PNG baixados. Em HTTPS, acione Compartilhar e cancele. | Os registros persistem. Os dois arquivos abrem e omitem respostas. A folha nativa ou um fallback explícito aparece. Cancelar preserva a tela. | P0 | |
| IOS-01 · iPhone Safari | Em HTTPS, altere o tema, salve e recarregue a montagem. Faça o quiz, baixe e reabra PDF e PNG. Experimente o compartilhamento com conteúdo sintético. | A interação por toque, teclado virtual e recarga preservam a seleção e os dados previstos. Arquivos legíveis e ação nativa ou fallback explícito. | P0 | |
| AT-01 · Leitores de tela | Use NVDA no Windows, TalkBack no Android e VoiceOver no iPhone quando disponíveis. Leia título, contador, primeiro grupo de opções do quiz e erro do limite. Abra e cancele a exclusão. | Rótulos, estados selecionados, mensagem, título do diálogo e retorno de foco são anunciados na ordem do fluxo. Registre um resultado por leitor. | P0 | |
| PDF-01 · Impressão | Exporte a lista com uma combinação de 20 dezenas. Abra em um leitor de PDF e imprima uma página A4 em escala normal. | Dezenas, moeda e aviso aparecem integralmente dentro das margens e continuam legíveis. | P0 | |

## Complementares

| Caso | Procedimento | Resultado esperado e critério de aprovação | Gravidade | Resultado observado |
| --- | --- | --- | --- | --- |
| WIN-03 · Firefox no Windows | Repita WIN-01, conclua o quiz, baixe o PDF e o cartão e tente copiar o texto. | Cálculo e exportações equivalentes. O app oferece texto selecionável se o clipboard estiver indisponível. | P1 | |
| MOB-02 · Orientação e ampliação | Em Android e iPhone, aumente o texto e passe para paisagem durante um campo livre ou monetário. | Conteúdo legível e controle seguinte alcançável com teclado virtual aberto ou após fechá-lo. | P1 | |
| PDF-02 · Várias páginas | Exporte uma lista multipágina e revise a última página na prévia de impressão e no leitor. | Numeração, totais e aviso legíveis, sem corte ou perda de página. | P1 | |

## Motores em automação no Windows

Com o servidor manual fechado, instale os motores da versão Playwright do lockfile. Remova o caminho de executável Chromium caso tenha sido configurado.

```powershell
Remove-Item Env:PLAYWRIGHT_CHROMIUM_EXECUTABLE -ErrorAction SilentlyContinue
npx playwright install chromium firefox webkit
npm run test:e2e
npm run test:e2e -- --browser=firefox --workers=1 --grep 'renderiza a página inicial|preserva a aparência|monta, edita|abre pela home|exporta registros|os quatro PNGs|sem Web Share|CSP permite|rota ausente'
npm run test:e2e -- --browser=webkit --workers=1 --grep 'renderiza a página inicial|preserva a aparência|monta, edita|abre pela home|exporta registros|os quatro PNGs|sem Web Share|CSP permite|rota ausente'
```

O WebKit automatizado cobre o motor. Para avaliar Safari, compartilhamento real, leitores de tela e impressão, registre os resultados nos aparelhos. [Matriz de pendências](LAUNCH-CHECKLIST.md)
