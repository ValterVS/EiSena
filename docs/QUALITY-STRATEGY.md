# Estratégia de qualidade

## Fundação da aplicação

`npm run check`, `npm run lint` e `npm run format:check` verificam tipos, regras estáticas e estilo. `npm run test` executa a suíte Vitest de armazenamento e tema. `npm run test:e2e` compila o projeto e abre uma visualização local para testar navegação real com Playwright, incluindo o HTML sem JavaScript, o alternador React, os fallbacks, as rotas provisórias e a continuidade visual até 3440 px. As verificações do axe são uma amostra, complementadas por teclado, ampliação e inspeção de capturas. A instalação reproduzível usa `npm ci`; a análise de dependências usa `npm audit`.

## Montagem e gestão de combinações

A suíte unitária cobre todos os valores entre 6 e 20 dezenas, entradas inválidas, duplicidade exata, edição, exclusão, limite, centavos e dados persistidos incompatíveis. A suíte de navegador percorre montagem, edição e cancelamento, limpeza, recarga, sincronização entre abas, falha de quota e armazenamento bloqueado. Os estados largos da grade e da lista passam por reflow a 320 px com texto a 200%, além da matriz de 320 a 3440 px nos dois temas.

## Catálogo do quiz

`npm run test` valida a fonte canônica, incluindo distribuição, forma e unicidade de IDs, versão, política de resposta livre, textos ausentes, textos repetidos e limites. A suíte preserva os IDs publicados da primeira versão mesmo após reordenação e usa cópias inválidas do catálogo para exercitar rejeições. Os limites editoriais são 110 pontos de código por pergunta e 42 por alternativa. A detecção de duplicidade considera Unicode NFKC, caixa e espaços. A revisão editorial compara também intenções e opções semelhantes entre categorias.

`npm run quiz:review:check` confere se o Markdown gerado está atualizado. Ao alterar o conteúdo, rode `npm run quiz:review`, examine as perguntas modificadas na galeria e revise o diff dos dois arquivos de fonte e saída. A galeria é verificada fora do build público. [Relatório de validação](reports/stage-04-question-catalog.md) · [Evidências](evidence/stage-04/README.md)

## Quiz implementado

Vitest verifica o sorteio, o contrato do catálogo e das respostas, o estado da sessão, a normalização Unicode, os vetores independentes, o digest, a derivação e a compatibilidade do armazenamento manual. Playwright exercita preenchimento, navegação, teclado, privacidade, falhas de gravação e digest, reinício, determinismo, temas e reflow. O teste de reflow usa as dez larguras de 320 a 3440 px para a pergunta com seis opções e o resultado. Os estados de validação e resultado passam por axe nos dois temas. [Especificação e vetores](QUIZ-ALGORITHM.md) · [Relatório](reports/stage-05-personalized-quiz.md)

## Exportação e compartilhamento

Vitest cobre os modelos de exportação, seleção, validação, custos, privacidade e escolha de payload do Web Share. Playwright baixa e abre PDFs de um, dois, dez e cinquenta registros, inspeciona cabeçalhos, páginas A4 e metadados, verifica PNGs e simula Web Share para arquivo, texto, cancelamento e erro. Também verifica Clipboard API, recuperação de erro, reflow nos dois temas de 320 a 3440 px, texto a 200% e axe. Os PDFs reais passam por Poppler para extração e conferência do texto e das dimensões. As imagens passam por validação de formato, inspeção de metadados e revisão visual. [Evidências](evidence/stage-06/README.md) · [Resultados](reports/stage-06-export-and-sharing.md)

## Ferramentas complementares

A suíte unitária testa as posições da primeira amostra, rejeição de valores de cauda, falha de aleatoriedade, retrocompatibilidade dos registros, divisão em centavos, conflitos de persistência e comparação de até vinte dezenas. A suíte de navegador exercita home, sorteio, inclusão, duplicidade, organização, cópias de registros editados e removidos, recuperação de estado, entrada inválida, coincidências, teclado, reflow e axe. A fonte externa permanece fora do fluxo de conferência. [Relatório](reports/stage-07-complementary-tools.md) · [Evidências](evidence/stage-07/README.md)

