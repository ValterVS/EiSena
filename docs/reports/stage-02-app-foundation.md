# Relatório da Etapa 02 · Fundação da aplicação

## 1. Resumo executivo

A aplicação Astro estática tem página inicial, 11 rotas adicionais, layout compartilhado e os dois temas aprovados. Ferramentas de negócio têm estados explícitos de preparação. A entrega está em revisão no GitHub.

## 2. Estado inicial do ambiente

O checkout `/workspace/EiSena` correspondia a `ValterVS/EiSena`. A árvore inicial estava limpa em `design/visual-identity`, HEAD `6c6fbac`, com documentação e protótipos anteriores presentes.

## 3. Estado do PR anterior

O PR #1 já estava integrado à `main` remota no commit `8add1ab`. A branch `feat/app-foundation` partiu dessa revisão, que contém os commits aprovados das etapas anteriores. [PR #1](https://github.com/ValterVS/EiSena/pull/1)

## 4. Stack e versões

| Ferramenta | Versão verificada |
| --- | --- |
| Node.js e npm | 24.22.3 e 11.19.1 |
| Astro e integração React | 7.4.14 e 7.1.9 |
| React e React DOM | 19.3.1 |
| TypeScript e Astro Check | 6.0.3 e 0.9.12 |
| ESLint, plugin Astro e typescript-eslint | 10.16.0, 3.2.3 e 8.75.0 |
| Prettier e plugin Astro | 3.10.2 e 1.1.2 |
| Vitest, Playwright e axe para Playwright | 5.1.2, 1.65.2 e 4.14.1 |
| Chromium usado nos testes | 156.0.8078.79 |

