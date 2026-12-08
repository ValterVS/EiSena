# Instruções para o EiSena

## Ao iniciar uma etapa

1. Confirme o diretório, o projeto, a branch, a árvore de trabalho (incluindo arquivos não rastreados), os remotos e o histórico relevante. Preserve alterações existentes. Se o diretório pertencer a outro projeto, interrompa alterações. Inicialize Git local somente quando o diretório estiver vazio e destinado ao EiSena.
2. Leia [Estado do projeto](docs/PROJECT-STATUS.md), [Decisões](docs/DECISIONS.md) e a seção da etapa no [Roadmap](docs/ROADMAP.md), nessa ordem. Consulte [Produto](docs/PRODUCT.md), [Arquitetura](docs/ARCHITECTURE.md), [Direção visual](docs/DESIGN-DIRECTION.md) e [Qualidade](docs/QUALITY-STRATEGY.md) conforme o escopo. Use os relatórios para recuperar evidências específicas.
3. Trabalhe na etapa expressamente autorizada pelo proprietário, Valter da Silva. Resolva escolhas reversíveis com justificativa registrada. Aguarde autorização expressa para avançar de etapa, publicar, configurar serviços comerciais, comprar ou contratar.

## Alterações e qualidade

- Preserve a experiência gratuita, sem cadastro obrigatório, em português brasileiro, mobile-first, acessível e com privacidade por padrão. Mantenha a identidade independente da Caixa, o caráter recreativo e a transparência sobre aleatoriedade, valores e probabilidades.
- Mantenha apostas oficiais, pagamentos, custódia e promessas de ganhos fora do produto. Verifique regras e dados da modalidade em fonte oficial antes de usá-los. Preserve a execução local de respostas do quiz e mantenha segredos fora do repositório.
- Limite as alterações ao escopo autorizado. Reaproveite decisões e código existentes, examine só os arquivos pertinentes e mantenha cada informação em sua fonte principal. Instale ferramentas e dependências quando houver necessidade concreta.
- Execute as validações aplicáveis da etapa e registre comandos, resultados e limitações. Para UI, inspecione capturas reais em diferentes larguras e estados, junto com teclado e outras verificações de acessibilidade. Preserve a cobertura necessária mesmo quando o contexto for curto.
- Use commits locais claros após validação. Inclua apenas alterações da tarefa e confira o diff preparado antes de versionar. São proibidos push, push forçado, reset destrutivo, limpeza destrutiva, reescrita de histórico, exclusão de branches existentes e publicação automática. A criação de remoto depende de autorização.

## Ao encerrar

Atualize o estado do projeto, as decisões pertinentes e o relatório em `docs/reports/`. Registre a validação e a situação final do Git, proponha uma classificação e deixe explícito o próximo passo permitido. A aprovação da etapa pertence ao proprietário.
