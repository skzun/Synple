# Documentação do Synple

Revisão de 26/11/2026. Esta pasta é o único lugar da documentação. Os documentos estão em três grupos: **requisitos e modelos** (o que o sistema faz e como foi modelado), **guias** (como executar e usar) e **histórico** (versões e verificações anteriores, só para consulta).

## 1. Requisitos e modelos

| Documento | Conteúdo |
| --- | --- |
| [Especificação de requisitos](ESPECIFICACAO.md) | Documento principal: atores, diagramas de casos de uso, os 50 requisitos funcionais declarativos e suas fichas, requisitos não funcionais, diagramas de sequência, rastreabilidade e limitações |
| [Diagramas](Diagramas/README.md) | Catálogo com todas as imagens: casos de uso, sequência, classes, relacional e implantação ([pacote com fontes e manifesto](Diagramas/ENTREGA_DEFINITIVA/README.md)) |
| [Dicionário de classes](dicionario-classes.md) | Classes, atributos e operações dos diagramas de classes |
| [Dicionário de dados](dicionario-banco-dados.md) | Todas as tabelas, colunas, chaves, restrições e índices do PostgreSQL, extraídos do DDL atual |
| [Arquitetura e contratos](DOCUMENTACAO_SOFTWARE.md) | Estrutura do código, contratos da API e decisões técnicas |
| [Tecnologias e versões](tecnologias-versoes.md) | Dependências declaradas e resolvidas, plataformas suportadas |
| [Softwares e licenças](SOFTWARES_E_LICENCAS.md) | Catálogo de todo software usado (bibliotecas, ferramentas, infraestrutura e serviços) e suas licenças |
| [Interfaces](INTERFACES.md) e [padrões de desenvolvimento](PADROES_DESENVOLVIMENTO.md) | Regras de interface e de código |
| [Análise de mercado](Analise_de_Mercado.md) | Contexto e concorrentes |

## 2. Guias

| Preciso de… | Documento |
| --- | --- |
| Executar em outro computador | [Como rodar com Docker e túneis](guias/COMO_RODAR_DOCKER.md) e [README do projeto](../README.md) |
| Usar o aplicativo | [Manual do usuário](guias/MANUAL_DO_USUARIO.md) (mesmo conteúdo da aba Manual do app) |
| Configurar Google e e-mail | [Login com Google](guias/LOGIN_COM_GOOGLE.md) e [SMTP e recuperação de senha](guias/EMAIL_RECOVERY_SETUP.md) |
| Contas de demonstração | [Usuários de teste](usuarios-de-teste.md) |
| Validar em aparelhos | [Validação em aparelhos](VALIDACAO_EM_APARELHOS.md) |
| Encontrar um arquivo | [Mapa das pastas](ORGANIZACAO_DO_PROJETO.md) e [inventário](INVENTARIO_ARQUIVOS.md) |
| Referência antiga de inicialização | [Guia de uso e inicialização de outubro](guias/GUIA_USO_E_INICIALIZACAO.md) (em divergências, vale o guia Docker) |

## 3. Histórico

[Histórico](historico/README.md): especificações anteriores por incremento, relatórios, verificações, respostas a avaliações e instruções antigas. Não descrevem o estado atual.

## Manter a organização

- Requisitos, atores e casos de uso têm uma fonte única em `Synple/scripts/especificacao/`. Depois de editar: `node Synple/scripts/generate-specification.cjs`.
- Diagramas: veja a seção Manutenção do [catálogo](Diagramas/README.md).
- Dicionário de dados: `node Synple/scripts/generate-data-dictionary.cjs` (precisa do PostgreSQL; com o Docker do projeto, defina `DB_PORT=5433`).
- Manual: `npm run manual` em `Synple/mobile`.
- Softwares e licenças: `node Synple/scripts/generate-software-catalog.cjs` após mudar dependências.
- Validação de links, atores, requisitos, diagramas e dicionário: `node Synple/scripts/validate-documentation.cjs`.
- Documento novo de uso vai em `guias/`; documento substituído vai em `historico/` e entra no índice do histórico.
