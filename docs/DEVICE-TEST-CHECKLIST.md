# Roteiro de testes físicos

Use registros sintéticos, um perfil descartável do navegador e a branch do PR da auditoria. Registre um resultado por combinação de aparelho, navegador e versão. Use `PASS`, `FAIL` ou `BLOCKED` e anote os passos de cada falha.

## Preparar a aplicação

No PowerShell, com Node.js 24.22.3 ou outra versão 24 compatível e npm 11, execute na raiz do clone.

```powershell
npm ci
npm run check
npm run lint
npm run format:check
npm run test
npm run quiz:review:check
npm run build
npx playwright install chromium
npm run test:e2e
npm run preview -- --host 127.0.0.1 --port 4321
```

No computador, abra `http://localhost:4321/`. A origem de loopback é tratada como segura por navegadores modernos. Use o próprio navegador do computador para imprimir o PDF baixado e verificar as margens A4. As rotas e os comandos são os mesmos nas outras plataformas com Node compatível.

Para um aparelho na mesma rede local de confiança, execute `npm run preview -- --host 0.0.0.0 --port 4321` e abra `http://IP-DO-COMPUTADOR:4321/`. Restrinja o acesso à rede privada e feche o servidor ao terminar. Em HTTP pelo IP local, `isSecureContext` pode ser falso e o navegador pode restringir partes da Web Crypto, Clipboard e Web Share. Registre essas tentativas como testes da origem HTTP e dos fallbacks.

Para testar APIs seguras, use um endereço HTTPS privado com certificado reconhecido pelo dispositivo ou uma prévia HTTPS privada e autenticada já autorizada. No Android conectado por USB, com depuração autorizada e ADB instalado, outra opção é `adb reverse tcp:4321 tcp:4321` e depois abrir `http://localhost:4321/` no aparelho. Confirme o contexto efetivo no console, quando disponível, com `window.isSecureContext`. Mantenha as proteções do navegador ativas.

## Antes de usar uma prévia da hospedagem

Confirme com o proprietário a versão, o acesso restrito, o HTTPS e os gatilhos de publicação. A integração do GitHub pode gerar previews automaticamente. A auditoria Cloud não confirmou os cabeçalhos ou a proteção de acesso na Vercel. Em um preview privado confirmado, verifique a rota inexistente com status 404, a troca de tema, a geração dos arquivos e o compartilhamento com dados sintéticos. [Matriz de prontidão](reports/stage-10-readiness.md)

## Windows e macOS

- [ ] Chrome ou Edge no Windows. Abra as ferramentas pela home e confirme o tema nas outras rotas e após recarregar.
- [ ] Firefox no Windows, quando disponível. Repita montagem, quiz, PDF, PNG, cópia, atualização entre abas e mensagens de indisponibilidade.
- [ ] Teclado. Use Tab e Shift+Tab, Enter, Espaço, setas nos rádios e Escape no diálogo. Confirme o atalho de conteúdo, a ordem e o contorno de foco. Verifique o retorno ao acionador após cancelar a exclusão ou fechar o cartão.
- [ ] Foco durante operações. Inicie PDF ou cópia pelo teclado. Após o feedback, pressione Tab e confirme que segue para o controle seguinte. Remova o limite e confirme o foco no campo monetário.
- [ ] Download e impressão. Exporte um registro de 20 dezenas e uma lista extensa. Selecione e copie o texto. Abra a impressão em A4 e confira que dezenas, moedas e aviso cabem nas margens. Abra os PNGs quadrado e vertical.
- [ ] Zoom a 200% e 400%, espaçamento ampliado e tema claro e verde. Repita no ultrawide, se disponível. Confira o conteúdo centralizado e o menu do cabeçalho.
- [ ] Safari no macOS, quando disponível. Repita quiz, PDF, PNG, cópia, troca de tema e recuperação de dados após recarregar.

## Android

- [ ] Em Chrome, abra a home, mude de tema, monte seis dezenas por toque e salve. Abra Meus jogos e recarregue.
- [ ] Com teclado aberto, navegue pelo campo livre do quiz, limite monetário, nome de grupo, participantes e seis dezenas do resultado. Cole texto ou número onde apropriado. Feche o teclado e alcance as ações em retrato e paisagem.
- [ ] Baixe PDF e os PNGs. Abra os arquivos e confirme legibilidade, formato e dimensões. Teste copiar, compartilhar e cancelar com dados sintéticos.
- [ ] Feche e reabra a aba. Confira persistência de jogos, grupo e tema. Repita em uma sessão privada separada e registre os efeitos observados.
- [ ] Se houver TalkBack, faça o roteiro de anúncios abaixo com navegação por gestos.

## iPhone

- [ ] Em Safari, faça os fluxos de montagem, quiz e conferência, inclusive teclado virtual, orientação e texto ampliado. Volte à home e valide ambos os temas.
- [ ] Baixe PDF e PNG. Localize o PDF em Arquivos e salve um PNG seguindo os controles oferecidos pelo Safari. Abra e confira os arquivos.
- [ ] Em contexto seguro, abra a folha de compartilhamento, teste envio voluntário de um cartão sintético a um destino de teste autorizado e cancele uma segunda tentativa. Registre se o Safari oferece arquivo, texto ou fallback.
- [ ] Recarregue e reabra a aba para verificar a persistência. Registre o comportamento separadamente em Navegação Privada.
- [ ] Se houver VoiceOver, faça o roteiro de anúncios abaixo com navegação por gestos.

## Roteiro de anúncios com NVDA, VoiceOver ou TalkBack

1. Ao abrir Meus jogos, localize os landmarks, o título, o contador de jogos e o aviso de independência. Insira um registro e confira se o contador atualizado é compreensível.
2. Selecione e desmarque uma dezena. Confirme o anúncio do número e do estado. No quiz, confira o grupo de opções, o rádio selecionado, a etapa atual e a descrição do campo de resposta livre.
3. Envie um limite inválido. Confira o campo, o retorno de foco, a mensagem de erro e o aviso ao remover o limite.
4. No resultado do quiz, confira as dezenas do cartão por sua descrição. Na conferência, verifique a leitura da origem manual, da quantidade de coincidências e das dezenas correspondentes.
5. Abra e feche o diálogo de exclusão. Confirme o título, o foco inicial e o retorno. Registre anúncios ausentes, repetidos, truncados ou fora de ordem.

| Data · dispositivo · sistema | Navegador e versão | Tecnologia assistiva e versão | Contexto e roteiro executado | Resultado | Observações |
| --- | --- | --- | --- | --- | --- |
| | | | | | |
| | | | | | |
| | | | | | |
