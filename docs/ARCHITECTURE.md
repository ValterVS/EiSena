# Arquitetura

## Escolha técnica

O proprietário aprovou **Astro com prioridade para páginas estáticas, TypeScript estrito e React nas ferramentas interativas**, com persistência local versionada e geração local de PDF e imagens. Use HTML pré-renderizado nas páginas editoriais e institucionais e hidrate apenas as ferramentas presentes em cada rota. Mantenha cada fluxo que compartilha estado, como montagem e calculadora, em uma única árvore interativa. A base usa CSS com tokens semânticos, Vitest para testes unitários, Playwright para integração no navegador e E2E, ESLint para análise estática e Prettier para formatação.

| Opção | Avaliação para o EiSena |
| --- | --- |
| Astro estático + React | Pré-renderização por rota, hidratação seletiva e publicação por CDN. Preserva SEO e portabilidade. A fronteira entre página estática e ferramenta exige disciplina de estado e hidratação. |
| Next.js + React, exportação estática | Pré-renderização, metadados e bom ecossistema. Exportação permite CDN, mas impõe limites às funções de servidor e traz convenções de runtime e roteamento com pouco retorno para o escopo inicial. Reavaliar se surgirem rotas dinâmicas verificadas ou necessidades de servidor. |
| Vite + React | Build simples e boa integração com testes. Uma SPA pura entrega pouca informação editorial no HTML inicial. Pré-renderizar rotas, produzir metadados por página e configurar fallback exigiriam escolhas e manutenção adicionais. |

HTML por página reduz dependência de JavaScript para indexação e leitura inicial. Todas as opções permitem testes e publicidade futura, sujeitos à medição e às políticas aplicáveis. A exportação usa módulos locais, carregados sob demanda, com as decisões registradas abaixo. A saída estática atende a hospedagem comercial sem vincular o produto a um provedor. Backend dedicado, autenticação obrigatória, bancos de dados, microsserviços, filas, workers permanentes e IA paga ficam fora da primeira versão.

## Fundação implementada

Astro gera HTML para 12 rotas e um documento 404 a partir de `src/pages/` e do catálogo em `src/config/routes.ts`. `src/layouts/` concentra idioma, metadados, fallback de tema, cabeçalho e rodapé. `src/components/` contém os elementos estáticos reutilizados. `src/features/theme/` contém a ilha React de aparência e `src/lib/` contém o adaptador versionado. Estilos e tokens ficam em `src/styles/`. `public/` distribui o trevo, a fonte DM Sans e sua licença. `tests/` reúne as verificações de unidade e navegador. `design/previews/` preserva o protótipo histórico.

A preferência visual é persistida em `eisena:preferences:appearance`, no formato `{ version: 1, value: "light" | "green" }`. O layout aplica a preferência antes da pintura e da hidratação, seguindo a mesma chave, versão e lista de valores da ilha. O adaptador valida formato e valores, tolera JSON inválido, armazenamento bloqueado e falhas de escrita. O tema claro é o fallback. O tema do protótipo usava chave e formato distintos.

Montagem manual, Meus jogos, calculadora, quiz, gerador, organização em grupo e conferência têm ilhas React por rota. O contador do cabeçalho é uma ilha pequena que compartilha a lista por um store externo. As quatro páginas institucionais têm conteúdo preliminar. A rota `/jogo-responsavel/` materializa a navegação de transparência e `/bolao/` representa o organizador.

## Montagem manual e despesas

`src/domain/` concentra validação, ordenação canônica, CRUD, custo, limite e formatação. `src/config/lottery-rules.ts` versiona a modalidade Mega-Sena e usa a evidência externa. Os valores são inteiros em centavos. O custo é C(n, 6) multiplicado pelo preço unitário, com recorrência multiplicativa em seis passos e sem enumerar subconjuntos. A lista deriva os custos e o total dos registros canônicos.

`eisena:games` guarda um envelope local de versão 1 com os registros e o limite opcional. Cada registro tem ID estável, dezenas ordenadas, origem, versão da regra, criação e, se houver, última edição. Dados corrompidos permanecem sem alteração quando a leitura, a validação ou a escrita falham. Um envelope incompatível, corrompido ou com registros inválidos deixa a lista indisponível e é preservado para recuperação. Os rascunhos ficam no armazenamento de sessão da aba, separados por nova combinação ou ID de edição. Cancelar a edição descarta seu rascunho compatível. Mudar de página ou tema mantém a seleção quando o navegador permite armazená-la. Envelopes de rascunho ou tema desconhecidos permanecem preservados.

