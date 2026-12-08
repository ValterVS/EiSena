# Relatório da Etapa 00 · Fundação

Data de referência: 08/12/2026, horário de Brasília.

## 1. Resumo executivo

Fundação documental do produto, da arquitetura e da qualidade preparada para revisão de Valter da Silva. O escopo é recreativo, com execução local como proposta. A verificação primária de regras oficiais tem ressalva de acesso.

## 2. Ambiente inicial

Diretório `/workspace/EiSena`. Branch `main` acompanhando `origin/main` de `ValterVS/EiSena`. A árvore estava limpa, no commit `78f3274` (`chore: initialize repository`), com apenas `README.md` versionado.

## 3. Arquivos criados ou alterados

| Arquivo | Responsabilidade |
| --- | --- |
| [AGENTS.md](../../AGENTS.md) | Rotina das etapas e regras de trabalho |
| [README.md](../../README.md) | Visão geral e navegação documental |
| [PRODUCT.md](../PRODUCT.md) | Escopo, módulos, quiz e experiência social |
| [ARCHITECTURE.md](../ARCHITECTURE.md) | Comparativo, dados locais, algoritmos, fontes e publicação futura |
| [ROADMAP.md](../ROADMAP.md) | Etapas, dependências e aceitação |
| [DESIGN-DIRECTION.md](../DESIGN-DIRECTION.md) | Direção conceitual e critérios visuais |
| [QUALITY-STRATEGY.md](../QUALITY-STRATEGY.md) | Testes, acessibilidade, desempenho, segurança e privacidade |
| [DECISIONS.md](../DECISIONS.md) | Decisões confirmadas, propostas, provisórias e pendentes |
| [PROJECT-STATUS.md](../PROJECT-STATUS.md) | Situação corrente e próximo passo autorizado |
| [stage-00-foundation.md](stage-00-foundation.md) | Evidências da etapa |

## 4. Definição consolidada do produto

Produto independente da Caixa, gratuito, em português brasileiro e voltado a adultos. Montagem de jogos, calculadora, gestão local, PDF, gerador, bolões organizacionais, conferência e quiz simbólico. A experiência de lançamento remete à Mega da Virada 2026, com perspectiva de continuidade. Apostas, pagamentos e promessas de ganho ficam fora do produto.

## 5. Arquitetura recomendada

Astro com HTML estático em CDN, TypeScript estrito, React nas ferramentas e CSS orientado por tokens. Vitest, Playwright e ESLint na fase técnica. A análise compara com exportação estática em Next.js e Vite com React. Persistência versionada de jogos no dispositivo, quiz em memória, centavos inteiros e geração de arquivos no cliente. Publicidade desligável e independente dos fluxos principais. [Arquitetura](../ARCHITECTURE.md)

## 6. Quiz personalizado

