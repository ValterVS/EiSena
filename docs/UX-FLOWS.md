# Navegação e fluxos

## Rotas propostas

| Navegação | Rotas |
| --- | --- |
| Principal | `/`, `/montar-jogos/`, `/quiz/`, `/meus-jogos/` |
| Ferramentas complementares, a partir da página inicial | `/calculadora/`, `/gerador/`, `/bolao/`, `/resultados/` |
| Rodapé institucional | `/sobre/`, `/privacidade/`, `/termos/`, `/transparencia/`, `/contato/` |

O endereço padrão abre a proposta revisada. A navegação por fragmento mantém o estado demonstrativo em memória entre telas. Em mobile os acessos principais viram uma pilha compacta, preservando três ações no primeiro quadro. Em desktop, essas mesmas ações ficam em três colunas. O cabeçalho leva à página inicial pela marca e a Meus jogos pelo contador.

## Jornadas do protótipo aprovado

- **Montagem:** escolher a ferramenta na página inicial e tocar nas dezenas. A seleção tem marca visual, contador e resumo. Tentar salvar sem seis dezenas oferece instrução. Adicionar, revisar lista, editar, confirmar exclusão, informar limite e ver o conceito de PDF. Tudo fica em memória durante a sessão.
- **Quiz:** acesso direto à primeira de seis perguntas de exemplo, alternativas nativas e opção de texto livre, retornar preservando respostas, validar avanço e revelar amostra fixa. Abrir prévia, acessar exemplos de cartão e baixar SVG fixo. O fluxo pode ser repetido e as respostas ficam fora dos cartões.
- **Calculadora:** simular quantidade de jogos e limite opcional. Entradas inválidas recebem mensagem e foco. O valor de R$ 8,00 por jogo pertence apenas ao cenário fictício.
- **Complementares:** amostra fixa do gerador, cartão de divisão estimada de bolão e conferência em estado indisponível com origem prevista. A conferência informa a indisponibilidade de resultados oficiais na lista da página inicial e na tela da ferramenta.

## Microcopy

| Momento | Exemplo |
| --- | --- |
| Apresentação | “Ei, faça seu jogo!” e “Escolha como montar suas combinações.” |
| Ações iniciais | “Quiz personalizado”, “Escolher minhas dezenas”, “Combinação aleatória”. |
| Quiz | “Responda a seis perguntas e descubra uma combinação inspirada nas suas escolhas.” |
| Resposta livre | “Outra resposta”. “Escreva sua resposta...”. “Até 80 caracteres. Evite informações pessoais ou sensíveis.” |
| Navegação | “Voltar”, “Continuar”, “Ver resultado”. |
| Resultado | “Sua combinação personalizada”. “Suas escolhas não alteram as probabilidades de premiação.” |
| Vazio | “Sua lista está vazia. Adicione uma combinação para ver as dezenas e o total aqui.” |
| Erro | “Escolha seis dezenas para adicionar um jogo.” |
| Exportação | “Prévia do PDF”. “Este documento não constitui comprovante oficial de aposta.” |
| Compartilhamento | “Suas respostas não aparecem no cartão.” |
| Transparência | “Independente da Caixa. Uso recreativo.” |

Slogans explorados na Etapa 01, para referência histórica: “Um novo ano, novas combinações.”, “Suas combinações, em ordem.” e “Todo começo tem um ritmo.” A escolha de slogan cabe ao proprietário.

## Tema claro e verde

Abra qualquer tela revisada ou a galeria e acione **Tema verde**, ao lado de **Meus jogos**, por toque, clique, Enter ou Espaço. Quando o botão estiver pressionado, o verde está ativo. A nova seleção é aplicada sem recriar a tela, preservando o estado em memória. O script de inicialização lê `eisena.appearance` no LocalStorage antes das folhas de estilo. Só o valor `green` ativa o verde. Primeira visita, valor inválido ou armazenamento indisponível usam o claro. A prévia do PDF e os cartões têm cores próprias, independentes da preferência da interface.

## Fluxo implementado do quiz

A primeira pergunta abre em `/quiz/` com uma introdução curta e barra `Pergunta 1 de 6`. As opções nativas aparecem em lista. **Outra resposta** abre um campo de uma linha, informa o limite e mostra a contagem por pontos de código. **Continuar** valida a resposta e move o foco para o próximo enunciado. **Voltar** preserva a resposta, inclusive o texto digitado, e leva à home na primeira pergunta. **Reiniciar quiz** descarta a sessão.

