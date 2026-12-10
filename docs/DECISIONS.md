# Registro de decisões

Confirmada indica requisito expresso pelo proprietário no escopo de uma etapa ou em sua aprovação. Proposta técnica aguarda aceitação. Provisória indica hipótese que será avaliada em etapa posterior. Pendente exige uma decisão ou evidência adicional.

| ID | Estado | Decisão ou questão | Referência |
| --- | --- | --- | --- |
| D01 | Confirmada | EiSena independente, gratuito, em pt-BR, para adultos e com acesso sem cadastro obrigatório. Lançamento temático ligado à Mega da Virada 2026, com evolução para outras temporadas. | [Produto](PRODUCT.md) |
| D02 | Confirmada | Finalidade recreativa e organizacional, processamento local de respostas, sem apostas, pagamentos, promessas de ganhos ou compartilhamento obrigatório. | [Produto](PRODUCT.md) |
| D03 | Confirmada | 120 perguntas, seis distintas por sessão, cinco ou seis alternativas mais resposta livre em cada. Geração determinística, versionada e independente do sorteio das perguntas. | [Quiz](PRODUCT.md#quiz-personalizado) |
| D04 | Confirmada | Regras externas verificadas em fonte oficial antes do uso. Aprovação de etapas, despesas e publicação pertence a Valter da Silva. | [Roadmap](ROADMAP.md) |
| D05 | Confirmada | Astro com prioridade para páginas estáticas, React nas ferramentas interativas, TypeScript estrito e execução prioritariamente no navegador, sem backend dedicado ou banco de dados inicial. | [Arquitetura](ARCHITECTURE.md#escolha-técnica) |
| D06 | Confirmada | Persistência local versionada e geração local de PDF e imagens. | [Arquitetura](ARCHITECTURE.md#fronteiras-e-dados-locais) |
| D07 | Histórica | A proposta de sorteio estratificado foi substituída pela amostragem de todo o catálogo na Etapa 05. | [Algoritmo](QUIZ-ALGORITHM.md) |
| D08 | Provisória | Paleta, tipografia e metas iniciais de qualidade sujeitas à aprovação visual e a medições. | [Direção visual](DESIGN-DIRECTION.md), [Qualidade](QUALITY-STRATEGY.md) |
| D09 | Pendente | Validar fontes oficiais, vigência das regras e cronograma do concurso de 2026. Aprovação do calendário de produto depende da viabilidade após essa verificação. | [Regras oficiais](ARCHITECTURE.md#regras-oficiais-e-serviços-futuros) |
| D10 | Pendente | Fixar versões e ferramentas de qualidade na fase técnica. Selecionar bibliotecas de PDF e imagem, formatos finais e limites operacionais após provas de compatibilidade e peso. | [Roadmap](ROADMAP.md) |
| D11 | Pendente | Escolher domínio e hospedagem, aprovar publicação e revisar textos jurídicos, privacidade, consentimento e eventual AdSense. A aprovação do programa de anúncios é externa. | [Arquitetura](ARCHITECTURE.md) |
| D12 | Confirmada | Etapa 00 aprovada com ressalva de acesso às fontes da Caixa. Etapa 01 autorizada pelo proprietário. | [Estado do projeto](PROJECT-STATUS.md) |
| D13 | Histórica, não aprovada | Editorial contemporâneo foi a recomendação da Etapa 01. O proprietário não aprovou a direção editorial. As três propostas da etapa ficam no arquivo de comparação. | [Direção visual](DESIGN-DIRECTION.md) |
| D14 | Pendente | Aprovar a revisão visual e autorizar expressamente a Etapa 02. Confirmar pesquisa formal da marca antes da adoção pública. | [Estado do projeto](PROJECT-STATUS.md) |
| D15 | Confirmada | Minimalismo funcional contemporâneo é a direção da revisão. Fundo claro, verde vibrante e acesso direto às ferramentas prevalecem quando há conflito com a orientação anterior. Os requisitos funcionais e a arquitetura aprovada permanecem. | [Direção visual](DESIGN-DIRECTION.md#minimalismo-funcional-contemporâneo) |
| D16 | Pendente | Aprovar visualmente o trevo original proposto, DM Sans, a paleta semântica e os fluxos revisados. | [Design system](DESIGN-SYSTEM.md#sistema-principal) |
| D17 | Implementada, em revisão | Tema claro padrão e tema verde opcional no mesmo protótipo, com preferência visual local. Cartões e PDF preservam suas cores. | [Design system](DESIGN-SYSTEM.md#aparências-clara-e-verde) |
| D18 | Confirmada | Identidade Minimalismo funcional contemporâneo e temas claro e verde aprovados. Na aplicação, usar canvas global uniforme, composição centralizada e largura máxima também em ultrawide. | [Design system](DESIGN-SYSTEM.md#aplicação-da-etapa-02) |
| D19 | Implementada | Astro estático com uma ilha React para a preferência local de tema. Páginas provisórias sem indexação até definição da publicação. | [Arquitetura](ARCHITECTURE.md#fundação-implementada) |
| D20 | Implementada | Montagem manual, lista e calculadora usam estimativas em centavos com regra Mega-Sena versionada. Duplicidade exata é recusada e sobreposição parcial é permitida. | [Arquitetura](ARCHITECTURE.md#montagem-manual-e-despesas) |
| D21 | Implementada | Guarda local versionada de combinações e limite. Rascunhos por sessão e Web Locks para coordenar abas quando disponíveis. Limpeza total exige confirmação. | [Arquitetura](ARCHITECTURE.md#montagem-manual-e-despesas) |
| D22 | Implementada, em revisão | Catálogo `1.0.0` com 12 categorias de dez perguntas, IDs explícitos e permanentes, política de versões e resposta livre de até 80 pontos de código conforme o protótipo. | [Arquitetura](ARCHITECTURE.md#catálogo-do-quiz) |
| D23 | Implementada, em revisão | Galeria HTML offline e Markdown gerados da fonte TypeScript validada. Somente o Markdown e as evidências ficam versionados. | [Revisão](../README.md#revisar-o-catálogo-do-quiz) |
| D24 | Implementada, em revisão | Sorteio uniforme sem reposição no catálogo completo. Derivação `eisena-quiz-v1` com SHA-256, amostragem por rejeição e tipos separados para alternativa e texto livre. | [Algoritmo](QUIZ-ALGORITHM.md) |
| D25 | Implementada, em revisão | Respostas em memória da sessão. Inclusão voluntária na lista v1 com origem e versão do algoritmo. | [Arquitetura](ARCHITECTURE.md#quiz-determinístico) |
| D26 | Implementada, em revisão | PDF A4 local com pdf-lib sob demanda, instantâneo de campos permitidos e tipografia WinAnsi validada. | [Relatório da exportação](reports/stage-06-export-and-sharing.md) |
| D27 | Implementada, em revisão | Cartões Canvas fixos, opção de compartilhar arquivo ou texto pelo navegador e download ou cópia como alternativas. | [Fluxo](UX-FLOWS.md#exportação-e-compartilhamento) |
| D28 | Implementada, em revisão | Combinação aleatória produz seis dezenas sem reposição e pode ser guardada no envelope v1 com origem `random`. | [Arquitetura](ARCHITECTURE.md#ferramentas-complementares) |
| D29 | Implementada, em revisão | Organização local usa cópias versionadas por registro. A divisão informativa distribui centavos residuais em parcelas que diferem em no máximo um centavo. | [Relatório](reports/stage-07-complementary-tools.md) |
| D30 | Implementada, em revisão | Conferência usa entrada manual efêmera e interseção de dezenas. A fonte externa permanece indisponível até verificação. | [Relatório](reports/stage-07-complementary-tools.md) |

## Ações temporariamente indisponíveis

Em ações assíncronas que precisam reter foco, usar `aria-disabled` junto de uma guarda síncrona no handler. O estado semântico, o estilo de indisponibilidade e a proteção contra novas ativações acompanham a mesma operação. Redirecionar o foco apenas quando o acionador focado for removido ou o fluxo mudar de etapa. [Registro de defeitos](reports/stage-08-defects.md)

## Refinamento visual

Consolidar aparência e hierarquia na interface existente. Avisos de estado e ações textuais usam estilos compartilhados. Estimativas preservam os contratos em centavos e exibem numerais tabulares. A revisão de exportações usa arquivos reais e compara o resultado com a mesma entrada. [Relatório de acabamento](reports/stage-09-visual-polish.md)

## Integridade e fronteira operacional

Manter envelopes existentes sem migração nesta auditoria. Preservar dados inválidos ou desconhecidos e avisar quando o navegador detectar conflito. Web Locks coordena abas cooperantes e as comparações em LocalStorage reduzem conflitos observáveis. A aprovação de um PR permanece independente de autorização de publicar. Confirmar a branch de produção e gatilhos do provedor antes de integrar o próximo PR. [Prontidão](reports/stage-10-readiness.md) · [Rollback](ROLLBACK.md)


## Indexação, textos institucionais e prontidão comercial

Usar manifesto explícito no Astro, com política fechada por padrão e origem canônica aprovada. Permitir rastreamento do HTML para que os robôs possam ler `noindex`. Tratar proteção de preview no provedor. A imagem institucional é local. Adiar dados estruturados até haver finalidade definida e origem pública aprovada. Manter Privacidade e Termos como minutas. A preparação comercial fica restrita à avaliação documental enquanto elegibilidade, privacidade e autorização estiverem pendentes. [SEO](SEO.md) · [Avaliação comercial](COMMERCIAL-READINESS.md) · [Checklist](LAUNCH-CHECKLIST.md)


## Homologação, configuração e publicação

A Etapa 12.1 valida a candidata com indexação desativada. A Etapa 12.2 depende de autorização explícita para configurar domínio e operação. A Etapa 12.3 depende de autorização de publicação. Aprovação de integração, ativação de indexação e monetização são decisões próprias. O plano da hospedagem, seus gatilhos e a proteção de preview só são confirmados com evidência do ambiente efetivo. [Matriz](LAUNCH-CHECKLIST.md) · [Decisões do proprietário](OWNER-PRELAUNCH.md)
