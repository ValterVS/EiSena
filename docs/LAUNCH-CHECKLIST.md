# Prontidão para publicação

**Etapa 12.1 · candidata funcional em validação local. Prontidão para lançamento `BLOCKED`.** Estados se aplicam só ao cenário registrado. `PASS` indica confirmação, `PARTIAL` cobertura incompleta, `FAIL` falha observada, `BLOCKED` verificação impedida e `NOT_TESTED` execução pendente. Aprovação da entrega, autorização de configuração e decisão de lançamento são independentes. [Relatório](reports/stage-12-1-prelaunch-validation.md)

## Verificações encerradas na candidata

| ID | Verificação e impacto | Evidência | Estado |
| --- | --- | --- | --- |
| QA-01 | Build e regressões no Chromium, incluindo montagem, quiz, cálculo, falhas locais, exportações, CSP e 404. | A seleção da calculadora antes da hidratação foi corrigida. 151 testes unitários, 69 de navegador e auditoria npm sem alertas. | PASS |
| SEO-01 | Desindexação e ausência de origem canônica fictícia no padrão. Preview simulado desindexado mesmo com variáveis de produção. | 39 documentos verificados, sitemap de 12 URLs somente na simulação de produção, e 404 sempre sem canonical. | PASS |
| DAD-01 | Upgrade e retorno local pelo mesmo endereço, sem mudança de esquema. | Três origens de jogos, tema, grupo e limite preservados entre auditoria e candidata. | PASS |

[Evidências da homologação](evidence/stage-12-1/README.md)

## Bloqueadores de publicação

| ID | Pendência e impacto | Evidência e estado | Responsável | Resolução e critério de encerramento |
| --- | --- | --- | --- | --- |
| PUB-01 | Branch, gatilhos, build, plano e proteção do provedor desconhecidos. Um merge pode acionar produção. | Vercel SUCCESS no GitHub e CONNECT 403 direto. `BLOCKED`. | Proprietário e responsável da hospedagem | Conferir painel, plano e franquias, escopo privado, SHA, branch e efeito de merge. Fechar com registro de ambiente, limites aplicáveis e autorização explícita. |
| PUB-02 | Domínio, HTTPS, aliases, redirecionamentos, cabeçalhos e 404 reais. A URL e as proteções efetivas dependem do host. | Build estático e Astro Preview homologados localmente. Acesso remoto impedido. `BLOCKED`. | Proprietário escolhe, operador valida | Após autorização da Etapa 12.2, estabelecer origem e destino. Fechar com HTTPS válido, redirecionamentos previstos, 404 correta, cabeçalhos e controle de preview capturados no destino autorizado. |
| PUB-03 | Vigência do universo, limites e preço da Caixa. Estimativas dependem desses dados. | CONNECT 403, evidência externa de 08/12/2026 preservada. `BLOCKED`. | Proprietário ou revisor com acesso oficial | Confirmar 01–60, seleção 6–20, R$ 6,00 da combinação simples, data e vigência. Fechar com fonte oficial registrada e ajustes testados em caso de divergência. |
| PUB-04 | Textos institucionais, responsável, canal público, retenção e catálogo precisam de aprovação. | Minutas transcritas da candidata e catálogo validado estruturalmente. `PARTIAL`. | Proprietário e revisão jurídica | Registrar identificação, contato, dados e retenção da hospedagem, aprovar os quatro textos, fixar versão/data e aprovar o catálogo. Fechar com decisões registradas. |
| PUB-05 | Cobertura física e assistiva essencial. Falhas de navegação, exportação ou armazenamento no ambiente de usuários podem bloquear o lançamento. | Chromium automatizado aprovado. Windows, Android, Safari no iPhone, leitores de tela e impressão aguardam execução. `NOT_TESTED`. | Proprietário ou testadores designados | Preencher o roteiro P0 com versão e evidência. Fechar com execução satisfatória para os alvos essenciais e correção/reteste de falhas críticas. |