Requisitos de Node e npm estão em `package.json`, com referência da versão de Node em `.nvmrc`. A documentação oficial foi consultada nos repositórios de documentação do Astro e do Playwright antes da instalação. [Astro](https://raw.githubusercontent.com/withastro/docs/main/src/content/docs/en/install-and-setup.mdx) · [React no Astro](https://raw.githubusercontent.com/withastro/docs/main/src/content/docs/en/guides/integrations-guide/react.mdx) · [Playwright](https://raw.githubusercontent.com/microsoft/playwright/main/docs/src/test-webserver-js.md)

## 5. Arquitetura

Saída estática do Astro e TypeScript estrito. O único componente React hidratado é o alternador de tema. Conteúdo, cards, navegação e páginas estruturais são renderizados no build. [Arquitetura](../ARCHITECTURE.md#fundação-implementada)

## 6. Estrutura de arquivos

`src/pages` contém a home e a rota estática gerada pelo catálogo em `src/config`. `src/layouts` contém o layout, `src/components` contém elementos compartilhados e `src/styles` contém tokens e estilos. `src/features/theme` e `src/lib` contêm a preferência e a persistência. `public` distribui trevo e fonte licenciada. `tests` contém unidade e navegador. A galeria anterior permanece em `design/previews`.

## 7. Componentes fundamentais

Marca, ícones, cabeçalho, rodapé, alternador, card de ferramenta, aviso e estado vazio. O layout fornece container, metadados, link para pular navegação e landmarks. Campos, dezenas e progresso serão incorporados quando seus fluxos precisarem deles.

## 8. Página inicial e rotas

A inicial dá acesso direto a quiz, montagem e gerador, seguidos de calculadora, bolão e conferência. O cabeçalho leva a Meus jogos, com estado vazio e contador reservado até existir armazenamento correspondente. O rodapé leva a Sobre, Privacidade, Termos e Transparência e jogo responsável. Todas as ferramentas futuras estão identificadas como em preparação. A estrutura de SEO inclui títulos, descrições, Open Graph, favicon e `noindex, nofollow`. URLs canônicas dependem da configuração de domínio.

## 9. Temas

O claro é o padrão e o verde é opcional. O botão comunica o estado via `aria-pressed`. A preferência é lida no cabeçalho do documento antes da pintura, inclusive quando o módulo React não carrega. A troca altera um atributo do documento e preserva a página corrente.

## 10. Correções visuais

A aplicação preserva DM Sans, o trevo e os cards da direção aprovada. Cabeçalho, conteúdo e rodapé compartilham o canvas em ambos os temas. O verde conserva texto escuro no canvas e superfícies brancas nas ferramentas. A introdução e o rodapé estão centralizados, com leitura interna alinhada. [Design system](../DESIGN-SYSTEM.md#aplicação-da-etapa-02)

## 11. Responsividade

Verificadas, em ambos os temas, as larguras 320, 360, 390, 430, 768, 1024, 1440, 1920, 2560 e 3440 px. A largura útil permanece centralizada e limitada a 1040 CSS px com fonte-base padrão. Não houve rolagem horizontal nessas verificações.

## 12. Acessibilidade

HTML em pt-BR, hierarquia de títulos, navegação por teclado, foco visível, atalho para conteúdo, nomes acessíveis, alvos de 44 px e movimento reduzido. O axe não encontrou violações em quatro rotas por tema. Uma falha de reflow a 200% no ensaio inicial foi corrigida e o cenário passou nos dois temas. Auditoria integral com leitores de tela e outros navegadores continua pendente.

## 13. Desempenho

O build gera 12 páginas e 19 arquivos, somando 379.385 bytes de conteúdo, cerca de 370,5 KiB. Os três módulos JavaScript da ilha React somam 222.163 bytes brutos e 69.723 bytes com gzip aplicado individualmente. CSS soma 6.937 bytes brutos e 2.194 com gzip. A DM Sans local tem 36.932 bytes. A navegação ensaiada não fez requisições externas. As medidas são tamanhos de arquivos do build, sem presumir compressão do servidor ou Core Web Vitals de usuários reais.

## 14. Persistência local

O armazenamento usa `eisena:preferences:appearance` com envelope JSON versão 1. Valida a versão e os valores `light` ou `green`, retorna ao claro com conteúdo inválido e informa falha de escrita. Não armazena jogos, quiz ou dados pessoais nesta etapa.

## 15. Dependências e segurança

Instalação reproduzida com `npm ci` e lockfile. A consulta `npm audit --json` reportou zero vulnerabilidades na execução. A aplicação não inclui credenciais, rastreadores ou dependências de serviços externos nas páginas. O cache npm foi direcionado a `/tmp` no Cloud e a telemetria de CLI do Astro foi desabilitada via variável oficial, pois o diretório de configuração padrão estava indisponível.

## 16. Regras oficiais e pendências

A avaliação externa de 08/12/2026 informou universo 01–60, seleção de 6 a 20 dezenas, R$ 6,00 na aposta simples e R$ 232.560,00 na máxima. O Cloud recebeu HTTP 403 no túnel do proxy ao consultar a Caixa e não verificou diretamente os valores. A evidência está centralizada e desacoplada de regras executáveis. Concurso, datas, horários e condições de bolões permanecem pendentes. [Registro versionado](../../src/config/lottery-evidence.ts) · [Portal Loterias Caixa](https://loterias.caixa.gov.br/Paginas/Mega-Sena.aspx)

## 17. Testes e execução

`npm ci`, `npm run check`, `npm run lint`, `npm run format:check` e `npm run build` passaram. Vitest passou em 11 testes. Playwright passou em 9 testes sobre `astro preview`, incluindo navegação, resposta das 12 páginas, leitura sem JavaScript, fallback de tema, teclado e verificações nas duas aparências. O servidor `npm run dev` foi exercitado com requisições à home e a Meus jogos. `git diff --check` foi executado.

## 18. Evidências

Doze capturas reais de Chromium mostram início mobile, desktop e ultrawide, foco, Meus jogos vazio e a rota provisória do quiz. A comparação com o protótipo confirmou a direção aprovada e as mudanças intencionais de fundo e centralização. [Capturas](../evidence/stage-02/README.md) · [Protótipo anterior](../evidence/stage-01-2/README.md)

## 19. Windows

O README contém comandos de clonagem, seleção da branch, instalação, desenvolvimento, verificação de tipos, lint, formatação, testes, instalação do navegador, build e preview. Os comandos foram validados no ambiente Linux do Cloud. A execução nativa no Windows fica para a revisão local. [Instruções](../../README.md#executar-no-windows)

## 20. Commits

- `bb7b7b1` · `feat: build static app foundation`
- `docs: record app foundation validation` · commit que registra este relatório e as capturas.

## 21. Estado final do Git

A entrega fica em `feat/app-foundation`. A árvore local foi verificada após o versionamento. Os commits do PR #1 permanecem ancestrais da branch.

## 22. GitHub

O PR de revisão parte de `feat/app-foundation` e aponta para `main`. A etapa visual já estava integrada, de modo que o novo PR não depende de merge adicional. O estado remoto e o SHA final foram confirmados na entrega. [PR #2](https://github.com/ValterVS/EiSena/pull/2)

## 23. Custos

R$ 0 de custo adicional. Nenhum serviço foi contratado e a aplicação permanece sem publicação em produção.

## 24. Riscos e ressalvas

Auditoria integral de acessibilidade, execução direta no Windows e conferência de regras oficiais pelo Cloud seguem pendentes. Os fluxos de negócio continuam provisórios. A hospedagem, o domínio, as políticas revisadas e os dados de concurso serão tratados em suas respectivas etapas.

## 25. Classificação proposta

**APPROVED_WITH_RESERVATIONS**, sujeita à revisão do proprietário, com as ressalvas de acessibilidade, Windows e verificação oficial descritas acima.

## 26. Preparação para a Etapa 03

Após autorização, implementar montagem, gerenciamento de combinações e cálculo usando as rotas estruturais, tokens e configuração versionada. Verificar a vigência dos dados oficiais aplicáveis e desenvolver a persistência de jogos apenas nessa etapa.
