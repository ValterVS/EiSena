# Avaliação comercial

**Estado em 09/12/2026 — BLOCKED para monetização.** A elegibilidade para o AdSense no Brasil permanece sem confirmação. A tentativa de ler a documentação oficial recebeu HTTP CONNECT 403 antes de alcançar os portais. As questões abaixo orientam a revisão futura e representam pontos a verificar nas políticas aplicáveis à época da decisão. [Registro das fontes](evidence/stage-11/fontes.md)

| Dimensão | Verificação necessária antes de considerar adesão |
| --- | --- |
| Natureza do conteúdo | Descrever o EiSena como ferramenta recreativa e informativa relacionada a loterias. Apresentar para revisão o gerador, o quiz, os registros, as estimativas e a conferência manual, junto com a ausência de apostas, pagamentos e afiliação com a Caixa. |
| Aplicabilidade no Brasil | Confirmar a classificação das páginas, as regras para publicadores no país e para o inventário relacionado a loterias. Verificar idade do responsável, elegibilidade da conta, requisitos institucionais e documentação exigida. O aviso de público adulto do EiSena não comprova atendimento a exigências comerciais. |
| Aprovação e inventário | Confirmar separadamente a elegibilidade do site e as possíveis restrições ou ausência de demanda por página ou região. Há risco de rejeição ou limitação mesmo para uma ferramenta com conteúdo informativo. Verificar também quem pode autorizar o cadastro e aceitar seus termos. |
| Privacidade e personalização | Identificar dados, fornecedores, finalidades e retenção antes de ativar qualquer recurso. Determinar obrigações de transparência, fundamento jurídico e consentimento, quando aplicável, incluindo requisitos de regiões atendidas e eventual plataforma de consentimento. Avaliar publicidade contextual e personalizada separadamente. |
| Arquitetura e acessibilidade | Eventuais scripts, conexões e frames de terceiros exigiriam revisão de CSP, foco, teclado, contraste, reflow e deslocamento de layout. Verificar consumo de rede e impacto nas ferramentas. A equipe deve poder desativar a integração sem alterar as ferramentas. |

A preparação atual é documental. O build não inclui slots, IDs de publicadores, scripts de publicidade ou medição de uso. A aplicação opera independentemente de AdSense. A publicação sem monetização segue o [checklist de lançamento](LAUNCH-CHECKLIST.md).

## Uma eventual ativação

1. Com autorização do proprietário, consultar políticas vigentes para a situação real do produto e revisar a classificação das páginas. Se a documentação não for conclusiva, manter a integração desativada.
2. Rever a política de privacidade, os fornecedores, as transferências de dados, a retenção e as opções do usuário com o responsável jurídico. Definir e testar controles de consentimento e revogação quando aplicáveis.
3. Se houver autorização comercial própria e elegibilidade confirmada, revisar a integração como uma mudança separada, desligada por padrão. Medir impacto em privacidade, segurança, acessibilidade, estabilidade do layout e desempenho no ambiente privado autorizado antes de decidir sobre ativação.

Para futuras métricas, avaliar primeiro indicadores sintéticos e, quando aprovados, dados técnicos agregados do provedor com retenção mínima. Contagens agregadas podem ser suficientes para responder a perguntas operacionais. Respostas do quiz, combinações, limites, conteúdo local e parâmetros de edição ficam fora de qualquer proposta de coleta. Nenhuma ferramenta de analytics foi instalada.
