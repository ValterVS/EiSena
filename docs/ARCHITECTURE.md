# Arquitetura

## Escolha técnica

O proprietário aprovou **Astro com prioridade para páginas estáticas, TypeScript estrito e React nas ferramentas interativas**, com persistência local versionada e geração local de PDF e imagens. Use HTML pré-renderizado nas páginas editoriais e institucionais e hidrate apenas as ferramentas presentes em cada rota. Mantenha cada fluxo que compartilha estado, como montagem e calculadora, em uma única árvore interativa. A base usa CSS com tokens semânticos, Vitest para testes unitários, Playwright para integração no navegador e E2E, ESLint para análise estática e Prettier para formatação.

| Opção | Avaliação para o EiSena |
| --- | --- |
| Astro estático + React | Pré-renderização por rota, hidratação seletiva e publicação por CDN. Preserva SEO e portabilidade. A fronteira entre página estática e ferramenta exige disciplina de estado e hidratação. |
| Next.js + React, exportação estática | Pré-renderização, metadados e bom ecossistema. Exportação permite CDN, mas impõe limites às funções de servidor e traz convenções de runtime e roteamento com pouco retorno para o escopo inicial. Reavaliar se surgirem rotas dinâmicas verificadas ou necessidades de servidor. |
| Vite + React | Build simples e boa integração com testes. Uma SPA pura entrega pouca informação editorial no HTML inicial. Pré-renderizar rotas, produzir metadados por página e configurar fallback exigiriam escolhas e manutenção adicionais. |

HTML por página reduz dependência de JavaScript para indexação e leitura inicial. Todas as opções permitem testes e publicidade futura, sujeitos à medição e às políticas aplicáveis. A decisão de biblioteca de PDF, geração de imagem e eventual ferramenta de CSS será guiada por provas de tamanho, compatibilidade e acessibilidade. A saída estática atende a hospedagem comercial sem vincular o produto a um provedor. Backend dedicado, autenticação obrigatória, bancos de dados, microsserviços, filas, workers permanentes e IA paga ficam fora da primeira versão.

## Fundação implementada

Astro gera HTML para 12 rotas a partir de `src/pages/` e do catálogo em `src/config/routes.ts`. `src/layouts/` concentra idioma, metadados, fallback de tema, cabeçalho e rodapé. `src/components/` contém os elementos estáticos reutilizados. `src/features/theme/` contém a ilha React de aparência e `src/lib/` contém o adaptador versionado. Estilos e tokens ficam em `src/styles/`. `public/` distribui o trevo, a fonte DM Sans e sua licença. `tests/` reúne as verificações de unidade e navegador. `design/previews/` preserva o protótipo histórico.

A preferência visual é persistida em `eisena:preferences:appearance`, no formato `{ version: 1, value: "light" | "green" }`. O layout aplica a preferência antes da pintura e da hidratação, seguindo a mesma chave, versão e lista de valores da ilha. O adaptador valida formato e valores, tolera JSON inválido, armazenamento bloqueado e falhas de escrita. O tema claro é o fallback. O tema do protótipo usava chave e formato distintos.

Montagem manual, Meus jogos e calculadora têm ilhas React por rota. O contador do cabeçalho é uma ilha pequena que compartilha a lista por um store externo. As demais ferramentas têm estados de preparação. As quatro páginas institucionais têm conteúdo preliminar. A rota `/jogo-responsavel/` materializa a navegação de transparência e `/bolao/` representa o organizador.

## Montagem manual e despesas

`src/domain/` concentra validação, ordenação canônica, CRUD, custo, limite e formatação. `src/config/lottery-rules.ts` versiona a modalidade Mega-Sena e usa a evidência externa. Os valores são inteiros em centavos. O custo é C(n, 6) multiplicado pelo preço unitário, com recorrência multiplicativa em seis passos e sem enumerar subconjuntos. A lista deriva os custos e o total dos registros canônicos.

`eisena:games` guarda um envelope local de versão 1 com os registros e o limite opcional. Cada registro tem ID estável, dezenas ordenadas, origem, versão da regra, criação e, se houver, última edição. Dados corrompidos permanecem sem alteração quando a leitura, a validação ou a escrita falham. Um envelope incompatível, corrompido ou com registros inválidos deixa a lista indisponível e é preservado para recuperação. Os rascunhos ficam no armazenamento de sessão da aba, separados por nova combinação ou ID de edição. Cancelar a edição descarta seu rascunho; mudar de página ou tema mantém a seleção quando o navegador permite armazená-la.

