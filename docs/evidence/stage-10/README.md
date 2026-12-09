# Evidências da auditoria técnica

Os registros de teste, PDFs e cartões são sintéticos. As métricas são de laboratório. Os relatórios agregados excluem credenciais, cookies, dumps de armazenamento, dados pessoais e respostas de pessoas reais.

## Dados e execuções

- [Inventário técnico e lockfile](inventario.json)
- [Auditoria npm integral](npm-audit.json) e [auditoria de produção](npm-audit-production.json)
- [Resultados do domínio e fronteiras](domain.json)
- [Concorrência em Chromium com Web Locks real e ausência simulada](concorrencia.json)
- [Build, rotas, rede, comportamento de versões anteriores e listas extensas](medicoes.json)
- [Lighthouse mobile e desktop](lighthouse.json)
- [Hashes de uma compilação integral](build.sha256), confirmados por uma segunda compilação no mesmo ambiente
- [Página 404 no Astro Preview](404.png), observada com HTTP 404

## Exportações

- [PDF A4 de quatro registros](exportados/audit-4.pdf) e [PDF A4 de cinquenta registros](exportados/audit-50.pdf)
- Cartões quadrados [claro](exportados/audit-claro-quadrado.png) e [verde](exportados/audit-verde-quadrado.png)
- Cartões verticais [claro](exportados/audit-claro-vertical.png) e [verde](exportados/audit-verde-vertical.png)
- [Dimensões, metadados, totais e hashes](exportacoes.json)

O build base sobrescreveu os envelopes sintéticos v2 de tema e rascunho com v1 e manteve 1200 centavos quando um limite de 2300 centavos já havia sido gravado por outra aba. Os testes da entrega confirmaram a preservação dos envelopes e do limite novo diante de edição obsoleta. [Testes de regressão](../../../tests/e2e/technical-audit.spec.ts) · [Achados](../../reports/stage-10-findings.md)
