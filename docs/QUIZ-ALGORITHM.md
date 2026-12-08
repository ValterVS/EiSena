# Especificação do quiz determinístico

Algoritmo **`eisena-quiz-v1`**, domínio **`eisena.quiz`**, catálogo semântico **`1.0.0`** e faixa fixa de **01 a 60**. Uma implementação independente pode reproduzir as dezenas com o procedimento abaixo. [Código de referência do produto](../src/domain/quiz/derive.ts) · [Vetores sintéticos](../tests/fixtures/quiz-vectors.json)

## Sessão e seleção

Antes de sortear, validar a estrutura do catálogo e aceitar a linha editorial `1.0.x`. A sessão guarda ID efêmero, versão exata do catálogo carregado, versão do algoritmo, seis perguntas em ordem de apresentação, posição atual e no máximo uma resposta por ID. O estado de tela distingue carregamento, pergunta, resultado, indisponibilidade e sessão encerrada. Uma falha corrigível mantém a tela correspondente. As respostas ficam em memória, inclusive ao voltar entre perguntas, e são descartadas ao concluir, sair da página ou reiniciar. Recarregar inicia outra sessão. O histórico de navegação para uma página preservada no cache volta com a sessão encerrada.

A seleção usa as 120 perguntas como população sem pesos ou cotas por categoria. Copiar a lista em ordem editorial. Para a posição `i` de 0 a 5, sortear `m = tamanho − i`, obter um inteiro sem sinal de 32 bits `w` por `crypto.getRandomValues`, calcular `L = 2³² − (2³² mod m)` e rejeitar `w ≥ L`. Com um valor aceito, trocar os elementos em `i` e `i + (w mod m)`. Ler as seis primeiras posições. O limite total é de 128 leituras. A exclusão da parte já escolhida elimina repetições, mesmo quando a fonte devolve palavras iguais. O sorteio não integra a derivação.

## Canonicalização das respostas

1. Conferir a versão exata do catálogo da sessão, a versão do algoritmo, seis perguntas cadastradas com IDs distintos e exatamente uma resposta para cada pergunta.
2. Para uma alternativa, validar o ID da opção na pergunta e formar `[idPergunta, "option", idOpcao]`. O rótulo e a posição visual ficam fora do cálculo.
3. Para texto livre, validar a cadeia original como Unicode bem formado e com até 80 pontos de código. Recusar surrogates isolados, caracteres da categoria Unicode `Cc` (incluindo tabulação e quebra de linha), separadores `Zl` e `Zp` e controles bidirecionais `Bidi_Control`.
4. Aplicar **NFKC**. Substituir cada sequência da propriedade Unicode `White_Space` por um U+0020. Remover espaços das extremidades e converter para minúsculas com a regra Unicode padrão, independente de locale, equivalente a JavaScript `toLowerCase()`.
5. Validar novamente o resultado, aplicando as restrições de uma linha, de Unicode bem formado, de preenchimento e do limite de 80 pontos de código. Expansões como `ﬃ` para `ffi` e as produzidas pela conversão de caixa contam no limite final. Emojis, junções de emoji, acentos e pontuação permanecem, observadas as equivalências de compatibilidade da NFKC. Formar `[idPergunta, "custom", textoNormalizado]`.

Uma alternativa escolhida e uma resposta livre escrita com o mesmo rótulo mantêm representações distintas. A normalização reconhece equivalências Unicode, de espaços e de caixa. Frases diferentes conservam suas próprias representações.

## Serialização e SHA-256

Ordenar as triplas pelo ID da pergunta em ordem ordinal ASCII crescente. Serializar em JSON compacto, sem espaços de formatação, na forma `["eisena.quiz","eisena-quiz-v1","1.0.0",triplas]`. Usar as regras de escape de `JSON.stringify`, mantendo os caracteres Unicode em forma literal sempre que o JSON permite. Codificar em UTF-8 com `TextEncoder`, sem BOM ou quebra de linha final. O marcador `1.0.0` representa o catálogo semântico da linha `1.0.x`. A faixa faz parte do contrato do algoritmo e só muda com nova versão. ID da sessão, horário, tema, dispositivo, ordem de apresentação e atributos de navegação ficam fora do JSON.

