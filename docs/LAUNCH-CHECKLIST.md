# Prontidão para publicação

A matriz atualiza a [avaliação da Etapa 10](reports/stage-10-readiness.md). O estado cobre o cenário que gerou a evidência. `PASS` indica verificação concluída nesse cenário, `PARTIAL` uma verificação complementar, `FAIL` uma falha observada, `BLOCKED` uma verificação impedida, `NOT_TESTED` ausência de execução e `NOT_APPLICABLE` item fora da arquitetura.

| Dimensão | Estado | Evidência ou critério de saída |
| --- | --- | --- |
| Segurança e integridade | PARTIAL | Regressão em Chromium aprovada. Confirmar operação no host e aceitar expressamente a concorrência residual sem Web Locks e as limitações de builds anteriores. |
| Hospedagem e gatilhos | BLOCKED | O GitHub registra preview automatizado para o PR #10. Painel e URL inacessíveis pelo Cloud. Confirmar branch de produção, promoção automática, build e responsáveis com o proprietário antes de integrar. |
| HTTPS e redirecionamentos | NOT_TESTED | Confirmar certificação, redirecionamento de HTTP e de aliases aprovados para a origem canônica e padronização de barra final. |
| Cabeçalhos HTTP e 404 | PARTIAL | `vercel.json` prepara cabeçalhos. Resposta 404 e metadados verificados no Astro Preview. Confirmar HTTPS e cabeçalhos entregues pelo provedor em rotas, 404 e redirecionamentos aplicáveis. |
| CSP | PARTIAL | Política incorporada e regressões de tema, fluxos locais e rede verificadas. Confirmar CSP efetiva e proteção contra incorporação no provedor. |
| Proteção de previews | BLOCKED | A proteção efetiva exige confirmação com acesso autorizado ao projeto. O `noindex` verificado no build é uma medida de indexação. |
| Indexação e sitemap | PASS | Padrão, preview simulado e origem sintética conferidos. Antes de ativar, validar escopo de variáveis, canonicals, 404, XML e origem efetiva no host. |
| Domínio | NOT_TESTED | O proprietário precisa escolher e autorizar o domínio. Vincular ao host, validar propriedade, emitir HTTPS e confirmar a origem. |
| Fontes oficiais | BLOCKED | O Cloud não alcançou a Caixa. Preservada a evidência externa de 08/12/2026 para limites e estimativas. Revalidar antes da publicação. |
| Textos institucionais e catálogo | PARTIAL | Sobre e Jogo responsável revisados tecnicamente. O proprietário precisa aprovar os quatro textos e a redação final do catálogo. |
| Revisão jurídica | NOT_TESTED | Aprovar minutas, escopo de responsabilização, identificação e contato do responsável, práticas efetivas do provedor e tratamento de dados. |
| Privacidade | PARTIAL | Build e tráfego local inspecionados. Confirmar registros técnicos e retenção da hospedagem e texto aprovado. |
| Chromium e reflow | PASS | Regressões anteriores, quatro páginas nos dois temas, teclado e 320 CSS px com texto a 200% exercitados. |
| Dispositivos físicos e Windows nativo | NOT_TESTED | Executar prioridades do [roteiro físico](DEVICE-TEST-CHECKLIST.md) em Windows, Android e iPhone. |
| Firefox e WebKit | BLOCKED | Instalação ou execução indisponível na auditoria anterior. Repetir em ambiente autorizado com esses navegadores. |
| Safari | NOT_TESTED | Validar Safari real em iOS, incluindo downloads, seleção de arquivos quando aplicável e armazenamento. |
| Leitores de tela | NOT_TESTED | Executar NVDA, VoiceOver e TalkBack com navegação e anúncios dinâmicos do roteiro. |
| Compartilhamento nativo | NOT_TESTED | Automação anterior simula a API. Executar em Safari iOS e Android físicos em HTTPS privado. |
| Impressão física | NOT_TESTED | PDF inspecionado visualmente em etapas anteriores. Confirmar impressão A4 nos fluxos prioritários do roteiro. |
| Desempenho | PARTIAL | Build, carregamento e LCP em laboratório local medidos. Testar a hipótese no destino autorizado e documentar resultados de campo quando houver amostra aprovada. |
| Rollback | PARTIAL | [Procedimento](ROLLBACK.md) e evidência local disponíveis. Ensaiar retorno a build compatível em preview privado e conferir restaurabilidade da configuração de indexação. |
| Elegibilidade comercial | BLOCKED | Não há confirmação das políticas aplicáveis e não existe integração ativa. [Avaliação comercial](COMMERCIAL-READINESS.md) |
| Apostas, pagamentos e backend | NOT_APPLICABLE | Fora da proposta do produto. |

## Impedimentos de publicação

1. Obter aprovações distintas para o conteúdo, a integração dos PRs e a publicação. Antes do merge, verificar no provedor qual branch aciona produção, quais são os gatilhos de build e como impedir uma promoção involuntária.
2. Confirmar autoria e canal de contato aprovados pelo proprietário, práticas da hospedagem, textos jurídicos finais e preço, universo e limites vigentes no portal da Caixa. Registrar a aprovação editorial e as fontes com data.
3. Com autorização de operação, escolher a origem definitiva, configurar DNS e HTTPS no host e conferir redirecionamentos, 404 e cabeçalhos efetivos. Verificar acesso privado dos previews e escopo das variáveis antes de ativar indexação. Nunca usar dados pessoais em uma fixture de preview.
4. Executar a matriz física prioritária, incluindo leitor de tela, impressão e compartilhamento nativo, e ensaiar [rollback](ROLLBACK.md) com a mesma origem e um build compatível. Registrar as exceções aceitas pelo proprietário e a decisão de lançamento.
5. Se o lançamento e a indexação forem autorizados, ativar os controles em produção conforme [SEO](SEO.md). Verificar origem, HTML, imagem social, XML e 404 efetivos antes de divulgar a URL. Verificar propriedade no buscador e enviar sitemap somente mediante autorização específica.

## Impedimentos apenas para monetização

Classificação e elegibilidade, revisão de políticas e da privacidade e autorização comercial são condições separadas da publicação. O EiSena pode operar sem anúncios após atender às condições de lançamento.

## Acompanhamento após aprovação

Reavaliar métricas de campo quando houver amostra suficiente e coleta aprovada. Acompanhar limitações de concorrência sem Web Locks e ampliar a cobertura de combinações de versões suportadas. Preparar métricas ou dados estruturados somente quando houver finalidade definida e autorização.