O store compartilhado entre ilhas usa eventos `storage` e `pageshow`. Cada alteração relê o registro antes de gravá-lo. Quando Web Locks está disponível, as abas cooperantes serializam a leitura e a escrita. Nos demais navegadores a verificação reduz conflitos, mas gravações simultâneas de `localStorage` podem concorrer. Edição e exclusão conferem a versão do registro exibido, e a limpeza confere toda a lista vista na confirmação.

## Fronteiras e dados locais

- **Páginas e ferramentas** lidam com apresentação, semântica, estado de interação e feedback de erros. Regras, combinatória e normalização ficam em módulos puros testáveis.
- **Catálogo de perguntas** em módulos TypeScript versionados no repositório, com validação automatizada na suíte unitária. O carregamento pertence ao futuro fluxo do quiz.
- **Persistência de jogos** usa o adaptador versionado descrito acima. Futuras versões precisam de migrações sequenciais, validadas antes da escrita. Um eventual aumento do volume ou necessidade de transações em navegadores sem Web Locks pode justificar IndexedDB. Compartilhamento entre dispositivos fica fora do lançamento.
- **Quiz** em memória por sessão para evitar retenção involuntária de respostas após deixar o fluxo. Processar e validar localmente. Compartilhamento e exportação recebem apenas dados derivados necessários para a saída, sem referências ao estado privado do quiz.
- **Valores** em centavos inteiros. Usar combinação oficial de preços verificada antes de escolher fórmula ou tabela. Quando a fonte confirmar equivalência combinatória, aplicar o multiplicador inteiro derivado de escolher o número mínimo de dezenas oficiais dentre as selecionadas. Limitar totais à faixa segura e formatar na apresentação com `Intl.NumberFormat` em pt-BR. Versionar regras e exibir divergências entre estimativa histórica e preço vigente sem atualização silenciosa.

## Catálogo do quiz

[`src/content/quiz/catalog.ts`](../src/content/quiz/catalog.ts) agrega 12 arquivos temáticos e expõe o `QuestionCatalog`. O registro de categorias define IDs e rótulos em pt-BR. Cada `QuizQuestion` vincula sua categoria ao enunciado, às opções e a `allowsCustomAnswer: true`. `QuizAnswer` distingue uma `option`, referenciada por `optionId`, de uma `custom`, representada pelo texto digitado. O identificador da pergunta deve acompanhar a resposta para resolver a opção na versão correta.

`CustomAnswerPolicy` centraliza rótulo, placeholder, orientação de privacidade, limite de 80 pontos de código, linha única e obrigatoriedade de texto não vazio. O limite preserva a experiência do protótipo aprovado. A validação editorial de textos duplicados opera apenas sobre o catálogo. A normalização da entrada e o limite bruto pertencem ao contrato futuro abaixo.

Os IDs usam `<categoria>-NNN` para perguntas e `aNN` para alternativas, estas no escopo de uma pergunta. São literais permanentes, independentes da ordem e dos rótulos. Uma sessão futura deve poder identificar a edição exata do catálogo e resolver escolhas com os IDs dessa edição. Caso o algoritmo use texto canônico de opções conforme a proposta abaixo, a edição da sessão determina qual texto é resolvido.

| Mudança | Política a partir de `1.0.0` |
| --- | --- |
| Correção ortográfica, de exibição ou de ordem que preserve o significado | Incrementar a versão de correção e manter IDs. Preservar o texto canônico histórico caso ele seja usado para derivação. |
| Adição compatível | Incrementar a versão secundária se o contrato admitir a expansão. A edição 1 exige 12 categorias e dez perguntas por categoria, com cinco ou seis opções por pergunta. |
| Mudança de significado, remoção ou quebra do contrato | Incrementar a versão principal. Atribuir novo ID à pergunta ou opção afetada por mudança semântica. Aposentar IDs removidos definitivamente. |