## Cobertura planejada

| Nível | O que exercitar |
| --- | --- |
| Unitário | Limites oficiais, dezenas repetidas e jogos iguais, combinações, centavos inteiros, totais e divisão de bolão. No quiz, testar seis perguntas distintas por sessão, normalização, Unicode, escape, serialização, determinismo e derivações. Exercitar persistência, dados inválidos, falhas de quota e migrações de cada versão suportada. |
| Integração | Montar, editar e excluir jogos, identificar repetidos, mostrar totais, restaurar após recarga e limpar dados. Quiz com navegação, respostas livres, correções e erro anunciado. Exportação com conteúdo completo. Testar armazenamento indisponível e conferência com fonte indisponível, desatualizada ou inconsistente. |
| E2E | Playwright em Chromium, Firefox e WebKit, com perfis mobile, tablet e desktop representativos. Montagem, quiz, armazenamento, PDF, compartilhamento e fallbacks, navegação por teclado, estados de erro e regressões. Usar fixtures determinísticas e verificar em dispositivo real quando a API depender do sistema, como compartilhamento nativo. |

Vetores versionados para o quiz devem registrar versões, pares fictícios, bytes canônicos, hash esperado, inteiros derivados e combinação final. Incluir a distinção entre alternativa e texto de igual rótulo, ordens permutadas, espaços Unicode, diacríticos compostos e decompostos, caixa, limites, caracteres de escape, IDs duplicados e resposta vazia. Testar invariantes de faixa, quantidade, unicidade e ordenação. Simular valores no limiar de rejeição para demonstrar o mapeamento sem módulo enviesado. Para o gerador e a seleção de perguntas, usar fontes determinísticas injetadas para regressão e checagens estatísticas com semente, amostra e tolerância documentadas. Para categorias, medir a distribuição conforme a política de seleção. Uma mudança de resposta pode alterar a saída, com colisões permitidas.

PDF: validar texto extraído, nomes e acentos, formato BRL, paginação e cabeçalhos, aviso, ordem, total e cobertura de todos os jogos. Casos com um jogo, virada exata de página e grande lote. Inspecionar renderização e impressão para cortes e sobreposição. Cartões: inspecionar proporção, legibilidade, ação voluntária e ausência de respostas nos artefatos e links.

## Acessibilidade e revisão visual