O store compartilhado entre ilhas usa eventos `storage` e `pageshow`. Cada alteração relê o registro antes de gravá-lo. Quando Web Locks está disponível, as abas cooperantes serializam a leitura e a escrita. Jogos e grupo comparam o valor persistido antes de gravar e o verificam de novo após a escrita. Nos demais navegadores as operações compostas de `localStorage` ainda podem concorrer. Edição e exclusão conferem a versão do registro exibido, a limpeza confere a lista vista na confirmação e o limite informado é comparado ao valor observado quando a edição começou.

## Fronteiras e dados locais

- **Páginas e ferramentas** lidam com apresentação, semântica, estado de interação e feedback de erros. Regras, combinatória e normalização ficam em módulos puros testáveis.
- **Catálogo de perguntas** em módulos TypeScript versionados no repositório, com validação automatizada na suíte unitária. A ilha em `/quiz/` carrega o catálogo por importação dinâmica.
- **Persistência de jogos** usa o adaptador versionado descrito acima. Futuras versões precisam de migrações sequenciais, validadas antes da escrita. Um eventual aumento do volume ou necessidade de transações em navegadores sem Web Locks pode justificar IndexedDB. Compartilhamento entre dispositivos fica fora do lançamento.
- **Quiz** em memória por sessão para evitar retenção involuntária de respostas após deixar o fluxo. Processar e validar localmente. Compartilhamento e exportação recebem apenas dados derivados necessários para a saída, sem referências ao estado privado do quiz.
- **Valores** em centavos inteiros. Usar combinação oficial de preços verificada antes de escolher fórmula ou tabela. Quando a fonte confirmar equivalência combinatória, aplicar o multiplicador inteiro derivado de escolher o número mínimo de dezenas oficiais dentre as selecionadas. Limitar totais à faixa segura e formatar na apresentação com `Intl.NumberFormat` em pt-BR. Versionar regras e exibir divergências entre estimativa histórica e preço vigente sem atualização silenciosa.

## Catálogo do quiz

[`src/content/quiz/catalog.ts`](../src/content/quiz/catalog.ts) agrega 12 arquivos temáticos e expõe o `QuestionCatalog`. O registro de categorias define IDs e rótulos em pt-BR. Cada `QuizQuestion` vincula sua categoria ao enunciado, às opções e a `allowsCustomAnswer: true`. `QuizAnswer` distingue uma `option`, referenciada por `optionId`, de uma `custom`, representada pelo texto digitado. O identificador da pergunta deve acompanhar a resposta para resolver a opção na versão correta.

`CustomAnswerPolicy` centraliza rótulo, placeholder, orientação de privacidade, limite de 80 pontos de código, linha única e obrigatoriedade de texto não vazio. O limite preserva a experiência do protótipo aprovado. A validação editorial de textos duplicados opera apenas sobre o catálogo. A normalização da entrada e os limites estão na especificação do algoritmo.

Os IDs usam `<categoria>-NNN` para perguntas e `aNN` para alternativas, estas no escopo de uma pergunta. São literais permanentes, independentes da ordem e dos rótulos. Uma sessão futura deve poder identificar a edição exata do catálogo e resolver escolhas com os IDs dessa edição. O algoritmo v1 usa os IDs das opções. O rótulo fica na camada de apresentação.

| Mudança | Política a partir de `1.0.0` |
| --- | --- |
| Correção ortográfica, de exibição ou de ordem que preserve o significado | Incrementar a versão de correção e manter IDs. As revisões editoriais da linha `1.0.x` mantêm o marcador semântico da serialização. |
| Adição compatível | Incrementar a versão secundária se o contrato admitir a expansão. A edição 1 exige 12 categorias e dez perguntas por categoria, com cinco ou seis opções por pergunta. |
| Mudança de significado, remoção ou quebra do contrato | Incrementar a versão principal. Atribuir novo ID à pergunta ou opção afetada por mudança semântica. Aposentar IDs removidos definitivamente. |

