# Recuperação de uma futura implantação

Este procedimento depende de autorização do proprietário e de um ambiente de implantação confirmado. Os passos foram preparados na auditoria. A compatibilidade de dados foi ensaiada localmente em Chromium com versões históricas e registros sintéticos. [Relatório](reports/stage-10-technical-audit.md)

## Guardar referências antes da implantação

1. Registrar SHA completo e identificador do build aprovado, versão do Node, lockfile, provedor, aliases, domínio e cabeçalhos efetivos. Manter referência imutável ao último build operacional compatível para recuperação.
2. Anotar as chaves locais e os formatos que os dois builds leem. O commit `ef7bc3b35e3c42cff946500cdc6800ec658f3a22`, base da auditoria, lê `manual`, `quiz` e `random` no envelope v1. O teste documentado mostra que `cf14082` e `6a7fc10` rejeitam parte dessas origens. Para dados com as três origens, escolher um build com as três validações.
3. Conferir a configuração de produção e previews no provedor e limitar a divulgação ao ambiente autorizado. Ensaiar retorno ao build compatível em preview privado, com uma fixture sintética, antes de depender do procedimento.

## Recuperar uma implantação

1. Determinar se o problema está no build ou na configuração. Selecionar o último artefato compatível ou reverter a configuração específica sob autorização. Registrar hora, responsável, identificadores anterior e restaurado e evidências da recuperação.
2. Preservar o mesmo esquema, host e porta da origem pública para conservar acesso ao LocalStorage. Desencorajar gravações enquanto abas antigas compartilham a origem. Fechar ou recarregar as abas após o retorno e verificar a versão em execução.
3. Revalidar o HTML e suas referências e deixar os ativos com hash correspondentes disponíveis durante a troca. Invalidar ou revalidar apenas entradas de cache necessárias conforme o provedor. Conferir tema, listagem, gastos, quiz, exportações, conferência, cabeçalhos e status 404.
4. Se a lista aparecer incompatível, manter os dados e restaurar um build que reconheça seus registros. Limpar o armazenamento, rebaixar o envelope ou mudar sua origem impediria a recuperação normal. Um PDF constitui um registro de leitura e não permite restaurar as chaves locais.
5. Em Git, preservar o histórico. Se mudanças de código precisarem ser revertidas, preparar um commit de reversão e um novo PR para revisão. Confirmar antes se um merge acionará produção automaticamente.

Mudanças futuras de esquema devem ter fixture de leitura nas versões adjacentes, cópia de segurança autorizada da origem, validação anterior à gravação e procedimento documentado de falha. Dados desconhecidos devem permanecer intactos até que um build compatível consiga reabri-los.

## Ensaio da candidata na Etapa 12.1

Do build da auditoria `d5630c4` para a candidata e de volta, mantivemos a mesma origem no servidor local e inspecionamos envelopes sintéticos v1. Registros manual, quiz e aleatório, tema, grupo e limite ficaram disponíveis. O limite gravado na candidata foi lido pelo build anterior. As regressões também cobriram envelope incompatível, falhas de gravação e concorrência, com e sem Web Locks. A janela de corrida sem Web Locks permanece. [Evidência local](evidence/stage-12-1/rollback-local.json)

O ensaio do provedor continua pendente. Em ambiente privado autorizado, registre o SHA compatível, a forma de retorno suportada pelo plano, o comportamento dos aliases e quais variáveis são vinculadas ao artefato. Se a recuperação exigir desindexação, restaure um build com `noindex` ou gere um build com a chave desativada. Confirme o HTML e o cache depois de restaurar, além do acesso aos dados locais pelo mesmo endereço. [Checklist](LAUNCH-CHECKLIST.md)
