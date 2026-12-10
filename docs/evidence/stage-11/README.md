# Evidências da Etapa 11

Validação local em 09/12/2026 com Node 24.22.3, npm 11.19.1, Astro 7.4.14, Playwright 1.65.2 e Chromium 156. As referências `audit.example.org` aparecem somente nos testes, nos exemplos e nos artefatos sintéticos desta pasta. Os arquivos desta pasta ficam fora do build da aplicação.

## Metadados e indexação

- [Inventário gerado](inventario-metadados.json) de 39 documentos distribuídos em três compilações de 13 HTML. Examina títulos, descrições, idioma, indexação, canonical, Open Graph, card social, favicon e referrer.
- Trechos HTML gerados da [home padrão](head-padrao-index.html.txt), de [Meus jogos com a origem sintética](head-producao-sintetica-meus-jogos.html.txt) e da [404 no mesmo build](head-producao-sintetica-404.html.txt).
- Robots do [build padrão](robots-padrao.txt), do [preview simulado](robots-preview-simulado.txt) e da [produção sintética](robots-producao-sintetica.txt). O preview recebeu as três chaves que ativariam indexação se a Vercel declarasse produção. Permaneceu desindexado.
- [Sitemap sintético](sitemap-sintetico.xml) validado por parser XML independente, com 12 entradas e a mesma origem das canônicas. Ausente nos outros dois builds. [Configuração e reprodução no Windows](../../SEO.md#reproduzir-a-validação-local-no-windows)
- [Imagem social original](../../../public/brand/eisena-social.png), PNG local de 1200 × 630. Conferidos dimensões e arquivo e feita inspeção visual.

## Páginas institucionais e testes

| Página | Captura |
| --- | --- |
| Sobre | [Desktop no tema claro](capturas/sobre-light.png) |
| Privacidade | [Desktop no tema verde](capturas/privacidade-green.png) |
| Termos | [Mobile no tema claro](capturas/termos-light.png) |
| Jogo responsável | [Mobile no tema verde](capturas/jogo-responsavel-green.png) |

151 testes unitários e 68 de navegador aprovados. O axe foi executado nas quatro páginas institucionais nos dois temas sem violações reportadas. Os testes também fizeram reflow a 320 CSS px com texto ampliado a 200%, foco, navegação por teclado, links no conteúdo e verificação da 404. Para atualizar as capturas, aponte `EISENA_SEO_EVIDENCE_DIR` para o diretório pretendido e execute `npm run test:e2e -- tests/e2e/seo.spec.ts`.

## Rede, desempenho e fontes

- [Medidas e requisições](medicoes-e-requisicoes.json), com contextos novos por rota, espera até ocioso, bytes dos módulos gzip calculados localmente, número de ilhas e requisições de cada documento, inclusive a 404. A observação cobre a navegação inicial, sem acionar links externos ou compartilhamento.
- [Lighthouse mobile no quiz](lighthouse-quiz-mobile.json), três execuções por servidor local. Modo simulado, navegador headless, sem medidas de produção.
- [Registro das fontes](fontes.md), com data, usos e bloqueios de leitura.
- [Relatório de validação](../../reports/stage-11-seo-and-commercial-readiness.md#validação-e-regressões), com comandos, falhas corrigidas e limitações.
