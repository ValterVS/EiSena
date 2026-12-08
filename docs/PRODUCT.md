# Produto

## Proposta e limites confirmados

O EiSena é uma plataforma web gratuita em português brasileiro para adultos, com ferramentas recreativas, organização de combinações e simulação de despesas. A Mega da Virada 2026 orienta o lançamento. Marca, rotas e regras versionadas devem comportar outras edições e temporadas. A experiência deve funcionar no navegador, com smartphones como ponto de partida e suporte a tablet e desktop.

Geração, organização, exportação e compartilhamento são gratuitos, sem conta obrigatória, assinatura ou instalação. A plataforma é independente da Caixa e tem finalidade recreativa e organizacional. Apostas, recebimento de valores e intermediação financeira ficam fora do escopo. Explique que combinações personalizadas são simbólicas e que aleatoriedade e probabilidades seguem as regras da modalidade. Preserve a autonomia do usuário, inclusive ao limitar gastos, compartilhar e limpar dados. O modelo comercial pretendido é publicidade futura, sujeito a autorização e políticas aplicáveis.

## Ferramentas

| Módulo | Requisitos |
| --- | --- |
| Montagem manual | Exibir as dezenas disponíveis, permitir selecionar e limpar, validar faixa e quantidades oficiais vigentes e impedir repetição dentro do jogo. Mostrar custo estimado. Adicionar, editar e excluir jogos, exibir combinações em ordem legível e sinalizar jogos idênticos pela combinação ordenada. A sinalização distingue duplicidade entre jogos da dezena inválida dentro de um jogo. |
| Calculadora | Exibir custo por jogo e total em reais, simular quantidades de dezenas e explicar a composição sem incentivar gastos. Limite pessoal opcional com aviso neutro. Valores em centavos inteiros e preços rastreáveis à regra verificada. |
| Gerenciamento | Identificar, ordenar, editar e excluir jogos. Restaurar após recarga, oferecer limpeza voluntária e informar quando o armazenamento estiver indisponível. Prever migração de versões. |
| PDF | Exportação gratuita com marca, data de geração, identificação, dezenas e quantidade por jogo, custo individual e total estimados. Garantir impressão legível, paginação e o aviso “Este documento não constitui comprovante oficial de aposta”. |
| Gerador aleatório | Gerar combinações válidas, com seleção uniforme sem reposição, em fluxo independente do quiz. Exibir o caráter aleatório e recreativo. |
| Organizador de bolões | Ajudar adultos a dividir despesas estimadas. Explicitar arredondamento e sobra em centavos. Pagamentos, carteira, custódia, vendas de cotas e intermediação ficam fora do módulo. |
| Conferência | Comparar jogos a resultados oficiais, identificando concurso, fonte e última atualização. Representar resultado indisponível, desatualizado ou inconsistente. Indicar coincidências de dezenas e só afirmar premiação quando houver dados suficientes e regra aplicável validada. |

A [arquitetura](ARCHITECTURE.md) define persistência, geração local e regras oficiais. As fases de entrega estão no [roadmap](ROADMAP.md).

### Ferramentas disponíveis

A montagem manual aceita de 6 a 20 dezenas distintas entre 01 e 60. Mostra o preço estimado, o total já registrado e o total após salvar. A lista Meus jogos permite editar, cancelar a edição, excluir uma combinação ou limpar todas com confirmação. Seleções com as mesmas dezenas são equivalentes independentemente da ordem. Seleções parcialmente coincidentes podem coexistir.

A calculadora simula o custo por quantidade de dezenas e mostra a composição do valor, os preços dos itens guardados e o total da lista. O limite pessoal pode ser definido ou removido na calculadora e em Meus jogos. Acima do limite, um aviso informativo é exibido. Todos os valores são estimativas e a aplicação continua independente da Caixa.

## Quiz personalizado

### Contrato editorial

A primeira versão terá **exatamente 120 perguntas**, cada uma com ID estável, categoria principal, enunciado curto, cinco ou seis alternativas predefinidas e a opção adicional **Outra resposta**, sempre ao final. Cada alternativa terá ID estável e texto distinto após a normalização. Um campo de texto fica disponível em toda pergunta quando essa opção é selecionada. Orientação proposta para edição e revisão: equilibrar preferências, natureza, cotidiano, lazer, cultura, memórias e Ano-Novo sem impor cotas fixas de conteúdo.

As perguntas devem ser curtas, naturais, diversas e adequadas ao público brasileiro. Evite redundâncias, pressupostos socioeconômicos, perguntas invasivas e pedidos de CPF, contatos, dados bancários ou dados sensíveis. Faça revisão humana de linguagem e equivalências, além da validação automática do catálogo. A criação das perguntas pertence à Etapa 04.

### Sessão e resultado

Uma introdução breve explica que o resultado é simbólico. A sessão apresenta seis perguntas diferentes, uma por tela, com progresso anunciado em texto. A seleção aleatória sem reposição busca seis categorias distintas. Voltar e avançar preserva respostas em memória durante a sessão, permite corrigir a escolha e conserva o conjunto selecionado. Iniciar outra sessão permite obter perguntas diferentes. A ordem de alternativas pode permanecer editorial para dar previsibilidade.

A opção de texto livre tem rótulo, limite, mensagem de erro e o mesmo tratamento de equivalência de uma alternativa predefinida. O teclado e o leitor de tela precisam acompanhar mudanças de pergunta, erros e resultado. A revelação é imediata, com movimento opcional reduzível. A mensagem de Ano-Novo tem sentido recreativo e simbólico. O [contrato do algoritmo](ARCHITECTURE.md#quiz-determinístico) define equivalência e repetibilidade. O número finito de combinações admite resultados iguais para respostas distintas.

## Compartilhamento voluntário

Planejar cartões quadrados e para Stories com marca, combinação simbólica, mensagem e endereço público quando definido. Oferecer compartilhamento nativo quando disponível, WhatsApp acionado pelo usuário, download da imagem e cópia de um link público. Mostrar a prévia antes de compartilhar. Manter respostas pessoais fora do cartão, URL e metadados por padrão. Ver e usar o resultado independe do compartilhamento. Convites automáticos, spam e publicação sem consentimento ficam fora do escopo.

## Conteúdo público e decisões abertas

A navegação deve oferecer ferramentas, Sobre o EiSena, Política de Privacidade, Termos de Uso, Contato e Transparência e Jogo Responsável. Textos institucionais e jurídicos terão revisão antes da publicação. Domínio, hospedagem, comerciais, direção visual definitiva e calendário de lançamento estão sujeitos às aprovações descritas em [Decisões](DECISIONS.md).
