# Navegação e fluxos

## Rotas propostas

| Navegação | Rotas |
| --- | --- |
| Principal | `/`, `/montar-jogos/`, `/quiz/`, `/meus-jogos/` |
| Ferramentas complementares, a partir da página inicial | `/calculadora/`, `/gerador/`, `/boloes/`, `/resultados/` |
| Rodapé institucional | `/sobre/`, `/privacidade/`, `/termos/`, `/transparencia/`, `/contato/` |

O protótipo usa query de tema e fragmento de tela, para permitir alternar identidades sem servidor de aplicação. Visualização mobile é reorganizada verticalmente, com navegação em linhas, ações de toque maiores e grade de dezenas ajustada à largura.

## Jornadas da direção recomendada

- **Montagem:** entrar a partir da navegação e tocar nas dezenas. A seleção tem marca visual, contador e resumo. Tentar salvar sem seis dezenas oferece instrução. Adicionar, revisar lista, editar, confirmar exclusão, informar limite e ver o conceito de PDF. Tudo fica em memória durante a sessão.
- **Quiz:** apresentação, seis perguntas de exemplo, alternativas nativas e opção de texto livre, retornar preservando respostas, validar avanço e revelar amostra fixa. Abrir prévia, acessar exemplos de cartão e baixar SVG fixo. O fluxo pode ser repetido e as respostas ficam fora dos cartões.
- **Calculadora:** simular quantidade de jogos e limite opcional. Entradas inválidas recebem mensagem e foco. O valor de R$ 8,00 por jogo pertence apenas ao cenário fictício.
- **Complementares:** amostra fixa do gerador, cartão de divisão estimada de bolão e conferência em estado indisponível com origem prevista. As três direções oferecem tela inicial, boas-vindas, pergunta e resultado nas suas composições.

## Microcopy

| Momento | Exemplo |
| --- | --- |
| Apresentação | “Monte e organize seus jogos ou faça um quiz para encontrar a combinação simbólica do seu Ano-Novo.” |
| Ações iniciais | “Montar jogos”, “Fazer o quiz”. |
| Quiz | “Seis perguntas rápidas e uma combinação simbólica.” |
| Resposta livre | “Outra resposta”. “Até 80 caracteres. Evite informações pessoais.” |
| Navegação | “Voltar”, “Continuar”, “Ver resultado”. |
| Resultado | “Que haja espaço para recomeçar.” |
| Vazio | “Sua lista está vazia. Adicione uma combinação para ver as dezenas e o total aqui.” |
| Erro | “Escolha seis dezenas para adicionar um jogo.” |
| Exportação | “Prévia do PDF”. “Este documento não constitui comprovante oficial de aposta.” |
| Compartilhamento | “Suas respostas não aparecem no cartão.” |
| Transparência | “Independente da Caixa. Uso recreativo.” |

Slogans em exploração: “Um novo ano, novas combinações.”, “Suas combinações, em ordem.” e “Todo começo tem um ritmo.” A escolha de slogan cabe ao proprietário.

## Visualização local no Windows

Com o repositório aberto no PowerShell e Python disponível:

```powershell
py -3 -m http.server 4173 --bind 127.0.0.1 --directory design/previews
```

Em outro terminal:

```powershell
Start-Process 'http://127.0.0.1:4173/index.html'
```

Use a galeria para alternar entre as propostas. A partir dela, abra o mostruário, os formatos de compartilhamento e o conceito de PDF. Em um navegador que permita arquivos locais, também é possível abrir `design\previews\index.html`. Os recursos são locais. Os preços, as dezenas de exemplo e os cartões têm finalidade demonstrativa. Consulte [evidências](evidence/stage-01/README.md).
