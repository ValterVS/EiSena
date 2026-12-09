# Galeria da revisão visual do EiSena

A galeria reúne 16 pares de capturas e cinco imagens de exportações. Cada par usa a mesma janela em CSS px, o mesmo tema e os mesmos registros sintéticos. Os arquivos guardam a página inteira. A base vem da `main` em `785ce59`. O resultado vem da branch `refactor/visual-polish`.

| Tela e estado | Janela · tema | Refinamento | Capturas |
| --- | --- | --- | --- |
| Home mobile | 320 × 568 · claro | A estimativa de montagem cabe em menos linhas. | [Antes](antes/home-mobile.png) · [Depois](depois/home-mobile.png) |
| Home ultrawide | 3440 × 1440 · verde | A descrição usa toda a largura interna do card. | [Antes](antes/home-ultrawide.png) · [Depois](depois/home-ultrawide.png) |
| Montagem com 20 dezenas | 360 × 640 · verde | Contador agrupado com o título da grade e limites preservados. | [Antes](antes/montagem-maxima.png) · [Depois](depois/montagem-maxima.png) |
| Meus jogos preenchida | 390 × 844 · claro | Origem explícita, custos alinhados e exclusão distinguível. | [Antes](antes/jogos-lista.png) · [Depois](depois/jogos-lista.png) |
| Meus jogos vazia | 320 × 568 · verde | Montagem oferecida antes da instrução de exportação. | [Antes](antes/jogos-vazio.png) · [Depois](depois/jogos-vazio.png) |
| Quiz com resposta livre | 390 × 844 · verde | Hierarquia do enunciado e da orientação secundária. | [Antes](antes/quiz-resposta.png) · [Depois](depois/quiz-resposta.png) |
| Resultado do quiz | 430 × 932 · claro | Total em destaque e ações do resultado juntas. | [Antes](antes/quiz-resultado.png) · [Depois](depois/quiz-resultado.png) |
| Prévia de cartão verde vertical | 430 × 932 · claro | Controles de cartão ligados visualmente ao resultado do quiz. | [Antes](antes/quiz-cartao.png) · [Depois](depois/quiz-cartao.png) |
| Calculadora com 20 dezenas e limite inválido | 414 × 896 · claro | Valores tabulares e erro junto ao campo. | [Antes](antes/calculadora.png) · [Depois](depois/calculadora.png) |
| Gerador com resultado | 360 × 640 · verde | Ações mais discretas depois de gerar e link textual de navegação. | [Antes](antes/gerador.png) · [Depois](depois/gerador.png) |
| Organizador salvo | 1024 × 768 · verde | Cada caixa de seleção mais próxima das próprias dezenas. | [Antes](antes/organizador.png) · [Depois](depois/organizador.png) |
| Conferência manual | 430 × 932 · verde | Seis campos em duas linhas de três. | [Antes](antes/conferencia.png) · [Depois](depois/conferencia.png) |
| Sobre | 1440 × 900 · claro | Título, texto e retorno no mesmo eixo de leitura. | [Antes](antes/sobre.png) · [Depois](depois/sobre.png) |
| Privacidade | 768 × 1024 · verde | Parágrafo e retorno alinhados dentro da coluna de leitura. | [Antes](antes/privacidade.png) · [Depois](depois/privacidade.png) |
| Termos | 320 × 568 · verde | Texto direto e aviso de revisão preliminar separado. | [Antes](antes/termos.png) · [Depois](depois/termos.png) |
| Jogo responsável | 1280 × 720 · claro | Título longo e aviso alinhados à esquerda dentro da coluna central. | [Antes](antes/jogo-responsavel.png) · [Depois](depois/jogo-responsavel.png) |

## Arquivos gerados no navegador

O PDF e os quatro cartões foram comparados byte a byte antes e depois, com quatro registros de exemplo e a mesma sessão de quiz. Por isso a galeria inclui uma cópia de cada artefato.

- PDF A4 com 4 combinações, incluindo uma de 20 dezenas. [Arquivo original](exportados/arquivo-4-registros.pdf) · [Página renderizada](exportados/pdf-a4.png)
- Cartões quadrados de 1080 × 1080. [Claro](exportados/arquivo-cartao-claro-quadrado.png) · [Verde](exportados/arquivo-cartao-verde-quadrado.png)
- Cartões verticais de 1080 × 1920. [Claro](exportados/arquivo-cartao-claro-vertical.png) · [Verde](exportados/arquivo-cartao-verde-vertical.png)

## Abrir no Windows

Use este índice no GitHub ou na prévia Markdown do editor. Em um clone local, abra as pastas de imagens no Explorador. A galeria fica em `docs/evidence/stage-09`, fora do build Astro.

```powershell
Invoke-Item .\docs\evidence\stage-09
Invoke-Item .\docs\evidence\stage-09\exportados\arquivo-4-registros.pdf
```

[Medidas e hashes](medicoes.json) · [Varreduras axe](axe.json) · [Relatório](../../reports/stage-09-visual-polish.md)
