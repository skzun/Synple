# Histórico da documentação

Documentos substituídos ou que registram um momento do projeto. Foram preservados para rastrear decisões e avaliações, mas **não descrevem o estado atual**: para requisitos e modelos vigentes use a [especificação](../ESPECIFICACAO.md) e o [catálogo de diagramas](../Diagramas/README.md).

## Especificações anteriores (substituídas por ESPECIFICACAO.md em 26/11/2026)

- [Especificação do incremento 1](incremento-1-especificacao-completa.md) (06/11/2026)
- [Incremento 2 — reuniões e atas](INCREMENTO_2.md) e [referência consolidada](incremento-2-reunioes.md)
- [Incremento 3 — votações, relatório e manual](INCREMENTO_3.md)
- [Índice acadêmico antigo](Documentacao_do_ProjetoSynple.md)

## Avaliações, relatórios e verificações

- [Correções da avaliação](CORRECOES_AVALIACAO.md) e [verificação das correções](VERIFICACAO_CORRECOES.md)
- [Comentários do professor de 06/11](REVISAO_COMENTARIOS_PROFESSOR_2026-11-06.md)
- [Relatório de 30/10 e plano do incremento 3](RELATORIO_2026-10-30_E_PLANO_INCREMENTO_3.md)
- [Verificação do incremento 2](VERIFICACAO_INCREMENTO_2.md) e [do incremento 3](VERIFICACAO_INCREMENTO_3.md)
- [Estado da entrega do incremento 3](ENTREGA_INCREMENTO_3.md)
- [Revisão documental anterior](VERIFICACAO_DOCUMENTACAO.md)
- [Revisão de limpeza de arquivos](REVISAO_DE_LIMPEZA.md)

## Instruções antigas de execução

- [Docker antigo](COMO_RODAR_DOCKER_ANTIGO.md)
- [Entrega Docker — versão da raiz](ENTREGA_DOCKER_PROFESSOR_RAIZ.md) e [versão de Synple](ENTREGA_DOCKER_PROFESSOR_ANTIGO.md)
- [Ponto de retomada de 06/11](CONTINUAR_DEPOIS.md)

## Revisão de 26/11/2026 — o que mudou

Resposta aos comentários da avaliação da documentação:

| Comentário | Correção |
| --- | --- |
| Atores dos casos de uso que não existem nos casos de uso apresentados (ex.: "Participante com entrada registrada no envio da ata") | Lista única de 11 atores (`Synple/scripts/especificacao/atores.cjs`) usada nos diagramas, nas fichas e na tabela de atores. Os cinco diagramas de casos de uso passaram a ser gerados dos requisitos, cada RF aparece em um único diagrama com o mesmo nome, e o validador recusa ator desenhado que não esteja na tabela ou não participe de nenhum requisito. O ator citado passou a se chamar "Aprovador da ata", especialização de "Participante da reunião". |
| Requisitos funcionais muito simples | Os 50 requisitos foram reescritos como requisitos declarativos completos (entradas, limites, regras, resultado e recusas), conferidos no código. Antes, 34 deles eram uma frase genérica ("O sistema deve oferecer a função X ao ator Y"). Foi incluído o RF03.12 (relatório de resultados), que existia no código e não estava documentado. |
| Diagramas de sequência incorretos, com chamadas e classes erradas | As 33 sequências (32 ligadas a requisitos e uma do pipeline de autenticação) foram refeitas a partir do código: participantes são os arquivos reais e mensagens são funções, rotas e SQL existentes. Exemplos corrigidos: o agendamento não passa por `scheduleMeetingWithApi` (função sem uso), e sim por `MeetingEditor.save()` → `meetingRequest`; `syncWithRemote()` pertence a `hooks/useSynpleData.js`, não a `App.js`; os diagramas genéricos "App Synple / API Express" e "routes/*.js" foram substituídos por sequências específicas de organização, gestão administrativa, ingresso, comissões, integrantes, perfil, sessão e sistema. |
| Documentação bagunçada | Um único índice ([docs/README.md](../README.md)), uma única especificação, um único catálogo de diagramas e este histórico. Os documentos de incremento, verificações e relatórios foram movidos para cá. |
| Dicionário de dados | Regenerado do DDL atual (colunas `visibility`, `hide_results` e `kind` das votações). |
