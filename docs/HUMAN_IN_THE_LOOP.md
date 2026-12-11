# Human-in-the-loop — implementação incremental

## Estado
Primeira etapa: motor de agrupamento em modo somente leitura. Não ativar em produção.
n8n alvo: 2.38.6 (informado). Google Sheets para persistência; Google Chat App para interação.

## Contrato
- TR04: STATUS_PROCESSAMENTO=REVISAO_HUMANA.
- TR05: STATUS_VERIFICACAO=REVISAO_HUMANA.
- CAMPOS_PENDENTES_IA separado por |. TR05 sem campos explícitos exige triagem, nunca inferir autorização de escrita.
- Preservar CAPEX_AUTOMATIZADO, CONTA_AUTOMATIZADO, OBSERVACAO_AUTOMATIZADO, CLIENTE_CORRETO_AUTOMATIZADO, COMPETENCIA_AUTOMATIZADO fora do escopo aprovado.
- Identificador LANCAMENTO_ID persistente obrigatório antes de qualquer escrita; row_number é apenas localização transitória.
- Agrupar somente contexto exato, incluindo competência, contas, centro de custo, complemento, cliente e classificação atual. Não remover números nem generalizar semanticamente nesta fase.
- Dados reais, IDs de planilhas, tokens e credenciais não devem ser publicados neste repositório público.

## Próximas etapas
1. Homologar motor puro e mapear campos pendentes reais.
2. TR06: persistência de grupos/itens, deduplicação e cards.
3. TR07: autenticação Google Chat, autorização, revalidação do snapshot, atualização idempotente e auditoria.
4. TR08: regras versionadas, escopo explícito, detecção de conflitos e consulta antes da IA.
5. Integrar TR01/TR04/TR05 e testar em cópia de homologação.

Google Sheets não fornece transações entre abas; serializar escritores e prever recuperação de falhas parciais antes de ativar. Não usar row_number como chave de atualização definitiva. O endpoint Chat deve verificar autenticidade e identidade; não confiar em campos do card. Não há configuração de produção nesta etapa.
