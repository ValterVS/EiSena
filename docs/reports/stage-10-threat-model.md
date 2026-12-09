# Modelo de ameaças do EiSena

O build público contém HTML, estilos, JavaScript e ativos locais. As ferramentas usam o navegador para processar, guardar e exportar os dados. O GitHub e a Vercel pertencem à fronteira de entrega. Uma versão modificada na cadeia de entrega poderia acessar o que a aplicação tem permissão para ler na mesma origem.

## Ativos e fronteiras

| Ativo | Fronteira | Controle e verificação |
| --- | --- | --- |
| Respostas livres e opções do quiz | Entrada da pessoa → memória da ilha React → combinação derivada | Limite Unicode e validação, texto literal, SHA-256 local. A sessão e a serialização ficam fora de URL, armazenamento e exportações. |
| Jogos, limite, grupo e rascunho | Armazenamento local ou de sessão → contrato versionado → ferramentas | JSON e formatos validados, regras e origens explícitas. Registros inválidos ou incompatíveis são preservados. |
| Integridade em mais de uma aba | Operações independentes do mesmo navegador | Web Locks nas abas que cooperam, comparação com o registro esperado e releitura antes e depois da gravação. Sem Web Locks há uma janela residual. |
| Documentos e imagens | Seleção → projeção de campos → Canvas ou PDF → arquivo local | Apenas campos de saída permitidos, com avisos. URLs Blob temporárias e compartilhamento voluntário pelo navegador. Um destino escolhido pela pessoa pode guardar o conteúdo compartilhado. |
| Navegação e execução | Endereço, edição por ID, HTML gerado, scripts, estilos, fontes e imagens | Rotas estáticas, ID hexadecimal validado, CSP no HTML, hashes de inline e ativos na própria origem. Regras HTTP de incorporação preparadas para Vercel. |
| Repositório, lockfile e infraestrutura | Pull request, registro npm, build e integração com hospedagem | Revisão antes de integrar, verificações de integridade e dependências, credenciais fora da saída. O estado do ambiente de produção depende de verificação administrativa separada. |

As fontes não confiáveis consideradas incluem os campos do quiz, organizador, despesas e conferência, os parâmetros de edição, registros montados em outras versões e dados alterados por extensões ou outros scripts da mesma origem. A inspeção encontrou renderização de valores por React e funções de domínio. O único `set:html` introduzido na auditoria recebe o arquivo estático de inicialização do tema, cujo hash SHA-256 é calculado no build. Os dados de preferência são lidos dentro desse script e escolhidos de uma enumeração.

Os ensaios usaram texto literal sintético com caracteres de marcação, registros fictícios, múltiplas abas e falhas de APIs simuladas no Chromium. A busca em código e chaves e a observação de rede não comprovaram injeção, saída das respostas nem segredos publicados. As garantias de confidencialidade dependem da origem, de um build íntegro, dos limites do navegador e dos destinos de compartilhamento escolhidos pela pessoa. A aplicação não criptografa o armazenamento local para protegê-lo de outros processos ou scripts da mesma origem.

## Riscos residuais

- Uma escrita simultânea ainda pode ocorrer depois da última comparação em navegadores sem Web Locks. Abas com código antigo e sem a mesma coordenação também podem competir. Uma atualização detectada gera feedback e conserva a edição na tela quando aplicável.
- Builds anteriores rejeitam origens introduzidas depois de sua versão. Usar apenas referências compatíveis para rollback e conservar o armazenamento ao recuperar uma versão nova o suficiente.
- A integração existente publicou previews por ação automática. Um check bem-sucedido no SHA da `main` não revela o ambiente de destino nem as regras de acesso, que exigem confirmação do proprietário antes de integrar um PR destinado a produção.
- O resultado do npm audit refere-se às bases e versões verificadas nesta data. Antes do lançamento, repetir a auditoria com o mesmo lockfile e revisar alterações de dependências.

[Achados](stage-10-findings.md) · [Relatório](stage-10-technical-audit.md) · [Rollback](../ROLLBACK.md)
