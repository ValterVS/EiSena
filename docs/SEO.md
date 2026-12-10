# SEO e indexação

O Astro gera HTML pré-renderizado. [routes.ts](../src/config/routes.ts) lista as 12 rotas públicas e define o título e a descrição de cada documento, inclusive a descrição da home para apresentar o site. [seo.ts](../src/config/seo.ts) centraliza idioma, marca, imagem e política de indexação. [BaseLayout.astro](../src/layouts/BaseLayout.astro) emite esses metadados com favicon e links internos existentes. A [imagem institucional](../public/brand/eisena-social.png) usa o trevo do projeto e DM Sans, em 1200 × 630. Ela é independente dos cartões que o quiz gera no navegador.

| Cenário de compilação | HTML | Arquivos e referências |
| --- | --- | --- |
| Desenvolvimento, build padrão, preview ou configuração incompleta | `noindex, nofollow` | `robots.txt` permite que o robô leia o HTML. Canonical, URLs sociais absolutas e sitemap ficam ausentes. |
| Produção autorizada | `index, follow` nas 12 rotas públicas | Canonical com barra final, `og:url` e imagem social absoluta. `robots.txt` anuncia o sitemap. |
| 404 em qualquer ambiente | `noindex, nofollow` | A 404 fica fora do sitemap e sem canonical ou URL social. O host precisa responder com status HTTP 404. |

Os parâmetros da URL, inclusive os de edição, ficam fora dos metadados. A origem vem da configuração de build e os caminhos vêm do manifesto. O sitemap exclui evidências, protótipos, ferramentas editoriais, assets e URLs temporárias. Os metadados sociais incluem título, descrição, tipo, idioma e marca. Quando houver origem autorizada, também incluem dimensões e descrição alternativa do PNG. `WebSite` e `WebApplication` foram avaliados e adiados até existir uma origem definitiva e uma finalidade editorial concreta.

## Configuração somente após autorização

| Variável no processo de build | Valor em produção |
| --- | --- |
| `EISENA_DEPLOYMENT_ENV` | `production` |
| `EISENA_INDEXING` | `enabled` |
| `EISENA_PUBLIC_ORIGIN` | Origem HTTPS do domínio aprovado, sem caminho, porta, credenciais, parâmetros ou fragmento. A barra final é opcional. |
| `VERCEL_ENV` | `production` quando o ambiente for Vercel. |
| `VERCEL_TARGET_ENV` | `production` se a variável estiver presente. |

Escopar as três variáveis `EISENA_*` somente à produção e confirmar que as variáveis de sistema da Vercel chegam ao processo de build. O código rejeita sinais da Vercel sem confirmação de produção e aliases comuns de preview. O valor de `EISENA_PUBLIC_ORIGIN` precisa ser aprovado e validado na operação. A checagem sintática do código não comprova a propriedade do domínio nem a proteção do ambiente. O controle de acesso do provedor é necessário para manter um preview privado. A diretiva `noindex` trata apenas da indexação por rastreadores que a respeitam.

## Reproduzir a validação local no Windows

No PowerShell, a partir da raiz, com Node 24 e npm 11. A URL abaixo serve somente aos artefatos de teste locais. Execute em uma sessão sem variáveis herdadas do provedor. Use a finalidade indicada para cada diretório e mantenha `dist` reservado ao build padrão.

```powershell
$env:ASTRO_TELEMETRY_DISABLED = '1'
npm run build
$env:EISENA_DEPLOYMENT_ENV = 'production'
$env:EISENA_INDEXING = 'enabled'
$env:EISENA_PUBLIC_ORIGIN = 'https://audit.example.org'
$env:VERCEL_ENV = 'production'
$env:VERCEL_TARGET_ENV = 'production'
npm run build -- --outDir node_modules/.cache/eisena-seo/sintetico
$env:VERCEL_ENV = 'preview'
$env:VERCEL_TARGET_ENV = 'preview'
npm run build -- --outDir node_modules/.cache/eisena-seo/preview
Remove-Item Env:EISENA_DEPLOYMENT_ENV, Env:EISENA_INDEXING, Env:EISENA_PUBLIC_ORIGIN, Env:VERCEL_ENV, Env:VERCEL_TARGET_ENV
npm run build
```

Compare `index.html`, `meus-jogos/index.html`, `404.html` e `robots.txt` nos três diretórios. O XML deve existir só em `sintetico`, com 12 entradas e nenhuma data `lastmod` inventada. [Evidências](evidence/stage-11/README.md) · [Checklist operacional](LAUNCH-CHECKLIST.md)

## Mudanças previstas para a Etapa 12.3

Somente com autorização explícita de publicação e indexação, preencha `EISENA_DEPLOYMENT_ENV=production`, `EISENA_INDEXING=enabled` e `EISENA_PUBLIC_ORIGIN` com a origem final aprovada no ambiente Production do provedor. Em Vercel, confirme `VERCEL_ENV=production` no build e `VERCEL_TARGET_ENV=production` se presente. Mantenha as chaves de ativação fora de Preview, Development e ambientes personalizados. Preserve `EISENA_INDEXING` ausente ou desativada enquanto a aprovação de indexação estiver pendente.

Reconstrua a aplicação após qualquer mudança de variável, pois o HTML é estático. Confira HTTPS, canonicals e URLs sociais na mesma origem, barras finais, 12 rotas no XML, robots com referência ao XML e a 404 com status HTTP 404 e `noindex`. Verifique a imagem social e faça o mesmo controle de desindexação em preview autenticado. A reversão de indexação requer reconstrução com a chave ausente/desativada e verificação de cache e respostas efetivas. [Checklist](LAUNCH-CHECKLIST.md)
