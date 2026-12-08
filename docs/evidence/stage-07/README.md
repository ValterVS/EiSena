# Evidências das ferramentas complementares

Capturas do build Astro em Chromium no Linux Cloud, com combinações, entradas e situações sintéticas. As dezenas digitadas na conferência são apenas dados de teste. [Relatório da Etapa 07](../../reports/stage-07-complementary-tools.md)

## Home e gerador

| Cenário | Captura |
| --- | --- |
| Acessos da home | [Desktop claro](01-home-ferramentas.png) |
| Gerador antes do sorteio | [Mobile claro](02-gerador-inicial.png) |
| Seis dezenas sorteadas | [Mobile claro com foco no resultado](03-gerador-dezenas.png) |
| Duplicidade após tentar salvar | [Mobile claro](04-gerador-duplicado.png) |
| Falha simulada de entropia | [Mobile verde](05-gerador-entropia.png) |
| Composição centralizada | [Ultrawide verde](13-gerador-ultrawide.png) |

## Organização em grupo

| Cenário | Captura |
| --- | --- |
| Lista de jogos vazia | [Mobile claro](06-grupo-vazio.png) |
| Duas combinações, quatro participantes e confirmação | [Desktop verde](07-grupo-salvo.png) |
| Divisão em sete parcelas com três centavos residuais | [Mobile verde](08-grupo-centavos-residuais.png) |
| Cópias locais após edição e remoção de registros de origem | [Desktop verde](09-grupo-origem-alterada.png) |
| Grupo com seleção de vinte dezenas | [Ultrawide verde](14-grupo-ultrawide.png) |

## Conferência manual

| Cenário | Captura |
| --- | --- |
| Formulário de seis dezenas | [Mobile verde](10-conferencia-manual.png) |
| Entrada duplicada e foco no campo | [Mobile verde](11-conferencia-invalida.png) |
| Duas, zero e seis coincidências, incluindo seleção máxima | [Desktop verde](12-conferencia-parcial-e-maxima.png) |
| Painéis centralizados com resultado manual | [Ultrawide claro](15-conferencia-ultrawide.png) |

Para gerar novamente as capturas, defina `EISENA_COMPLEMENTARY_EVIDENCE_DIR` e execute `npm run test:e2e -- tests/e2e/complementary.spec.ts`.