Catálogo versionado de 120 perguntas, seis distintas por sessão, cinco ou seis alternativas e resposta livre em todas. A seleção entre categorias é aleatória e independente de uma derivação proposta com normalização Unicode, serialização canônica, SHA-256 e amostragem sem reposição. Equivalências e ordens visuais preservam o resultado no mesmo contexto de versão. Entradas distintas podem produzir a mesma combinação. [Contrato do algoritmo](../ARCHITECTURE.md#quiz-determinístico)

## 7. Direção visual

Minimalismo editorial e atmosfera discreta de Ano-Novo, com marca original, boa hierarquia e estados acessíveis. Paleta conceitual e decisões de tipografia, componentes e fluxos para exploração e aprovação na Etapa 01. [Direção visual](../DESIGN-DIRECTION.md)

## 8. Estratégia de qualidade

Cobertura unitária, integração, E2E e casos específicos de PDF e quiz. WCAG 2.2 AA, revisão de capturas reais, metas de Core Web Vitals distintas de laboratório e controles de segurança e privacidade. [Qualidade](../QUALITY-STRATEGY.md)

## 9. Roadmap

Quatorze etapas entre fundação e evolução. Identidade visual antecede a estrutura técnica. O quiz depende do banco de perguntas. Exportação e compartilhamento dependem da montagem e do quiz. Auditorias antecedem publicação; dados oficiais são pré-requisito das funções que deles dependem. [Roadmap](../ROADMAP.md)

## 10. Fontes oficiais

Em 08/12/2026, tentativas de acesso ao portal de loterias, endpoint Mega-Sena e portal institucional da Caixa retornaram HTTP 403 no túnel do proxy, antes de receber resposta do destino. Nenhuma regra, tarifa, data, probabilidade ou informação do concurso foi confirmada nesta consulta. Os destinos e o plano de verificação estão em [Regras oficiais](../ARCHITECTURE.md#regras-oficiais-e-serviços-futuros).

## 11. Riscos e ressalvas

- Regras, preços e informações do concurso sujeitos a vigência, divergência e indisponibilidade. Manter fonte, versão e estado de atualização. A falta de verificação impede funcionalidades que exijam esses dados.
- Calendário sazonal pode comprimir a janela para revisão, desenvolvimento e publicação. A disponibilidade do lançamento depende de dados oficiais, aprovações e capacidade de completar as etapas em tempo.
- Armazenamento, Web Crypto, PDF e compartilhamento variam conforme navegador e dispositivo. Cobrir falhas explícitas, migrações, volume, recuperação e fallbacks aplicáveis.
- Publicidade pode prejudicar privacidade, latência e estabilidade visual. Reservar espaço, manter configuração desligável e submeter scripts, consentimento e políticas a revisão futura.

## 12. Decisões pendentes

Aceitação da Etapa 00. Confirmação da stack, das tecnologias de exportação, da direção visual e do calendário. Verificação das regras oficiais. Revisão de textos jurídicos e decisões futuras de domínio, hospedagem, publicação e publicidade. [Decisões](../DECISIONS.md)

## 13. Validações realizadas

- `git status --short --branch --untracked-files=all`, `git log`, `git ls-files` e `git remote` identificaram a base e permitiram revisar o conjunto final de alterações.
- `curl -sS -L --max-time 15 -o /dev/null -w '%{http_code}' URL` retornou código de saída 56 em cada destino oficial, com 403 no túnel.
- `python3 /tmp/eisena-stage00-check.py` validou os 10 documentos, 56 links internos, incluindo 9 âncoras, a sequência de 14 etapas e as 18 seções do relatório. Verificação local executada com Python disponível no ambiente.
- `git diff --cached --check` verificou espaços e marcadores de conflito antes dos commits. A revisão do escopo confirmou que o diff da etapa é documental. Suítes da aplicação e métricas de desempenho ficam para etapas com implementação.

## 14. Commits

- `d71f64a43cedb954b5eda7d35765233e9ea81896` · `docs: establish EiSena stage 00 foundation`
- `docs: record EiSena stage 00 validation` · commit que introduz este relatório. Para obter seu hash, execute `git log -1 --format=%H -- docs/reports/stage-00-foundation.md`.

## 15. Estado final do Git

Branch `main`. Ao entregar a etapa, o commit que introduz este relatório é o HEAD local. A verificação final usa `git log -2 --oneline` e `git status --short --branch` para confirmar os dois commits locais e a árvore limpa.

## 16. Custos e serviços externos

Custo adicional de R$ 0. A etapa se limitou ao repositório local e às consultas de leitura. Contratação de serviços, integrações, push e publicação ficaram fora da execução.

## 17. Classificação proposta

**APPROVED_WITH_RESERVATIONS**. A documentação atende ao escopo de fundação. A verificação do conteúdo oficial da Caixa permanece pendente por restrição de rede. A aprovação definitiva pertence a Valter da Silva.

## 18. Preparação da próxima etapa

A Etapa 01 permanece pendente de autorização. Quando aprovada, explorar referências, marca, cores, tipografia, componentes, fluxos e protótipos. Usar as metas de legibilidade, acessibilidade e originalidade registradas na [Direção visual](../DESIGN-DIRECTION.md).
