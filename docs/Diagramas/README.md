# Diagramas do Synple

Revisão de 26/11/2026: **47 diagramas** vigentes. Fontes editáveis em `ENTREGA_DEFINITIVA/fontes` (PlantUML) e imagens em `ENTREGA_DEFINITIVA/renderizados` (SVG). Os requisitos de cada diagrama estão na [especificação](../ESPECIFICACAO.md). Versões substituídas: [versões anteriores](VERSOES_ANTERIORES/README.md).

## Casos de uso (5)

Gerados por `generate-specification.cjs` a partir da fonte única de atores e requisitos; renderizados com `diagramas-locais/ucsvg.py`.

### uc-atas-votacoes

Casos de uso — Atas, votações e resultados. Requisitos: RF02.07, RF02.08, RF02.09, RF02.10, RF03.01, RF03.02, RF03.03, RF03.12.

![uc-atas-votacoes](ENTREGA_DEFINITIVA/renderizados/uc-atas-votacoes.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/uc-atas-votacoes.puml)

### uc-consultas

Casos de uso — Consultas, sincronização e operação. Requisitos: RF03.04, RF03.05, RF25, RF15, RF14, RF16, RF17.

![uc-consultas](ENTREGA_DEFINITIVA/renderizados/uc-consultas.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/uc-consultas.puml)

### uc-contas

Casos de uso — Contas, acesso e perfil. Requisitos: RF07, RF21, RF19, RF20, RF11, RF26, RF10, RF12, RF13, RF18.

![uc-contas](ENTREGA_DEFINITIVA/renderizados/uc-contas.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/uc-contas.puml)

### uc-organizacoes

Casos de uso — Organizações, membros e comissões. Requisitos: RF01, RF28, RF02, RF03, RF27, RF08, RF09, RF23, RF24, RF22, RF04, RF05, RF06.

![uc-organizacoes](ENTREGA_DEFINITIVA/renderizados/uc-organizacoes.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/uc-organizacoes.puml)

### uc-reunioes

Casos de uso — Reuniões, convites, presença e arquivos. Requisitos: RF02.01, RF02.02, RF03.07, RF03.06, RF02.03, RF02.04, RF02.05, RF03.09, RF03.10, RF02.06, RF03.11, RF03.08.

![uc-reunioes](ENTREGA_DEFINITIVA/renderizados/uc-reunioes.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/uc-reunioes.puml)

## Sequência (33)

Participantes são arquivos reais do código e mensagens são funções, rotas HTTP ou SQL existentes. Fontes mantidas à mão; renderizadas com `diagramas-locais/seqsvg.py`.

### seq-agendamento

Agendar reunião, convidar integrantes e dia todo (RF02.01, RF02.02, RF03.07). Requisitos: RF02.01, RF02.02, RF03.07.

![seq-agendamento](ENTREGA_DEFINITIVA/renderizados/seq-agendamento.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/seq-agendamento.puml)

### seq-anexos

Anexar e baixar arquivos da reunião (RF03.08). Requisitos: RF03.08.

![seq-anexos](ENTREGA_DEFINITIVA/renderizados/seq-anexos.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/seq-anexos.puml)

### seq-ata

Redigir, enviar e aprovar/reprovar a ata (RF02.07, RF02.08, RF02.09). Requisitos: RF02.07, RF02.08, RF02.09.

![seq-ata](ENTREGA_DEFINITIVA/renderizados/seq-ata.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/seq-ata.puml)

### seq-cadastro

Cadastrar conta e ativar por código (RF07, RF21). Requisitos: RF07, RF21.

![seq-cadastro](ENTREGA_DEFINITIVA/renderizados/seq-cadastro.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/seq-cadastro.puml)

### seq-comissoes

Criar, editar, ativar/inativar e excluir comissão (RF04, RF05). Requisitos: RF04, RF05.

![seq-comissoes](ENTREGA_DEFINITIVA/renderizados/seq-comissoes.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/seq-comissoes.puml)

### seq-convite-org

Convidar conta existente e responder convite (RF23, RF24). Requisitos: RF23, RF24.

![seq-convite-org](ENTREGA_DEFINITIVA/renderizados/seq-convite-org.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/seq-convite-org.puml)

### seq-convite-reuniao

Responder convite de reunião (RF02.03). Requisitos: RF02.03.

![seq-convite-reuniao](ENTREGA_DEFINITIVA/renderizados/seq-convite-reuniao.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/seq-convite-reuniao.puml)

### seq-editar-reuniao

Editar reunião ainda não iniciada (RF03.06). Requisitos: RF03.06.

![seq-editar-reuniao](ENTREGA_DEFINITIVA/renderizados/seq-editar-reuniao.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/seq-editar-reuniao.puml)

