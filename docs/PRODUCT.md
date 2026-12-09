# Produto

## Proposta e limites confirmados

O EiSena é uma plataforma web gratuita em português brasileiro para adultos, com ferramentas recreativas, organização de combinações e simulação de despesas. A Mega da Virada 2026 orienta o lançamento. Marca, rotas e regras versionadas devem comportar outras edições e temporadas. A experiência deve funcionar no navegador, com smartphones como ponto de partida e suporte a tablet e desktop.

Geração, organização, exportação e compartilhamento são gratuitos, sem conta obrigatória, assinatura ou instalação. A plataforma é independente da Caixa e tem finalidade recreativa e organizacional. Apostas, recebimento de valores e intermediação financeira ficam fora do escopo. Explique que combinações personalizadas são simbólicas e que aleatoriedade e probabilidades seguem as regras da modalidade. Preserve a autonomia do usuário, inclusive ao limitar gastos, compartilhar e limpar dados. O modelo comercial pretendido é publicidade futura, sujeito a autorização e políticas aplicáveis.

## Ferramentas

| Módulo | Requisitos |
| --- | --- |
| Quiz personalizado | Responder a seis perguntas e receber uma combinação simbólica. Organizar o resultado localmente por escolha. |
| Montagem manual | Exibir as dezenas disponíveis, permitir selecionar e limpar, validar faixa e quantidades oficiais vigentes e impedir repetição dentro do jogo. Mostrar custo estimado. Adicionar, editar e excluir jogos, exibir combinações em ordem legível e sinalizar jogos idênticos pela combinação ordenada. A sinalização distingue duplicidade entre jogos da dezena inválida dentro de um jogo. |
| Calculadora | Exibir custo por jogo e total em reais, simular quantidades de dezenas e explicar a composição sem incentivar gastos. Limite pessoal opcional com aviso neutro. Valores em centavos inteiros e preços rastreáveis à regra verificada. |
| Gerenciamento | Identificar, ordenar, editar e excluir jogos. Restaurar após recarga, oferecer limpeza voluntária e informar quando o armazenamento estiver indisponível. Prever migração de versões. |
| PDF | Baixar em A4 um registro, uma seleção ou a lista de Meus jogos. Incluir data de geração, dezenas, origem, estimativas com a referência da regra e aviso de registro pessoal. |
| Gerador aleatório | Gerar combinações válidas, com seleção uniforme sem reposição, em fluxo independente do quiz. Exibir o caráter aleatório e recreativo. |
| Organizador em grupo | Reunir cópias locais de combinações e dividir o total estimado entre participantes, incluindo a distribuição dos centavos residuais. |
| Conferência | Comparar registros com seis dezenas informadas pela pessoa. Identificar a origem manual e mostrar quantidade e dezenas coincidentes. |

A [arquitetura](ARCHITECTURE.md) define persistência, geração local e regras oficiais. As fases de entrega estão no [roadmap](ROADMAP.md).

### Ferramentas disponíveis

A montagem manual aceita de 6 a 20 dezenas distintas entre 01 e 60. Mostra o preço estimado, o total já registrado e o total após salvar. A lista Meus jogos permite editar, cancelar a edição, excluir uma combinação ou limpar todas com confirmação. Seleções com as mesmas dezenas são equivalentes independentemente da ordem. Seleções parcialmente coincidentes podem coexistir.

A calculadora simula o custo por quantidade de dezenas e mostra a composição do valor, os preços dos itens guardados e o total da lista. O limite pessoal pode ser definido ou removido na calculadora e em Meus jogos. Acima do limite, um aviso informativo é exibido. Todos os valores são estimativas e a aplicação continua independente da Caixa.

### Ferramentas complementares

A combinação aleatória sai de um sorteio local de seis dezenas distintas, com inclusão voluntária em Meus jogos. O organizador mantém uma organização pessoal no navegador, com total e divisão de estimativas. A conferência aceita entrada manual e compara dezenas sem interpretar premiações. [Fluxos disponíveis](UX-FLOWS.md#ferramentas-complementares)

## Quiz personalizado

### Contrato editorial

O catálogo `1.0.0` reúne **120 perguntas em 12 categorias de 10**. Cada pergunta tem ID estável, enunciado curto, cinco ou seis alternativas predefinidas e suporte à opção adicional **Outra resposta**, que aparece ao final no quiz. Cada alternativa tem ID estável e texto distinto dentro da pergunta. As categorias organizam a diversidade temática. [Catálogo completo](content/quiz-catalog.md)

As perguntas são voltadas ao público adulto brasileiro. Em cada revisão, verificar linguagem, equivalências de sentido, coerência das opções e legibilidade em telas pequenas. Evitar perguntas invasivas, pressupostos socioeconômicos e temas sensíveis. A opção livre orienta a evitar informações pessoais ou sensíveis. Preferências, categorias e respostas têm finalidade recreativa. As probabilidades do sorteio independem das escolhas no quiz.

### Sessão e resultado

A home leva à primeira pergunta. A sessão apresenta seis perguntas diferentes, uma por tela, selecionadas sem reposição entre as 120. É possível voltar, editar uma resposta e avançar com o mesmo conjunto de perguntas. A opção livre aceita até 80 pontos de código e orienta a evitar dados pessoais ou sensíveis.

A tela final mostra seis dezenas ordenadas e explica o caráter simbólico da combinação. **Adicionar à lista** é uma escolha do usuário e respeita duplicidade e limite informativo de despesas. As respostas ficam em memória enquanto são usadas. [Contrato do algoritmo](QUIZ-ALGORITHM.md)

## Compartilhamento voluntário

No resultado do quiz, **Criar cartão** abre uma prévia local das mesmas seis dezenas. Escolha entre PNG quadrado ou vertical e aparência clara ou verde. A ferramenta oferece arquivo para download, resumo copiável e compartilhamento nativo quando disponível. As respostas do quiz e os dados financeiros ficam fora do cartão. A combinação é simbólica. [Fluxo de exportação](UX-FLOWS.md#exportação-e-compartilhamento)

## Conteúdo público e decisões abertas

O rodapé oferece Sobre, Privacidade, Termos e Transparência e jogo responsável. Sobre e Jogo responsável descrevem o produto e suas limitações. Privacidade e Termos são minutas que dependem de aprovação institucional e jurídica. O contato público e a identificação do responsável dependem de decisão do proprietário. Preços vigentes e resultados devem ser consultados na Caixa. A conferência do EiSena compara somente entradas manuais.

A preparação comercial é documental. Lançamento e monetização têm aprovações distintas. [Avaliação comercial](COMMERCIAL-READINESS.md) · [Checklist](LAUNCH-CHECKLIST.md)