Aplicar SHA-256 aos bytes canônicos com `crypto.subtle.digest("SHA-256", bytes)`. A saída de 32 bytes é a semente. Falha da API ou contexto inseguro produz feedback recuperável. Usar HTTPS ou localhost com suporte a Web Crypto.

## Blocos e dezenas

1. Para cada contador inteiro de 0 a 31, formar o bloco de entrada `ASCII("eisena.quiz.v1/block") || 0x00 || semente[32] || contador[8]`. O contador é um inteiro sem sinal de 64 bits em big-endian.
2. Aplicar SHA-256 ao bloco de entrada. Interpretar os 32 bytes resultantes como oito inteiros sem sinal de 32 bits em big-endian, na ordem produzida.
3. Inicializar a lista disponível com os inteiros de 1 a 60. Para cada palavra `w`, usar o comprimento atual `m` e o mesmo limiar `L = 2³² − (2³² mod m)`. Descartar palavras `w ≥ L`. Para uma palavra aceita, colher o elemento no índice `w mod m`, colocar o último elemento disponível nessa posição e remover a última posição.
4. Continuar pelos blocos em ordem até reunir seis dezenas. A remoção impede duplicidades por construção. Ordenar numericamente e usar dois dígitos na interface. Se os 32 blocos forem consumidos sem seis valores, ou um digest retornar comprimento diferente de 32 bytes, o cálculo falha.

A rejeição remove o viés de módulo no mapeamento de palavras uniformes. A distribuição das respostas humanas pode ser desigual e resultados iguais para entradas distintas são possíveis. A combinação é recreativa e não altera probabilidades de premiação.

## Referências reproduzíveis

Exemplo completo de JSON canônico misto:

```json
["eisena.quiz","eisena-quiz-v1","1.0.0",[["everyday-001","custom","café"],["feelings-001","option","a02"],["imagination-001","custom","👩‍🎨"],["new-year-001","custom","feliz ano-novo!"],["personality-001","option","a01"],["travel-and-places-001","option","a03"]]]
```

| Vetor | SHA-256 da semente (hexadecimal) | Dezenas |
| --- | --- | --- |
| Predefinidas | `cc8605dd1b47a457335828ce275164ad5de0fe568f0a3434fd7004dbbad1db4f` | 02, 03, 20, 45, 47, 49 |
| Livres | `ec4e26365fd72864c773d66dd06889a4745de0265ac16ef46f3645b99f4c996d` | 04, 26, 29, 31, 47, 60 |
| Mistas | `2f98eda507b21352d1601bbcdf8bd337cc03f9f2cbc975c5e0ba2097360a7a86` | 04, 25, 26, 31, 32, 36 |

Os vetores foram calculados com Python `unicodedata` e `hashlib`. O Vitest compara o JSON byte a byte e confere a semente com Node.js `crypto.createHash` e Web Crypto. O Chromium reproduz o vetor misto pela interface. Um digest simulado preenche o primeiro bloco com palavras `0xffffffff` para testar rejeição e força o próximo bloco a usar palavras iguais para testar retirada sem duplicidade. [Vetores completos](../tests/fixtures/quiz-vectors.json) · [Testes unitários](../tests/unit/quiz-algorithm.test.ts)

## Versionamento e privacidade

Uma revisão editorial `1.0.x` preserva IDs e significado e usa o mesmo marcador de catálogo na serialização. Validar cada sessão contra a revisão exata carregada. Uma eventual edição com nova identidade semântica precisa de outro marcador e suporte explícito. Mudanças de normalização, bytes, faixa ou derivação exigem outro ID do algoritmo e novos vetores. Fixar vetores e conferir diferenças do comportamento Unicode ao mudar o conjunto de navegadores suportados.

As respostas e a semente ficam em memória pelo tempo necessário. O resultado mantém só as dezenas. A lista local registra origem `quiz` e versão do algoritmo junto aos metadados já utilizados por jogos manuais, mediante ação explícita. Não há persistência do ID de sessão, do catálogo exato da sessão, de respostas ou de digest. O hash só serve à derivação simbólica. [Integração e armazenamento](ARCHITECTURE.md#quiz-determinístico)