Meta WCAG 2.2 AA. HTML semântico, rótulos, instruções em português simples, erro associado ao campo, anúncios de estado e foco previsível em transições. Interações funcionam por teclado, com ordem de tabulação lógica, indicadores visíveis e foco não encoberto. Contraste de texto normal de pelo menos 4,5:1, texto grande de 3:1, controles e estados de 3:1 onde aplicável. Alvos de 24 × 24 CSS px ou espaçamento equivalente conforme o critério AA, com 44 × 44 CSS px como alvo de projeto para ações principais. Testar com texto ampliado a 200%, reflow a 320 CSS px, movimento reduzido e uso sem distinguir cores. Combinar análise automatizada, teclado e avaliação manual com NVDA e VoiceOver em plataformas representativas. Aplicar o protocolo de capturas da [Direção visual](DESIGN-DIRECTION.md#critérios-de-uso-e-revisão).

## Desempenho e SEO

| Contexto | Meta inicial proposta |
| --- | --- |
| Usuários reais | Core Web Vitals no percentil 75 por categoria de dispositivo: LCP ≤ 2,5 s, CLS ≤ 0,1 e INP ≤ 200 ms. Aferir com volume suficiente e coleta aprovada. Sem amostra, marcar como indisponível. |
| Laboratório mobile | Em build de produção e perfil fixo de dispositivo e rede, mediana de três execuções: LCP ≤ 2,5 s, CLS ≤ 0,1, TBT ≤ 200 ms. TBT é diagnóstico de bloqueio de CPU. Testar interações representativas em dispositivo modesto para investigar latência. |
| Orçamento de transferência inicial | Até 250 KiB transferidos comprimidos na primeira navegação, sendo até 100 KiB de JavaScript em páginas editoriais e até 150 KiB nas ferramentas. Incluir imagens e fontes no total, registrar rota, cache frio e perfil de rede. Ajustes exigem evidência. |
| SEO | HTML pré-renderizado com conteúdo, títulos, descrições, canonical e links navegáveis. Checar Open Graph, sitemap, robots e status HTTP no ambiente apropriado. Monitorar indexação só após autorização de publicação. |
| Acessibilidade | WCAG 2.2 AA como meta de conformidade. Resolver violações automatizadas confirmadas nas rotas principais e validar manualmente os critérios aplicáveis. |

Usar CDN, arquivos com hash e cache longo para assets imutáveis, revalidação para HTML e conteúdo sujeito a vigência. Reduzir hidratação inicial, carregar bibliotecas pesadas sob demanda, otimizar tamanhos de imagens e fontes, reservar espaço de mídia e publicidade e medir em conexão móvel limitada. Registrar perfil, versões, rotas, número de rodadas e resultados. Nesta etapa os indicadores são metas.

## Privacidade, segurança e verificação de lançamento

Validar valores e tamanhos em cada fronteira, incluindo estado local, PDF e imagem. Exercitar texto com caracteres especiais e marcações como texto literal em entradas e saídas. Verificar CSP em build hospedado de teste, revisar dependências e arquivo de travamento, conferir ausência de segredos e inspecionar solicitações de rede para detectar qualquer saída de respostas do quiz. Conferir opt-out, consentimento quando aplicável, limpeza de dados, modo em memória e ausência de quebra funcional com recursos comerciais desabilitados. Usar dados fictícios em testes e relatórios.

A fundação já inclui checagens de tipo, lint, build e navegador. Ampliar os testes por módulo à medida que os fluxos forem implementados. A Etapa 10 consolida regressões e evidências. Registrar comandos e distinguir verificações documentais, testes realmente executados, omitidos e bloqueados. Falhas graves de acessibilidade, privacidade ou integridade de regras impedem a publicação da capacidade afetada.

## Regressões de acessibilidade e responsividade

A suíte `tests/e2e/accessibility.spec.ts` usa os dois temas e 16 larguras de 320 a 3440 CSS px nas 12 rotas. Ela verifica semântica, reflow, escala de texto, espaçamento, estados do axe, navegação por teclado e retorno de foco. Pode salvar capturas e resultados do axe no diretório indicado por `EISENA_A11Y_EVIDENCE_DIR`. A avaliação de WCAG 2.2 AA reúne a automação, inspeções e verificações ainda pendentes. [Relatório](reports/stage-08-accessibility-and-responsiveness.md) · [Matriz WCAG](reports/stage-08-wcag-matrix.md) · [Roteiro de dispositivos](DEVICE-TEST-CHECKLIST.md)

## Comparações de acabamento

Capture as telas antes e depois com a mesma janela, tema e dados sintéticos. Verifique a ordem das ações, legibilidade de valores e estados dinâmicos, além da largura do documento. Nas exportações locais, renderize o PDF e confira as quatro imagens. Use comparação byte a byte quando o relógio e os dados forem fixos. A galeria interna permanece fora do build. [Galeria](evidence/stage-09/README.md) · [Resultados](reports/stage-09-visual-polish.md)

## Regressão operacional da auditoria

Em builds, as regressões exercitam CSP ativa, mantendo folhas de ensaio na mesma origem. Verifique que a rota desconhecida responde 404, que o quiz exibe caracteres como texto e que a recuperação de versões incompatíveis preserva o conteúdo existente. Compare duas compilações locais e consulte o ambiente de hospedagem autorizado separadamente. [Auditoria e comandos](reports/stage-10-technical-audit.md)


## Regressão de SEO e das páginas institucionais

Os testes de unidade exercitam a política de publicação, configurações incompletas, origens inválidas, preview, 404 e manifesto do sitemap. Em navegador, validar títulos, descrições, Open Graph, idioma, links, robots, 404 e rede no build padrão. Usar os dois temas, teclado, texto a 200% e axe nas páginas institucionais. Comparar os arquivos com um build de preview simulado e um de produção sintética. A auditoria no host e o ensaio em navegadores e dispositivos adicionais permanecem separados. [Política de SEO](SEO.md) · [Evidências](evidence/stage-11/README.md)
