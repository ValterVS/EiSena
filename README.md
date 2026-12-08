# EiSena

Ferramenta web gratuita para entretenimento e organização de combinações, independente da Caixa Econômica Federal. A página inicial, os temas e a navegação estão implementados. As ferramentas de negócio têm páginas de preparação nesta versão.

## Executar no Windows

Instale **Node.js 24.22.3 ou superior da série 24** e **npm 11**. A partir do PowerShell:

```powershell
git clone https://github.com/ValterVS/EiSena.git
Set-Location EiSena
git switch --track origin/feat/app-foundation
$env:ASTRO_TELEMETRY_DISABLED = '1'
npm ci
npm run dev
```

Abra `http://localhost:4321/`. Para retomar um checkout existente, use `git fetch origin` e `git switch feat/app-foundation`.

## Validar e visualizar o build

```powershell
$env:ASTRO_TELEMETRY_DISABLED = '1'
npm run check
npm run lint
npm run format:check
npm run test
npx playwright install chromium
npm run test:e2e
npm run build
npm run preview
```

A visualização da compilação abre em `http://localhost:4321/` com o servidor de desenvolvimento desligado. O Playwright inicia sua própria visualização na porta 4322. Para usar Chromium já instalado, informe o caminho do executável em `PLAYWRIGHT_CHROMIUM_EXECUTABLE` antes de rodar os testes de navegador.

[Estado do projeto](docs/PROJECT-STATUS.md) · [Arquitetura](docs/ARCHITECTURE.md) · [Relatório da fundação da aplicação](docs/reports/stage-02-app-foundation.md) · [Galeria histórica](design/previews/index.html?galeria=revisao)
