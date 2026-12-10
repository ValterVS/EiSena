# Etapa 11 · SEO, transparência e prontidão comercial

**Classificação proposta — APPROVED_WITH_RESERVATIONS.** O SEO está preparado para futura ativação deliberada. Os quatro textos institucionais foram revisados tecnicamente. A entrega preserva a desindexação padrão, as ferramentas locais e a CSP. A publicação depende de verificações de operação, da Caixa e de aprovação institucional e jurídica. A elegibilidade comercial permanece bloqueada. [Checklist atualizado](../LAUNCH-CHECKLIST.md)

## Ponto de partida e escopo

Em 09/12/2026, o checkout de `ValterVS/EiSena` em `/workspace/EiSena` estava limpo e o remoto foi consultado. A `main` estava em `ef7bc3b35e3c42cff946500cdc6800ec658f3a22`, com o PR #9 integrado. O PR #10 continuava aberto em rascunho para `main`, com Vercel SUCCESS e o SHA `d5630c45a5933d5d1231b20a25aae849b488d087`. A branch `feat/seo-and-launch-readiness` parte desse SHA e depende da revisão do PR #10. Cloud Linux com Node 24.22.3, npm 11.19.1 e Chromium 156. [PR #9](https://github.com/ValterVS/EiSena/pull/9) · [PR #10](https://github.com/ValterVS/EiSena/pull/10)

## SEO, conteúdo e privacidade

Os 12 caminhos públicos e a 404 têm título, descrição, idioma `pt-BR`, favicon e metadados sociais próprios. O padrão é `noindex, nofollow`. O robots permite a leitura do HTML sem anunciar um XML inexistente. Em produção autorizada, o manifesto gera URLs canônicas sem parâmetros e com barra final, sitemap e referências sociais absolutas. A simulação de preview negou ativação mesmo com chaves explicitamente habilitadas. A 404 ficou fora do sitemap e sempre desindexada. [Contratos, arquivos e configuração](../SEO.md) · [Inventário](../evidence/stage-11/inventario-metadados.json)

