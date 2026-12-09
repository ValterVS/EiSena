# Matriz de prontidão para publicação

Registro histórico da Etapa 10. Consulte a [matriz atualizada e o checklist da Etapa 11](../LAUNCH-CHECKLIST.md).

O estado descreve a evidência disponível nesta etapa. `PASS` refere-se ao cenário ensaiado. `PARTIAL` identifica uma confirmação ou verificação pendente. `BLOCKED` identifica acesso ou execução indisponível no Cloud. `NOT_TESTED` e `NOT_APPLICABLE` distinguem, respectivamente, falta de teste e item fora da arquitetura.

| Dimensão | Estado | Evidência e condição de prontidão |
| --- | --- | --- |
| Segurança | PARTIAL | CSP e fluxos locais verificados. Confirmar configuração HTTP, HTTPS, cabeçalhos, erros e proteção de preview no ambiente de publicação. |
| Privacidade | PASS | Fluxos locais e artefatos sintéticos verificados no build. Reavaliar tráfego de infraestrutura quando houver destino confirmado. |
| Integridade dos dados | PARTIAL | Validação, versões incompatíveis e conflitos observados cobertos. Sem Web Locks, a concorrência residual deve ser aceita e documentada para o escopo de navegadores. |
| Regras de domínio | PASS | Fronteiras, vetores de centavos, combinações e divisões independentes verificados. A vigência do preço é avaliada em Fontes oficiais. |
| Algoritmo | PASS | Quiz e gerador preservados. Vetores de referência e casos sintéticos verificados com a mesma versão. |
| Exportação | PARTIAL | PDF e quatro PNGs conferidos. Impressão física e fluxos nativos de plataforma ainda dependem de execução. |
| Responsividade | PASS | Matriz preservada de 384 combinações em Chromium. |
| Acessibilidade | PARTIAL | Axe e teclado aprovados nos casos exercitados. Leitores de tela, teclado virtual físico e impressão assistida continuam pendentes. |
| Compatibilidade | PARTIAL | Chromium aprovado. Firefox e WebKit `BLOCKED` no Cloud. Windows, Safari, Android e iPhone físicos permanecem `NOT_TESTED`. |
| Desempenho | PARTIAL | Build, JavaScript, Lighthouse local, hidratação e lista extensa medidos. Quiz mobile acima da meta em um servidor local. Reavaliar no ambiente autorizado. Dados de campo permanecem `NOT_TESTED`. |
| Build | PASS | Instalação limpa, build estático e 44 arquivos binariamente iguais em duas compilações locais. |
| Dependências | PASS | Lockfile com integridade e npm audit integral e de produção com zero alertas. Avisos de terceiros distribuídos. |
| Hospedagem | BLOCKED | Acesso direto ao painel e ao preview bloqueado no Cloud. Verificar projeto, branch de produção, controle de acesso e gatilhos com o proprietário. |
| Rollback | PARTIAL | Procedimento documentado e compatibilidade investigada com builds antigas. Provedor, destino, cache e recuperação devem ser ensaiados em ambiente privado autorizado. |
| Fontes oficiais | BLOCKED | HTTP CONNECT 403 para o portal e o endpoint da Caixa. O responsável externo registrou os preços e limites em 08/12/2026. Revalidar antes de publicar informação vigente. |
| Documentação | PASS | Inventário, achados, ameaça, prontidão, rollback e roteiro físico registrados. |
| Backend e processamento de pagamentos | NOT_APPLICABLE | A aplicação é estática e esses serviços ficam fora do produto. |

## Condições para avançar e publicar

- **Etapa 11.** A preparação técnica e editorial pode ser revisada após aprovação expressa da Etapa 10 e autorização para a próxima etapa. A configuração de entrega deve continuar sem integração que possa surpreender o proprietário com uma publicação de produção.
- **Publicação.** Confirmar branch e gatilhos de produção, acesso e indexação do preview, URL autorizada, HTTPS, cabeçalhos e 404 no host. Ensaiar restauração de build compatível e testes físicos prioritários. Revalidar vigência das informações da Caixa usadas publicamente e aprovar textos institucionais e divulgação nas etapas previstas.
- **Durante a preparação.** São aceitáveis a falta de dados de campo, a conferência manual, a matriz parcial fora do Chromium e a verificação de fontes por responsável autorizado. A execução em um único navegador é insuficiente para afirmar compatibilidade universal.
- **Melhorias futuras.** Se surgir perda frequente em versões sem Web Locks, rever a persistência local com transações e migração reversível. A decisão depende de evidência de uso e compatibilidade.

[Modelo de ameaças](stage-10-threat-model.md) · [Evidências](../evidence/stage-10/README.md) · [Roteiro físico](../DEVICE-TEST-CHECKLIST.md) · [Rollback](../ROLLBACK.md)