### seq-gestao-admin

Aprovar/recusar e excluir organizações; excluir contas (RF02, RF03, RF27). Requisitos: RF02, RF03, RF27.

![seq-gestao-admin](ENTREGA_DEFINITIVA/renderizados/seq-gestao-admin.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/seq-gestao-admin.puml)

### seq-google

Entrar ou cadastrar com Google (RF20). Requisitos: RF20.

![seq-google](ENTREGA_DEFINITIVA/renderizados/seq-google.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/seq-google.puml)

### seq-ingresso

Solicitar e decidir ingresso; cargo e remoção de membro (RF08, RF09). Requisitos: RF08, RF09.

![seq-ingresso](ENTREGA_DEFINITIVA/renderizados/seq-ingresso.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/seq-ingresso.puml)

### seq-integrantes

Gerenciar integrantes e coordenador da comissão (RF06). Requisitos: RF06.

![seq-integrantes](ENTREGA_DEFINITIVA/renderizados/seq-integrantes.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/seq-integrantes.puml)

### seq-lista-presenca

Consultar e compartilhar lista de presença (RF02.06). Requisitos: RF02.06.

![seq-lista-presenca](ENTREGA_DEFINITIVA/renderizados/seq-lista-presenca.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/seq-lista-presenca.puml)

### seq-login

Entrar com e-mail e senha (RF19). Requisitos: RF19.

![seq-login](ENTREGA_DEFINITIVA/renderizados/seq-login.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/seq-login.puml)

### seq-manual-consulta

Consultar manual do usuário (RF03.05). Requisitos: RF03.05.

![seq-manual-consulta](ENTREGA_DEFINITIVA/renderizados/seq-manual-consulta.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/seq-manual-consulta.puml)

### seq-organizacao

Cadastrar organização e alterar seus dados (RF01, RF28). Requisitos: RF01, RF28.

![seq-organizacao](ENTREGA_DEFINITIVA/renderizados/seq-organizacao.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/seq-organizacao.puml)

### seq-pdf

Gerar PDF da ata (RF02.10). Requisitos: RF02.10.

![seq-pdf](ENTREGA_DEFINITIVA/renderizados/seq-pdf.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/seq-pdf.puml)

### seq-perfil-biometria

Alterar nome e telefone com confirmação biométrica (RF12). Requisitos: RF12.

![seq-perfil-biometria](ENTREGA_DEFINITIVA/renderizados/seq-perfil-biometria.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/seq-perfil-biometria.puml)

### seq-presenca-codigo

Presença por código temporário (RF03.09). Requisitos: RF03.09.

![seq-presenca-codigo](ENTREGA_DEFINITIVA/renderizados/seq-presenca-codigo.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/seq-presenca-codigo.puml)

### seq-presenca-pdf

Exportar lista de presença em PDF (RF03.11). Requisitos: RF03.11.

![seq-presenca-pdf](ENTREGA_DEFINITIVA/renderizados/seq-presenca-pdf.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/seq-presenca-pdf.puml)

### seq-presenca-presidente

Presidente registra entrada, retorno e saída de convidado (RF03.10). Requisitos: RF03.10.

![seq-presenca-presidente](ENTREGA_DEFINITIVA/renderizados/seq-presenca-presidente.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/seq-presenca-presidente.puml)

### seq-presenca

Registrar entrada, retorno e saída com biometria (RF02.04, RF02.05). Requisitos: RF02.04, RF02.05.

![seq-presenca](ENTREGA_DEFINITIVA/renderizados/seq-presenca.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/seq-presenca.puml)

### seq-reabrir-sessao

Reabrir sessão guardada com biometria (RF26). Requisitos: RF26.

![seq-reabrir-sessao](ENTREGA_DEFINITIVA/renderizados/seq-reabrir-sessao.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/seq-reabrir-sessao.puml)

### seq-recuperacao

Recuperar senha por código (RF11). Requisitos: RF11.

![seq-recuperacao](ENTREGA_DEFINITIVA/renderizados/seq-recuperacao.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/seq-recuperacao.puml)

### seq-relatorio-participacao

Consultar relatório individual de participação (RF03.04). Requisitos: RF03.04.

![seq-relatorio-participacao](ENTREGA_DEFINITIVA/renderizados/seq-relatorio-participacao.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/seq-relatorio-participacao.puml)

### seq-requisicao-protegida

Pipeline de toda requisição privada (middlewares de server.js). Requisitos: —.

![seq-requisicao-protegida](ENTREGA_DEFINITIVA/renderizados/seq-requisicao-protegida.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/seq-requisicao-protegida.puml)

### seq-resultados

