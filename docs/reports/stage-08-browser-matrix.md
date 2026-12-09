# Matriz de navegadores e APIs

## Motores e dispositivos

| Ambiente | Versão ou tentativa | Estado | Cobertura e limite |
| --- | --- | --- | --- |
| Chromium real · Debian 13 | 156.0.8078.79 · Playwright 1.65.2 | PASS | Suíte completa em modo headless. Janela Xvfb separada para atalhos reais de zoom. Perfil de toque Pixel 7 emulado para ações pontuais. |
| Firefox ESR real · Debian 13 | 153.5.1esr · pacote Debian autenticado | BLOCKED | Com e sem janela, os processos de conteúdo falharam no sandbox com `/proc/self/uid_map: EROFS`, encerraram com sinal 11 ou expiraram. Nenhuma rota validada. |
| Playwright Firefox e WebKit | `npx playwright install firefox` e `npx playwright install webkit` | BLOCKED | O CDN e os hosts de fallback retornaram HTTP 403 com `Domain forbidden`. |
| WebKitGTK automatizado · Debian 13 | MiniBrowser e WebKitWebDriver de pacotes Debian autenticados | BLOCKED | O driver recebeu a solicitação e o MiniBrowser tentou abrir. A instalação local extraída não tem o processo auxiliar na localização de sistema exigida, `/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/WebKitNetworkProcess`. Nenhuma rota validada. |
| Chrome e Edge no Windows | Dispositivo físico | NOT_TESTED | Execução nativa, impressão, NVDA e ultrawide físico no roteiro. |
| Chrome no Android | Dispositivo físico | NOT_TESTED | A simulação Chromium usa toque e viewport. Teclado do sistema, downloads e folha de compartilhamento pendentes. |
| Safari no macOS | Dispositivo físico | NOT_TESTED | Compatibilidade com fontes, foco nativo, downloads e APIs pendente. |
| Safari no iPhone | Dispositivo físico | NOT_TESTED | Teclado, Arquivos, VoiceOver e compartilhamento nativo pendentes. |
| NVDA, VoiceOver, TalkBack e Orca | Leitores de tela | NOT_TESTED | Nenhum leitor real disponível no ambiente de execução. A inspeção usa a árvore acessível do Chromium. |

Os pacotes Debian foram consultados pelo repositório oficial, com verificação da assinatura do índice e do SHA-256 de cada pacote utilizado. As proteções dos navegadores foram mantidas nas tentativas de Firefox e WebKit. O resultado entre motores é parcial. [Roteiro de validação física](../DEVICE-TEST-CHECKLIST.md)

## Comportamento das APIs

| API | Validação no Chromium | Limite de cobertura |
| --- | --- | --- |
| Web Crypto | Vetores do quiz, sorteio local, erros simulados sem fonte ou com digest indisponível e nova tentativa. | Sem validação de entropia por outro motor. SubtleCrypto depende de contexto seguro. |
| LocalStorage e SessionStorage | Leitura, gravação, recarga, rascunho, sincronização em duas abas, quota, versão incompatível e acesso bloqueado. | Modo privado de navegadores físicos e comportamento na volta a builds antigas pendentes. |
| Web Locks | Uso nativo em loopback e fila real de escrita para manter foco e evitar duplicação sob espera. | O fallback não serializa gravações entre abas. A condição de concorrência continua como ressalva. |
| Canvas, Blob e Object URLs | Quatro PNGs baixados e validados, falha simulada de criação e recuperação da imagem, geração sob demanda e proteção contra exposição de respostas. | Sem teste do gerenciador de arquivos do Safari ou Android físicos. |
| FontFace e carregamento CSS | Fonte local DM Sans usada e testes de prévia; falha de carga tratada com fonte alternativa no renderizador. | FontFace e rasterização específicos de cada motor continuam pendentes. |
| Clipboard | Cópia e fallback textual exercitados. Regressão de foco com resolução assíncrona simulada. | Permissões e anúncio no sistema físico pendentes. |
| Web Share | API simulada com caminhos de arquivo, texto, cancelamento, falha e ausência de suporte. | Compartilhamento nativo real permanece em `NOT_TESTED`. |
| Download e impressão | Downloads reais em Chromium, extração e rasterização externa dos PDFs com Poppler. | Visualização e impressão em sistemas físicos pendentes. |

A conferência continua manual. Acesso direto e regras oficiais da Caixa são ressalvas herdadas. Nenhum dado de concurso ou de jogos foi enviado a provedores externos na auditoria.