Na sexta pergunta, **Ver resultado** calcula e exibe a combinação. O título recebe foco, as dezenas aparecem em ordem e a tela oferece **Adicionar à lista**, acesso a **Meus jogos** e retorno à home. Duplicidade e falha de gravação conservam o resultado para consulta. [Capturas do quiz](evidence/stage-05/README.md)

## Exportação e compartilhamento

Em **Meus jogos**, a seção **Exportar em PDF** informa o papel A4 e o conteúdo, mostra o número de jogos da lista e, quando há seleção, exibe a quantidade escolhida e sua estimativa. Cada combinação tem download individual. Marque as caixas para baixar a seleção ou use **Baixar PDF de todas**. A lista permanece disponível para edição mesmo durante a geração. Um erro conserva os registros e permite tentar novamente.

Em **Quiz personalizado**, use **Criar cartão** após ver o resultado. A prévia começa no formato quadrado e segue a aparência atual da tela. **Formato** e **Aparência do cartão** controlam só o arquivo. O texto acima da prévia também informa as dezenas. **Baixar PNG** salva no dispositivo. O botão de compartilhamento oferece o arquivo ou o resumo, conforme o suporte do navegador. **Copiar resumo** disponibiliza texto selecionável quando a permissão de copiar falha. **Fechar cartão** devolve o foco à ação de abertura. [Evidências de interface e arquivos](evidence/stage-06/README.md)

## Ferramentas complementares

- **Combinação aleatória.** Abra a ferramenta na home e acione **Gerar combinação**. O foco vai ao resultado, que pode ser salvo em Meus jogos. Duplicidade, falha de gravação ou ausência de entropia aparecem na própria tela.
- **Organizador em grupo.** Use um nome opcional e informe quantas pessoas participam. Marque combinações e confira o total e as parcelas estimadas. Salvar guarda uma cópia. Em caso de mudança em Meus jogos, a tela indica a diferença e permite atualizar a cópia. A remoção confirmada afeta somente a organização.
- **Conferência de resultados.** Digite seis dezenas e acione **Conferir registros**. Campos inválidos recebem foco. A comparação mostra a origem manual, a contagem e as dezenas coincidentes. Alterar ou limpar uma entrada descarta a comparação anterior.

[Capturas](evidence/stage-07/README.md)

## Revisão editorial do quiz

A galeria interna é de leitura e apresenta as categorias com links diretos, os IDs, a contagem de alternativas e a disponibilidade da resposta livre. Use a galeria para revisar os enunciados e a leitura em mobile. [Como abrir a galeria](../README.md#revisar-o-catálogo-do-quiz) · [Catálogo em Markdown](content/quiz-catalog.md)

## Visualização local no Windows

Com o repositório aberto no PowerShell e Python disponível:

```powershell
py -3 -m http.server 4173 --bind 127.0.0.1 --directory design/previews
```

Em outro terminal:

```powershell
Start-Process 'http://127.0.0.1:4173/index.html'
```

A página inicial abre a direção revisada. Para explorar todas as telas da revisão ou comparar com a Etapa 01:

```powershell
Start-Process 'http://127.0.0.1:4173/index.html?galeria=revisao'
Start-Process 'http://127.0.0.1:4173/index.html?galeria=arquivo'
```

Na galeria da revisão, abra o mostruário, os formatos de compartilhamento ou o conceito de PDF. Em um navegador que permita arquivos locais, também é possível abrir `design\previews\index.html`. Os recursos são locais. Os preços, as dezenas de exemplo e os cartões têm finalidade demonstrativa. Consulte [evidências](evidence/stage-01/README.md).

[Capturas da revisão](evidence/stage-01-1/README.md)

## Foco durante ações e erros

Ao baixar PDF, guardar um registro ou uma organização e copiar o cartão pelo teclado, o foco permanece no acionador durante a espera. Ao recusar um limite inválido, o campo recebe foco e descreve o erro. Ao remover o limite, o foco volta ao campo se estava no botão de remoção. A exclusão individual mostra as dezenas no diálogo de confirmação. Ao cancelar uma exclusão com Escape ou fechar a prévia do cartão, o acionador volta a receber foco. [Cobertura e limitações](reports/stage-08-accessibility-and-responsiveness.md)

## Hierarquia das ações

A lista vazia oferece **Montar combinação** antes da ajuda de exportação. A lista preenchida mostra origem, dezenas, estimativa e ações. Após o quiz, adicionar e criar cartão ficam juntos, com os links de navegação depois. Na conferência, os seis campos mantêm duas linhas de três na ordem de entrada. O aviso de resultado manual e os estados de validação continuam próximos à tarefa. [Evidências](evidence/stage-09/README.md)