Gerar relatório de resultados da reunião (RF03.12). Requisitos: RF03.12.

![seq-resultados](ENTREGA_DEFINITIVA/renderizados/seq-resultados.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/seq-resultados.puml)

### seq-saida

Sair e limpar os dados locais (RF18). Requisitos: RF18.

![seq-saida](ENTREGA_DEFINITIVA/renderizados/seq-saida.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/seq-saida.puml)

### seq-senha-tema

Trocar senha e escolher tema (RF10, RF13). Requisitos: RF10, RF13.

![seq-senha-tema](ENTREGA_DEFINITIVA/renderizados/seq-senha-tema.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/seq-senha-tema.puml)

### seq-sincronizacao

Sincronizar dados autorizados e contadores (RF25, RF15). Requisitos: RF25, RF15.

![seq-sincronizacao](ENTREGA_DEFINITIVA/renderizados/seq-sincronizacao.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/seq-sincronizacao.puml)

### seq-sistema

Informações operacionais, verificação e marcos (RF14, RF16, RF17). Requisitos: RF14, RF16, RF17.

![seq-sistema](ENTREGA_DEFINITIVA/renderizados/seq-sistema.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/seq-sistema.puml)

### seq-transferencia

Transferir propriedade da organização (RF22). Requisitos: RF22.

![seq-transferencia](ENTREGA_DEFINITIVA/renderizados/seq-transferencia.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/seq-transferencia.puml)

### seq-votacoes

Abrir votação, votar e encerrar (RF03.01, RF03.02, RF03.03). Requisitos: RF03.01, RF03.02, RF03.03.

![seq-votacoes](ENTREGA_DEFINITIVA/renderizados/seq-votacoes.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/seq-votacoes.puml)

## Classes e módulos (4)

Descrição completa no [dicionário de classes](../dicionario-classes.md).

### classes-cadastro

Classes de domínio — cadastro (modelo de análise). Requisitos: —.

![classes-cadastro](ENTREGA_DEFINITIVA/renderizados/classes-cadastro.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/classes-cadastro.puml)

### classes-incremento-3

Classes de projeto — Incremento 3 (código do app e da API). Requisitos: —.

![classes-incremento-3](ENTREGA_DEFINITIVA/renderizados/classes-incremento-3.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/classes-incremento-3.puml)

### classes-reunioes

Classes de domínio — reuniões e atas (modelo de análise). Requisitos: —.

![classes-reunioes](ENTREGA_DEFINITIVA/renderizados/classes-reunioes.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/classes-reunioes.puml)

### classes-servicos

Classes de projeto — responsabilidades de módulos existentes. Requisitos: —.

![classes-servicos](ENTREGA_DEFINITIVA/renderizados/classes-servicos.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/classes-servicos.puml)

## Modelo relacional (4)

Descrição completa no [dicionário de dados](../dicionario-banco-dados.md).

### relacional-cadastro

Modelo físico relacional — cadastro. Requisitos: —.

![relacional-cadastro](ENTREGA_DEFINITIVA/renderizados/relacional-cadastro.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/relacional-cadastro.puml)

### relacional-incremento-3

Modelo físico relacional — incremento-3. Requisitos: —.

![relacional-incremento-3](ENTREGA_DEFINITIVA/renderizados/relacional-incremento-3.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/relacional-incremento-3.puml)

### relacional-reunioes

Modelo físico relacional — reunioes. Requisitos: —.

![relacional-reunioes](ENTREGA_DEFINITIVA/renderizados/relacional-reunioes.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/relacional-reunioes.puml)

### relacional-seguranca

Modelo físico relacional — seguranca. Requisitos: —.

![relacional-seguranca](ENTREGA_DEFINITIVA/renderizados/relacional-seguranca.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/relacional-seguranca.puml)

## Implantação (1)

### implantacao

Implantação implementada — desenvolvimento. Requisitos: —.

![implantacao](ENTREGA_DEFINITIVA/renderizados/implantacao.svg)

[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/implantacao.puml)

## Manutenção

1. Requisitos e casos de uso: edite `Synple/scripts/especificacao/` e execute `node Synple/scripts/generate-specification.cjs`.
2. Sequências: edite a fonte `.puml` conferindo o código.
3. Renderize (Python 3, sem dependências): `python Synple/scripts/diagramas-locais/ucsvg.py fonte.puml saida.svg` para casos de uso e `python Synple/scripts/diagramas-locais/seqsvg.py fonte.puml saida.svg` para sequências. As fontes também abrem no PlantUML oficial.
4. Atualize este índice e o manifesto com `node Synple/scripts/index-diagrams.cjs` e valide com `node Synple/scripts/validate-documentation.cjs`.
