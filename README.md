# EiSena

Ferramenta web gratuita para entretenimento e organização de combinações, independente da Caixa Econômica Federal. Você já pode montar de 6 a 20 dezenas, organizar combinações neste navegador e simular despesas em reais. O quiz cria uma combinação simbólica a partir de seis respostas. Em Meus jogos, baixe PDFs A4. No resultado do quiz, crie cartões PNG e use as opções de compartilhamento do navegador. O gerador sorteia seis dezenas. O organizador em grupo divide estimativas locais, e a conferência compara registros com dezenas informadas por você.

## Executar no Windows

Instale **Node.js 24.22.3 ou superior da série 24** e **npm 11**. A partir do PowerShell:

```powershell
git clone https://github.com/ValterVS/EiSena.git
Set-Location EiSena
git switch main
$env:ASTRO_TELEMETRY_DISABLED = '1'
npm ci
npm run dev
```

Abra `http://localhost:4321/quiz/` para experimentar o quiz ou `http://localhost:4321/` para ver as ferramentas. Para retomar um checkout existente, use `git fetch origin` e selecione a branch que deseja revisar. Para revisar a preparação de SEO, use `git switch --track origin/feat/seo-and-launch-readiness` na primeira visita à branch.

## Validar e visualizar o build

```powershell
$env:ASTRO_TELEMETRY_DISABLED = '1'
npm run check
npm run lint
npm run format:check
npm run test
npm run quiz:review:check
npx playwright install chromium
npm run test:e2e
npm run build
npm run preview
```

A visualização da compilação abre em `http://localhost:4321/` com o servidor de desenvolvimento desligado. O Playwright inicia sua própria visualização na porta 4322. Para usar Chromium já instalado, informe o caminho do executável em `PLAYWRIGHT_CHROMIUM_EXECUTABLE` antes de rodar os testes de navegador.

[Estado do projeto](docs/PROJECT-STATUS.md) · [Arquitetura](docs/ARCHITECTURE.md) · [Relatório da fundação da aplicação](docs/reports/stage-02-app-foundation.md) · [Galeria histórica](design/previews/index.html?galeria=revisao)

[Montagem, lista e calculadora](docs/reports/stage-03-game-management.md) · [Capturas das ferramentas](docs/evidence/stage-03/README.md)

## Quiz personalizado

As respostas ficam em memória até finalizar, sair ou reiniciar. A combinação só entra em **Meus jogos** ao acionar **Adicionar à lista**. Use HTTPS ou localhost para ter acesso à Web Crypto. [Especificação do algoritmo](docs/QUIZ-ALGORITHM.md) · [Relatório do quiz](docs/reports/stage-05-personalized-quiz.md) · [Capturas](docs/evidence/stage-05/README.md)

## Exportar e compartilhar

Em **Meus jogos**, baixe a lista toda, um registro individual ou marque uma seleção para exportar em PDF. No resultado do quiz, escolha **Criar cartão**, o formato e a aparência. A prévia oferece download em PNG, cópia de resumo e compartilhamento nativo quando o navegador permitir. Os arquivos servem à organização pessoal e ao uso recreativo. [Relatório da exportação](docs/reports/stage-06-export-and-sharing.md) · [PDFs, cartões e capturas](docs/evidence/stage-06/README.md)

## Ferramentas complementares

Acesse **Combinação aleatória** para sortear e opcionalmente guardar seis dezenas. Em **Organizador em grupo**, reúna cópias de combinações e confira a divisão estimada. Na **Conferência de resultados**, informe manualmente seis dezenas para comparar os registros em Meus jogos. [Relatório das ferramentas](docs/reports/stage-07-complementary-tools.md) · [Capturas](docs/evidence/stage-07/README.md)

## Revisar o catálogo do quiz

No PowerShell, a partir da raiz do repositório:

```powershell
npm run quiz:review
Start-Process '.quiz-review\quiz-catalog.html'
npm run quiz:review:check
```

`quiz:review` valida a fonte TypeScript e gera a galeria offline e o Markdown. `quiz:review:check` detecta divergências no Markdown. A galeria permite navegar entre as categorias e fica em uma pasta local fora do build Astro.

[Catálogo completo](docs/content/quiz-catalog.md) · [Relatório do catálogo](docs/reports/stage-04-question-catalog.md) · [Capturas da galeria](docs/evidence/stage-04/README.md)

## Revisar acessibilidade em dispositivos

A auditoria cobre as 12 rotas, os dois temas e os fluxos de teclado e ampliação exercitados em Chromium. O roteiro físico orienta testes em Windows, Android e iPhone, incluindo leitores de tela, teclado virtual, downloads e compartilhamento em HTTPS privado. [Relatório da auditoria](docs/reports/stage-08-accessibility-and-responsiveness.md) · [Roteiro de dispositivos](docs/DEVICE-TEST-CHECKLIST.md)

## Comparar o acabamento visual

A galeria interna reúne as capturas antes e depois em mobile, tablet, desktop e ultrawide. Ela inclui os PDFs e cartões de referência gerados no navegador. [Galeria da revisão](docs/evidence/stage-09/README.md) · [Relatório](docs/reports/stage-09-visual-polish.md)

## Revisar a auditoria técnica

Valide a CSP e a página 404 com `npm run build` e `npm run preview`. Os cabeçalhos HTTP preparados em `vercel.json` dependem de verificação no ambiente autorizado do provedor. [Relatório técnico](docs/reports/stage-10-technical-audit.md) · [Matriz de prontidão](docs/reports/stage-10-readiness.md) · [Rollback](docs/ROLLBACK.md)


## Revisar SEO e preparação para publicação

O build padrão mantém as páginas fora da indexação. Sobre, Jogo responsável e as minutas de Privacidade e Termos estão no rodapé. A origem pública, a ativação de indexação, o lançamento e qualquer integração comercial dependem de autorização. [Política de SEO e ensaio local](docs/SEO.md) · [Checklist de lançamento](docs/LAUNCH-CHECKLIST.md) · [Avaliação comercial](docs/COMMERCIAL-READINESS.md) · [Relatório da Etapa 11](docs/reports/stage-11-seo-and-commercial-readiness.md)