Preservar os snapshots no histórico do Git e identificar a revisão exata ao distribuir versões. A galeria e o Markdown são gerados dessa fonte pelo script interno. A home e as outras ferramentas não carregam o catálogo. [Produto](PRODUCT.md#quiz-personalizado) · [Validação](QUALITY-STRATEGY.md#catálogo-do-quiz)

## Quiz determinístico

A rota estática `/quiz/` hidrata uma ilha React com o fluxo de perguntas e resultado. O domínio em `src/domain/quiz/` concentra a amostragem sem reposição, o contrato de sessão, a normalização, a serialização e a derivação. A API Web Crypto entra por uma interface de digest. O catálogo é carregado sob demanda e validado antes de abrir a sessão. [Especificação versionada](QUIZ-ALGORITHM.md)

A sessão usa memória da página. Avançar, voltar e alternar o tema preservam as respostas. Finalizar libera as respostas e conserva só as dezenas na tela. Reiniciar ou sair descarta a sessão. Recarregar abre seis novas perguntas, sem ler armazenamento de sessão. Voltar para uma página restaurada pelo cache mostra a sessão encerrada.

A ação **Adicionar à lista** usa o mesmo domínio, repositório, contador, atualização com Web Locks, regra de duplicidade e política de despesas da montagem. O envelope de armazenamento continua na versão 1. A nova aplicação aceita todos os registros manuais anteriores e admite, na mesma lista, registros com `origin: "quiz"` e `quizAlgorithmVersion: "eisena-quiz-v1"`. A origem indica como a combinação foi criada e permanece em uma edição posterior, acompanhada de `updatedAt`. A leitura em uma build anterior à Etapa 05 fica indisponível se a lista contiver um registro de quiz, conforme o comportamento de preservação do validador antigo.

## Exportação, imagens e privacidade

Em **Meus jogos**, `buildGameDocument` valida os registros pela regra vigente do domínio e copia campos permitidos para um instantâneo. O módulo `render-pdf` usa pdf-lib sob demanda, texto vetorial em Helvetica Base 14 com WinAnsi, trevo local, papel branco e colunas de estimativa. A página A4 repete cabeçalho, referência de regra, total, avisos e numeração. Cada registro ocupa uma linha de tabela indivisível, com até duas linhas de dezenas. O gerador não escreve no armazenamento.

**Criar cartão** recebe só as seis dezenas do resultado. O módulo `render-card`, carregado sob demanda, usa Canvas com o trevo e a DM Sans locais. São duas composições fixas, quadrada e vertical. O PNG da prévia dá origem ao download e ao `File` do Web Share, pronto antes do clique para preservar a ativação do usuário. Object URLs da prévia são revogados ao trocar a configuração ou fechar. URLs de download expiram após o navegador iniciar a leitura. As alternativas são download, compartilhamento textual quando aceito e seleção manual de resumo quando a cópia automática falha.

A camada de exportação lê instantâneos e produz arquivos ou textos em memória. As ferramentas não registram os arquivos nem os IDs da sessão. O compartilhamento entrega o arquivo ou texto ao destino escolhido no sistema. [Relatório técnico](reports/stage-06-export-and-sharing.md)

Servir por HTTPS em produção. Renderizar texto por APIs seguras de template, validar dados em cada fronteira e usar CSP compatível com a hospedagem para limitar origens de scripts e conexões. Evitar segredos em código, bundles ou estado local. Respostas livres ficam fora de logs, URLs, Google Analytics, AdSense, outras plataformas de rastreamento e APIs de IA. Avaliar scripts de terceiros antes de abrir novas origens. O quiz e os jogos devem continuar funcionando sem scripts comerciais. A futura configuração publicitária deve permitir desabilitar tudo, reservar espaço para evitar deslocamentos e aplicar consentimento conforme orientação jurídica e política vigente. Evitar publicidade em contextos com texto privado.

## Ferramentas complementares

`/gerador/` usa o intervalo e a quantidade mínima da regra existente. A amostragem local lê `crypto.getRandomValues`, rejeita a cauda de módulo e retira das opções cada dezena escolhida. A inclusão usa o mesmo store e o envelope v1 de `eisena:games`, agora com origem `random`. Registros manuais e do quiz, limites e edição continuam compatíveis. Builds anteriores à Etapa 07 não leem uma lista que já contenha `random`. O validador antigo preserva o conteúdo incompatível.

`/bolao/` usa `eisena:local-group` com envelope v1 para uma organização. Cada item guarda ID de origem, dezenas e versão da regra. O instantâneo conserva a escolha e a estimativa quando o registro de Meus jogos é editado ou excluído. A interface indica divergências e permite atualizar explicitamente um item ou retirar a cópia. Salvar ou remover relê o envelope, recusa origem de dados desconhecida e usa Web Locks se disponível. Remover guarda o valor nulo no envelope e mantém os jogos. A função de divisão usa quociente e resto em centavos inteiros, sem vincular parcelas a pessoas.

`/resultados/` valida seis inteiros distintos e guarda a entrada só durante o uso da página. A comparação é a interseção com cada registro validado de Meus jogos. A saída identifica a origem manual e mostra coincidências. A consulta externa segue indisponível no Cloud. [Relatório das ferramentas](reports/stage-07-complementary-tools.md)

## Regras oficiais e serviços futuros

Planejar catálogo de modalidade com ID de versão, vigência, fontes oficiais, data da consulta, faixa e quantidades permitidas, composição de custo e probabilidades. Registrar concursos separadamente com número, calendário, horários com fuso, resultados, atualização e fonte. Versionar os campos de bolão oficial quando forem necessários para conteúdo explicativo. Versionar correções e manter o histórico para estimativas existentes. Se uma regra estiver sem verificação ou com vigência incerta, suspender estimativas dependentes e informar o estado. Na conferência, tratar dado ausente, antigo ou inconsistente sem deduzir o resultado. Integração futura exige validar termos, estabilidade do acesso, origem, cache e política de atualização.

| Fonte primária candidata | Evidência em 08/12/2026 |
| --- | --- |
| [Portal Loterias Caixa — Mega-Sena](https://loterias.caixa.gov.br/Paginas/Mega-Sena.aspx) | O responsável externo pela avaliação registrou 01–60, seleção de 6–20, R$ 6,00 na simples e R$ 232.560,00 na seleção máxima. A consulta separada pelo Codex Cloud foi bloqueada com 403 no túnel do proxy. |
| [Endpoint Mega-Sena no domínio Caixa](https://servicebus2.caixa.gov.br/portaldeloterias/api/megasena) | Candidato para resultado e identificação do concurso, pendente de verificação de resposta, suporte e termos. O túnel devolveu 403. |
| [Portal institucional da Caixa](https://www.caixa.gov.br/) | Ponto de partida complementar para regulamento e comunicados. O túnel devolveu 403. |

A evidência externa de 08/12/2026 está centralizada e versionada em [lottery-evidence.ts](../src/config/lottery-evidence.ts), sem consumo pela interface. A montagem e a calculadora usam esses limites e o valor unitário como estimativa, identificados por uma configuração de regra. A vigência deve ser revista se a fonte for atualizada. Probabilidades, prazos, horários, bolões e dados de concursos seguem pendentes de confirmação. Antes de implementar as funcionalidades dependentes ou publicar conteúdo oficial, consultar as páginas ou documentos vigentes, registrar evidência e data em horário de Brasília e reconciliar fontes divergentes. Manter o bloqueio restrito às funcionalidades que exigem os dados.

Um backend pode se justificar para atualização centralizada verificável, cache com histórico de concursos, sincronização voluntária ou suporte que exija dados pessoais. Avaliar cada necessidade com custo, ameaças, retenção e conformidade antes de adotar. CDN estática e módulos no cliente atendem ao escopo inicial.

## SEO e distribuição

Pré-renderizar HTML semântico com URLs estáveis e descritivas. Propostas: `/montar-jogos/`, `/quiz/`, `/mega-da-virada/` e páginas próprias para informações institucionais. Gerar título e descrição únicos, canonical absoluto, Open Graph e imagens sociais editoriais. Gerar sitemap só com páginas públicas canônicas e revisar robots.txt conforme o ambiente. Na preparação, impedir indexação de ambiente privado por controle de acesso e diretivas apropriadas. Atualizar conteúdo sazonal com indicação de edição e fontes. Manter navegação original e direta. Conteúdo em massa, repetição, densidade artificial de termos, promessas de previsão e dados inventados ficam fora da estratégia. Domínio, distribuição oficial e pedidos de indexação dependem da Etapa 12.

A fundação tem títulos e descrições por página, favicon, Open Graph básico e diretiva `noindex, nofollow`. A URL canônica será emitida quando houver um domínio configurado em Astro.

## Proteções do build e operação

O Astro gera CSP com hashes de scripts e estilos. A inicialização do tema é um script estático calculado no build, executado após a política e antes do conteúdo principal. URLs Blob são permitidas para prévias geradas localmente. O arquivo `vercel.json` prepara cabeçalhos HTTP e o Astro mantém metadados de não indexação. [Modelo de ameaças](reports/stage-10-threat-model.md) · [Procedimento de recuperação](ROLLBACK.md)