## Bloqueadores de monetização

| ID | Pendência e impacto | Evidência e estado | Responsável | Resolução e critério de encerramento |
| --- | --- | --- | --- | --- |
| MON-01 | Elegibilidade publicitária e condições para uso comercial no plano. Abrange custos, inventário, privacidade e consentimento quando aplicável. | Políticas comerciais e páginas de plano inacessíveis pelo Cloud. Ads e analytics desativados. `BLOCKED`. | Proprietário e revisão jurídica/comercial | Confirmar plano, políticas vigentes e condições de tratamento de dados, aprovar eventual integração própria. O lançamento sem anúncios segue os bloqueios PUB. |

## Pendências operacionais, riscos residuais e melhorias

| ID | Categoria e impacto | Evidência e estado | Responsável | Resolução e critério de encerramento |
| --- | --- | --- | --- | --- |
| OPE-01 | Operacional. Ensaiar rollback do host, cache e retorno às variáveis conhecidas. | Trânsito predecessor → candidata → predecessor aprovado na mesma origem local. `PARTIAL`. | Operador com autorização | Escolher um artefato compatível e ensaiar em preview privado; registrar dados, aliases, cabeçalhos e recuperação confirmados. |
| OPE-02 | Operacional. Ativação futura de indexação e verificação pós-lançamento. | Padrão e simulações locais aprovados. `PARTIAL`. | Proprietário autoriza, operador verifica | Na Etapa 12.3, só com autorização própria, aplicar origens e escopos, reconstruir, testar a 404, robots, sitemap e canonicals no host. Verificação da propriedade e solicitação ao buscador dependem de autorização. |
| RIS-01 | Residual. Abas sem Web Locks têm uma janela sem transação atômica. Builds históricas podem rejeitar algumas origens de registros. | Ensaios de conflito e preservação, compatibilidade verificada com o predecessor. `PARTIAL`. | Proprietário e engenharia | Aceitar expressamente o limite, manter build de recuperação comprovado e evitar edição concorrente ao trocar o build. |
| RIS-02 | Residual. Firefox e WebKit complementam cobertura fora do Chromium. | Downloads oficiais bloqueados e execução nativa Linux inconclusiva. `BLOCKED`. | Testadores designados | Rodar os comandos e registrar a compatibilidade ou aceitar explicitamente a lacuna após executar os P0. |
| RIS-03 | Residual. LCP do quiz varia por servidor local e precisa ser observado no destino. | Lighthouse e diagnóstico local. `PARTIAL`. | Operador e engenharia | Repetir no host privado confirmado, avaliar meta de 2,5 s e registrar divergências em condições comparáveis. |
| MEL-01 | Melhoria futura. Dados de campo e concorrência de múltiplas abas sob uso real. | Medições atuais são de laboratório. `NOT_TESTED`. | Proprietário e engenharia | Avaliar demanda real, coleta proporcional e persistência transacional somente mediante evidência e autorização. |

## Decisões do proprietário

- [ ] Escolher domínio, hospedagem, plano e limite de custos.
- [ ] Aprovar identificação pública do responsável e canal de contato. Confirmar retenção e práticas do provedor.
- [ ] Aprovar as páginas institucionais após revisão e aprovar o catálogo editorial.
- [ ] Registrar os resultados dos testes físicos essenciais e confirmar a fonte da Caixa.
- [ ] Registrar os riscos residuais aceitos e o responsável pelo rollback.
- [ ] Autorizar separadamente a integração dos PRs, depois de verificar os gatilhos do provedor.
- [ ] Autorizar a Etapa 12.2 para configurar o domínio e a operação quando as decisões respectivas estiverem registradas.
- [ ] Autorizar separadamente publicação e indexação na Etapa 12.3.

[Roteiro do proprietário](OWNER-PRELAUNCH.md) · [Rollback](ROLLBACK.md) · [SEO](SEO.md) · [Comercial](COMMERCIAL-READINESS.md)