Preservar os snapshots no histórico do Git e identificar a revisão exata ao distribuir versões. A galeria e o Markdown são gerados dessa fonte pelo script interno. A aplicação atual não carrega o catálogo. [Produto](PRODUCT.md#quiz-personalizado) · [Validação](QUALITY-STRATEGY.md#catálogo-do-quiz)

## Quiz determinístico

### Seleção independente de perguntas

Proposta inicial: escolher seis categorias elegíveis distintas e, dentro de cada uma, sortear uma pergunta. Embaralhar as seis selecionadas e fixá-las até o fim da sessão. Amostragem sem reposição, com inteiros sem viés de módulo produzidos a partir de `crypto.getRandomValues`. Instrumentar testes com fonte injetável. O catálogo deve ter pelo menos seis categorias não vazias e revisão editorial de redundância entre elas. A igualdade de chance entre categorias é a meta deste mecanismo. Categorias de tamanhos diferentes implicam probabilidades por pergunta diferentes, a avaliar editorialmente. Uma sessão nova volta a sortear, admitindo coincidências. Alternativas predefinidas ou personalizadas só influenciam a etapa seguinte.

### Contrato da versão inicial proposta

1. Validar seis pares com IDs distintos presentes no catálogo. Usar o texto canônico imutável da alternativa, ou o texto livre digitado, como entrada do mesmo processo. IDs de perguntas seguem alfabeto ASCII controlado. Impor teto de 240 unidades UTF-16 na entrada bruta e máximo de 80 pontos de código após normalização, rejeitando resultado vazio, sequências Unicode malformadas e controles que não sejam espaços em branco. Mensagens devem indicar como corrigir. Revalidar antes da derivação.
2. Normalizar por NFKC, converter maiúsculas para minúsculas com regra Unicode independente de localidade (`toLowerCase`), normalizar por NFKC novamente, reduzir sequências da classe Unicode `White_Space` a um espaço ASCII e remover espaços ASCII das pontas. Acentos e pontuação significativos são preservados, observadas as equivalências de compatibilidade do NFKC. Fixar esta convenção e documentar mudanças de comportamento Unicode com vetores de compatibilidade.
3. Ordenar os pares por ID com comparação ordinal ASCII e serializar como JSON compacto em UTF-8, com arrays posicionais e sem campos opcionais. O envelope proposto contém marcador de domínio `eisena.quiz`, versão do algoritmo, ID imutável do catálogo, ID da configuração da faixa e lista de pares. A compatibilidade de uma correção editorial depende de preservar as entradas canônicas da edição histórica, inclusive o ID resolvido para derivação. Separação estrutural e escape do JSON evitam ambiguidades por concatenação.
4. Obter a semente por SHA-256 do envelope. Expandir em blocos com SHA-256 de prefixo de domínio fixo em ASCII, separador de um byte, semente de 32 bytes e contador de 64 bits big-endian começando em zero. Ler cada bloco como oito inteiros sem sinal de 32 bits big-endian. Em cada escolha de intervalo de tamanho `m`, rejeitar valores a partir de `floor(2^32 / m) × m`. Nos demais, usar o resto por `m`. Isso evita o viés do módulo simples para intervalos não divisores.
5. Aplicar Fisher–Yates parcial, escolhendo e removendo da parte disponível uma dezena por iteração até completar seis, e ordenar o resultado numericamente. A faixa é a configuração oficial verificada e versionada. Tratar indisponibilidade de Web Crypto com erro claro e caminho de retorno ao fluxo. Entrada, versões e faixa são as únicas dependências do cálculo.

Com a mesma versão, catálogo, faixa e pares canônicos, o resultado é igual mesmo se a ordem das perguntas ou alternativas mudar ou se uma alternativa equivalente for digitada em texto livre. Mudanças de versão podem mudar a saída. A combinação e seus identificadores de versão permitem interpretar resultados antigos sem guardar respostas pessoais. O hash é parte da derivação recreativa. Colisões no espaço das combinações são possíveis e nenhuma combinação possui vantagem por ter vindo do quiz.

## Exportação, imagens e privacidade

Gerar PDF no navegador e carregar a biblioteca somente ao exportar. Capturar um instantâneo dos jogos e regras antes de renderizar. Usar texto pesquisável, fontes com glifos pt-BR, margens A4, cabeçalhos repetidos, numeração, linhas sem cortes e resumo com aviso explícito. Testar lotes pequenos e grandes para estabelecer limite operacional e mensagem em caso de erro. Gerar imagem localmente com fontes e elementos da marca, em resoluções adequadas para quadrado e Stories. Manter texto e compartilhamento alternativos acessíveis. Evitar HTML arbitrário, imagens remotas e referências externas em PDF e cartão.

Servir por HTTPS em produção. Renderizar texto por APIs seguras de template, validar dados em cada fronteira e usar CSP compatível com a hospedagem para limitar origens de scripts e conexões. Evitar segredos em código, bundles ou estado local. Respostas livres ficam fora de logs, URLs, Google Analytics, AdSense, outras plataformas de rastreamento e APIs de IA. Avaliar scripts de terceiros antes de abrir novas origens. O quiz e os jogos devem continuar funcionando sem scripts comerciais. A futura configuração publicitária deve permitir desabilitar tudo, reservar espaço para evitar deslocamentos e aplicar consentimento conforme orientação jurídica e política vigente. Evitar publicidade em contextos com texto privado.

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