O PNG de 1200 × 630 foi desenhado com o trevo original e DM Sans local. Os cartões gerados por usuários continuam restritos ao fluxo do quiz. A marcação `WebSite` ou `WebApplication` foi adiada até existir origem pública e uso definido. [Imagem](../../public/brand/eisena-social.png) · [Amostras de HTML e sitemap](../evidence/stage-11/README.md#metadados-e-indexação)

| Página | Revisão entregue | Aprovação pendente |
| --- | --- | --- |
| Sobre | Explica as ferramentas, a personalização simbólica, a independência e a origem manual dos resultados comparados. | Aprovação institucional. Identificação pública do responsável depende de autorização. |
| Privacidade | Explica armazenamento, rascunhos, respostas em memória, downloads, compartilhamento e exclusão. Distingue operações da aplicação, navegador e provedor. | Revisão da minuta, dados técnicos, retenção, responsável e canal de contato efetivos. |
| Termos | Minuta com público adulto, estimativas, arquivos, disponibilidade e links para licenças de terceiros. | Revisão institucional e jurídica. Identificação e contato do responsável dependem de decisão. |
| Jogo responsável | Explica incerteza, limites pessoais, despesas essenciais, pausas e orientação para não perseguir perdas. | Aprovação institucional. Não foram incluídos contatos de apoio sem verificação. |

CSP do Astro, bootstrap do tema e `vercel.json` foram preservados. A verificação cobre referrer, 404 e política incorporada na compilação. X-Content-Type-Options, Permissions-Policy, proteção contra frames e demais cabeçalhos efetivos do provedor ainda precisam de inspeção. Nos documentos compilados examinados, nenhuma assinatura comercial conhecida apareceu. A auditoria de rede observou zero requisições externas nas 12 páginas e na 404 em navegação inicial. [Evidências](../evidence/stage-11/README.md)

## Fontes, hospedagem e viabilidade comercial

Foram consultadas fontes oficiais publicadas nos repositórios do Astro, Open Graph, Google (parser de robots.txt) e Vercel (CLI). Google Search Central, AdSense, políticas e restrições de publicadores, Caixa, ANPD, LGPD e os portais de documentação e painel da Vercel retornaram CONNECT 403. Isso bloqueou a verificação de conteúdo e de estado efetivo do host. A evidência externa de 08/12/2026 mantém universo de 01–60, seleção de 6–20 e R$ 6,00 como referência da combinação simples. Os valores do produto foram preservados. A vigência deverá ser revalidada antes de publicar. [Registro com URLs, resultados e datas](../evidence/stage-11/fontes.md)

A avaliação comercial identifica classificação de conteúdo de loterias, elegibilidade no Brasil, idade, restrições de inventário, privacidade, consentimento quando aplicável, personalização e riscos de rejeição. A documentação é a única preparação comercial. Publicidade, analytics e coleta nova permanecem ausentes. A incerteza de elegibilidade afeta somente monetização. [Avaliação comercial](../COMMERCIAL-READINESS.md)

O status do PR #10 confirma o gatilho existente de preview, sem comprovar que haja proteção ou acesso público. O Cloud não confirmou branch de produção, gatilhos efetivos, variáveis, domínio, HTTPS, cabeçalhos e 404 no host. A configuração operacional futura exige uma origem aprovada, domínio e HTTPS verificados, redirecionamentos coerentes, proteção de preview, ensaio de rollback e revisão dos textos. [Matriz e checklist](../LAUNCH-CHECKLIST.md)

## Validação e regressões

| Comando ou verificação | Resultado |
| --- | --- |
| `npm ci --cache /tmp/eisena-npm-cache` | 408 pacotes instalados, lockfile preservado. |
| `npm run check`, `npm run lint`, `npm run format:check` | Aprovados. Foi usado `ASTRO_TELEMETRY_DISABLED=1` porque o diretório de configuração pessoal do Astro não era gravável no Cloud. |
| `npm run test` | 151 testes aprovados em 9 arquivos, incluindo configuração inválida, domínio, preview, manifesto e exclusão da 404. |
| `npm run quiz:review:check` | Catálogo Markdown em sincronia. |
| `npm run build` | 12 rotas públicas e 404. Três cenários locais conferidos em 39 documentos. O único sitemap gerado foi o sintético, com XML analisado e 12 entradas. Aviso preexistente do Shiki/CSP, sem conteúdo Shiki exercitado. |
| `npm run test:e2e` | 68 testes aprovados em Chromium. Regressões de montagem, persistência, quiz e vetores, gerador, calculadora, grupo, conferência, PDF, PNG, tema, navegação, CSP e 404 preservadas. Compartilhamento foi simulado. |
| Axe, teclado, foco, texto a 200% e inspeção visual | Oito varreduras institucionais, sem violações reportadas, e reflow a 320 CSS px. Quatro capturas em desktop e mobile nos dois temas. Avaliação restrita aos cenários exercitados. |
| `npm audit --cache /tmp/eisena-npm-cache` e `git diff --check` | Zero vulnerabilidades reportadas e nenhuma falha de whitespace no diff. |

No desenvolvimento, corrigimos o tipo dos atributos de dimensão, o seletor do atalho de teclado e a perda de espaços antes dos links inline que apareceu na captura. Os testes de leitura verificam a redação produzida. Uma tentativa de escrever o build sintético no outro volume do Cloud falhou com `EXDEV`. A execução no mesmo volume resolveu o problema e a reprodução usa um diretório ignorado dentro do workspace. [Evidências](../evidence/stage-11/README.md)

## Desempenho

| Métrica representa a compilação local | Base da Etapa 10 | Etapa 11 |
| --- | ---: | ---: |
| Build total, bytes | 961.173 | 1.004.083 |
| Arquivos estáticos | 44 | 46 |
| JavaScript inicial da home, bytes gzip | 73.527 | 73.527 |
| JavaScript inicial do quiz, bytes gzip | 93.021 | 93.021 |
| JavaScript inicial de Privacidade, bytes gzip | 73.527 | 73.527 |

O build cresceu 42.910 bytes, incluindo 34.513 bytes da imagem social, o HTML atualizado e o robots. A imagem não é solicitada na navegação inicial. O número de requisições na home ficou em 12 na medição com cache frio. A imagem e os textos não introduziram JavaScript nem dependências.

Lighthouse 13.7.0, três rodadas por servidor, com perfil mobile simulado em Chromium headless. A mediana do LCP do quiz foi **3,31 s** no servidor estático Python e **2,11 s** no Astro Preview, com TBT de 0 ms nos dois. A meta de 2,5 s foi ultrapassada no servidor estático, em linha com a diferença registrada na Etapa 10. O título da primeira pergunta foi o elemento de LCP em cinco das seis rodadas. O sorteio das perguntas permaneceu ativo. O resultado indica uma diferença reproduzível entre ambientes locais, sem diagnóstico causal ou dado de produção. [Dados de rede](../evidence/stage-11/medicoes-e-requisicoes.json) · [Rodadas de LCP](../evidence/stage-11/lighthouse-quiz-mobile.json)

## Revisão e passagem de etapa

Para Windows, instale Node 24 e npm 11, faça checkout da branch e execute `npm ci`. Use `npm run dev` para leitura das páginas e `npm run build` seguido de `npm run preview` para o build padrão local. As suítes e a reprodução da ativação sintética estão nos guias. [Execução no Windows](../../README.md#executar-no-windows) · [Ensaio de SEO](../SEO.md#reproduzir-a-validação-local-no-windows)

A entrega está na branch `feat/seo-and-launch-readiness`, com PR em rascunho para `main` e dependência da revisão do PR #10. Os commits e as verificações do provedor ficam no próprio rascunho, que acompanha seu SHA a cada atualização. O trabalho não envolveu contratação, alteração administrativa, ativação comercial ou publicação intencional. Custo adicional **R$ 0**. [PR da entrega](https://github.com/ValterVS/EiSena/pulls?q=is%3Apr+head%3Afeat%2Fseo-and-launch-readiness)

Firefox, WebKit, Windows nativo, Safari e aparelhos físicos, leitores de tela, impressão e compartilhamento nativo em dispositivo seguem com cobertura pendente. Permanecem o risco residual de concorrência sem Web Locks, a compatibilidade com builds antigas e a aprovação editorial do catálogo. As próximas ações dependem da aprovação expressa do proprietário e da verificação operacional. A Etapa 12 ainda não foi iniciada. [Matriz atualizada](../LAUNCH-CHECKLIST.md)
