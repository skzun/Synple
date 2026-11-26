# Especificação de requisitos — Synple

**Revisão:** 26/11/2026. **Base:** código deste repositório (aplicativo Expo em `Synple/mobile`, API Express em `Synple/backend`, DDL em `Synple/backend/src/db/schema.sql`). Este é o documento principal de requisitos: substitui a especificação do incremento 1 e os documentos de requisitos dos incrementos 2 e 3, preservados em [histórico](historico/README.md).

## Sumário

1. [Escopo e convenções](#1-escopo-e-convenções)
2. [Atores](#2-atores)
3. [Diagramas de casos de uso](#3-diagramas-de-casos-de-uso)
4. [Requisitos funcionais](#4-requisitos-funcionais)
5. [Fichas dos casos de uso](#5-fichas-dos-casos-de-uso)
6. [Requisitos não funcionais](#6-requisitos-não-funcionais)
7. [Diagramas de sequência](#7-diagramas-de-sequência)
8. [Modelos de classes e relacional](#8-modelos-de-classes-e-relacional)
9. [Matriz de rastreabilidade](#9-matriz-de-rastreabilidade)
10. [Limitações conhecidas](#10-limitações-conhecidas)

## 1. Escopo e convenções

O Synple organiza comunidades e associações: contas, organizações, comissões, reuniões com convite e presença, atas com aprovação pelos presentes, votações, relatórios e manual. Os requisitos descrevem o comportamento que o código atual implementa; limitações conhecidas estão na seção 10.

- **Identificadores.** RF01–RF28: contas, organizações e comissões (incremento 1). RF02.01–RF02.10: reuniões e atas (incremento 2; o ponto faz parte do identificador e não se confunde com RF02). RF03.01–RF03.12: votações, relatórios, manual e melhorias de reunião (incremento 3).
- **Requisito declarativo** (seção 4): frase "O sistema deve…" com entradas, limites, regras e resultado esperado. **Ficha** (seção 5): o caso de uso correspondente, com ator, gatilho, pré-condições, fluxo principal, alternativas, dados gravados, contrato HTTP e diagrama de sequência.
- **Atores.** Os nomes da seção 2 são os únicos usados nos diagramas e nas fichas. O primeiro ator da ficha é o principal. Autenticação é pré-condição das operações privadas, não um caso de uso incluído em cada diagrama.
- **Contratos.** Todas as rotas têm o prefixo `/api`. Exceto `/health` e as rotas públicas de `/auth` (login, cadastro, Google, recuperação, ativação e reenvio), toda requisição passa por `security.authenticate` → `security.bindActor` → `authorization.authorize` antes da rota ([diagrama](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-requisicao-protegida.svg)).
- **Fonte.** Este documento, o [snapshot dos requisitos](requisitos.snapshot.json) e os diagramas de casos de uso são gerados por `node Synple/scripts/generate-specification.cjs` a partir de `Synple/scripts/especificacao/`. Edite a fonte, não o arquivo gerado.

## 2. Atores

| Ator | Tipo | Especializa | Definição |
| --- | --- | --- | --- |
| Visitante | Pessoa | — | Pessoa que ainda não tem sessão aberta no aplicativo. Pode criar e ativar conta, entrar com e-mail/senha ou Google, recuperar a senha e reabrir uma sessão guardada no aparelho. |
| Usuário autenticado | Pessoa | — | Pessoa com sessão válida. A identidade vem sempre do token Bearer validado pelo servidor (services/security.js), nunca de um userId enviado pelo aplicativo. |
| Administrador do sistema | Pessoa | Usuário autenticado | Usuário com users.system_role = SYSTEM_ADMIN. Decide a situação das organizações, remove organizações e contas e consulta as informações operacionais do servidor. |
| Proprietário da organização | Pessoa | Usuário autenticado | Usuário apontado por organizations.owner_id. Administra a própria organização (dados, membros, convites, comissões e transferência de propriedade). É um papel por organização, não global. |
| Presidente da comissão | Pessoa | Usuário autenticado | Quem gerencia as reuniões de uma comissão: o integrante com commission_members.role = COORDINATOR ou o proprietário da organização dona da comissão (função canManage em routes/meetings.js). Agenda e edita reuniões, anexa arquivos, controla presença, redige e envia a ata e abre/encerra votações. |
| Convidado da reunião | Pessoa | Usuário autenticado | Usuário com registro em meeting_invitations para a reunião. Responde ao convite, registra presença, consulta lista de presença, anexos, ata e resultados. O acesso histórico permanece mesmo se sair da comissão. |
| Participante da reunião | Pessoa | Convidado da reunião | Convidado com entrada registrada (meeting_attendance.entered_at preenchido). Registra a própria saída e vota nas votações abertas da reunião. |
| Aprovador da ata | Pessoa | Participante da reunião | Participante que estava com entrada registrada no momento em que a ata foi enviada para aprovação; seu id fica congelado em meeting_minutes.required_approver_ids. Somente ele aprova ou reprova aquela versão. |
| Provedor Google | Sistema externo | — | Sistema externo que emite o ID token OpenID Connect validado pela API (google-auth-library). |
| Servidor SMTP | Sistema externo | — | Sistema externo que entrega os códigos de ativação e de recuperação enviados por services/mailer.js. |
| Serviço biométrico do aparelho | Sistema externo | — | Biometria do sistema operacional (expo-local-authentication / SecureStore com requireAuthentication). Confirma a identidade localmente; o servidor não recebe prova biométrica. |

A especialização segue a UML: o ator filho pode executar todos os casos de uso do pai. Exemplo: o Aprovador da ata é um Participante da reunião, que por sua vez é um Convidado da reunião. "Presidente da comissão" é o nome usado no aplicativo para o coordenador da comissão ou o proprietário da organização quando gerenciam a reunião.

## 3. Diagramas de casos de uso

Cada requisito funcional aparece em exatamente um diagrama, com o mesmo identificador e nome usados nas fichas. As linhas são associações entre o ator e o caso de uso de que participa; atores à esquerda iniciam o caso de uso e sistemas externos (estereótipo «sistema») são acionados por ele. Triângulo vazio indica especialização de ator.

### 3.1. Contas, acesso e perfil

![Contas, acesso e perfil](Diagramas/ENTREGA_DEFINITIVA/renderizados/uc-contas.svg)

Casos de uso: [RF07](#rf07), [RF21](#rf21), [RF19](#rf19), [RF20](#rf20), [RF11](#rf11), [RF26](#rf26), [RF10](#rf10), [RF12](#rf12), [RF13](#rf13), [RF18](#rf18). [Fonte PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/uc-contas.puml).

### 3.2. Organizações, membros e comissões

![Organizações, membros e comissões](Diagramas/ENTREGA_DEFINITIVA/renderizados/uc-organizacoes.svg)

Casos de uso: [RF01](#rf01), [RF28](#rf28), [RF02](#rf02), [RF03](#rf03), [RF27](#rf27), [RF08](#rf08), [RF09](#rf09), [RF23](#rf23), [RF24](#rf24), [RF22](#rf22), [RF04](#rf04), [RF05](#rf05), [RF06](#rf06). [Fonte PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/uc-organizacoes.puml).

### 3.3. Reuniões, convites, presença e arquivos

![Reuniões, convites, presença e arquivos](Diagramas/ENTREGA_DEFINITIVA/renderizados/uc-reunioes.svg)

Casos de uso: [RF02.01](#rf0201), [RF02.02](#rf0202), [RF03.07](#rf0307), [RF03.06](#rf0306), [RF02.03](#rf0203), [RF02.04](#rf0204), [RF02.05](#rf0205), [RF03.09](#rf0309), [RF03.10](#rf0310), [RF02.06](#rf0206), [RF03.11](#rf0311), [RF03.08](#rf0308). [Fonte PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/uc-reunioes.puml).

### 3.4. Atas, votações e resultados

![Atas, votações e resultados](Diagramas/ENTREGA_DEFINITIVA/renderizados/uc-atas-votacoes.svg)

Casos de uso: [RF02.07](#rf0207), [RF02.08](#rf0208), [RF02.09](#rf0209), [RF02.10](#rf0210), [RF03.01](#rf0301), [RF03.02](#rf0302), [RF03.03](#rf0303), [RF03.12](#rf0312). [Fonte PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/uc-atas-votacoes.puml).

### 3.5. Consultas, sincronização e operação

![Consultas, sincronização e operação](Diagramas/ENTREGA_DEFINITIVA/renderizados/uc-consultas.svg)

Casos de uso: [RF03.04](#rf0304), [RF03.05](#rf0305), [RF25](#rf25), [RF15](#rf15), [RF14](#rf14), [RF16](#rf16), [RF17](#rf17). [Fonte PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/uc-consultas.puml).

## 4. Requisitos funcionais

| ID | Nome | Ator principal | Requisito |
| --- | --- | --- | --- |
| [RF07](#rf07) | Cadastrar conta local | Visitante | O sistema deve permitir que o visitante crie uma conta informando nome completo (obrigatório, até 120 caracteres), e-mail (obrigatório, formato nome@dominio, até 150 caracteres, gravado em minúsculas e sem espaços), telefone opcional (DDD + 8 ou 9 dígitos, gravado no formato (00) 00000-0000) e senha com no mínimo 8 caracteres repetida no campo de confirmação. O sistema deve recusar e-mail já cadastrado, gerar um código de ativação aleatório de 6 dígitos válido por 15 minutos, enviá-lo ao e-mail informado e somente então gravar a conta com a senha protegida por hash bcrypt e a situação "e-mail não verificado". Se o envio do e-mail falhar, nenhuma conta deve ser criada. |
| [RF21](#rf21) | Ativar conta e reenviar código | Visitante | O sistema deve ativar a conta local quando o visitante informar o e-mail cadastrado e o código de 6 dígitos recebido, desde que o código corresponda ao último código emitido e ainda esteja dentro dos 15 minutos de validade; após a ativação o código deve ser apagado e não pode ser reutilizado. O sistema deve permitir solicitar o reenvio de um novo código para contas ainda não ativadas, respondendo sempre com a mesma mensagem genérica, exista ou não uma conta pendente para o e-mail, e deve limitar as tentativas de ativação a 5 e os reenvios a 3 por janela de 300 segundos. |
| [RF19](#rf19) | Entrar com e-mail e senha | Visitante | O sistema deve autenticar o visitante que informar e-mail válido e senha, comparando a senha com o hash bcrypt gravado, e somente para contas com e-mail verificado. Em caso de sucesso deve emitir um token de sessão aleatório de 32 bytes (64 caracteres hexadecimais), válido por 7 dias, guardar no banco apenas o hash SHA-256 desse token, devolver o perfil sem a senha e carregar os dados autorizados da pessoa. O sistema deve informar separadamente usuário inexistente, senha incorreta e conta não ativada, e limitar as tentativas a 10 por janela de 120 segundos por IP e por e-mail. |
| [RF20](#rf20) | Entrar ou cadastrar com Google | Visitante | O sistema deve permitir que o visitante entre com uma conta Google: o aplicativo obtém um ID token do Google e o servidor deve validá-lo contra os Client IDs configurados em GOOGLE_OAUTH_CLIENT_IDS, exigindo identificador (sub) e e-mail verificado. Se já existir conta com o mesmo e-mail, o sistema deve vinculá-la ao identificador Google e marcá-la como verificada; se não existir, deve criar uma conta nova com o nome do Google (até 120 caracteres), senha aleatória inutilizável e e-mail verificado. Em ambos os casos deve emitir sessão de 7 dias como em RF19. O sistema deve recusar e-mail já vinculado a outra conta Google. |
| [RF11](#rf11) | Recuperar senha por código enviado por e-mail | Visitante | O sistema deve permitir que o visitante redefina a senha em duas etapas. Na primeira, informa o e-mail cadastrado; se houver conta, o sistema deve gerar um código aleatório de 6 dígitos válido por 15 minutos, gravar somente o hash SHA-256 do código e enviá-lo por e-mail, respondendo com a mesma mensagem genérica exista ou não a conta. Na segunda, o visitante informa o código, a nova senha (mínimo de 8 caracteres) e a confirmação; o sistema deve aceitar o código uma única vez, gravar o novo hash bcrypt, apagar o código e encerrar todas as sessões abertas da conta. O sistema deve limitar a 3 os pedidos de código e a 5 as tentativas de redefinição por janela de 300 segundos. |
| [RF26](#rf26) | Reabrir sessão com biometria | Visitante | O sistema deve pedir, ao abrir o aplicativo em um aparelho onde uma sessão foi guardada no armazenamento protegido (SecureStore com autenticação obrigatória), a biometria do aparelho para liberar o token e então confirmar a sessão no servidor consultando o perfil da pessoa. Se a sessão ainda for válida, deve abrir o aplicativo diretamente com os dados autorizados; se a biometria for cancelada ou indisponível, ou se o servidor recusar a sessão, deve apagar o token guardado e mostrar a tela de entrada. A biometria não é enviada ao servidor. |
| [RF10](#rf10) | Trocar senha | Usuário autenticado | O sistema deve permitir que o usuário autenticado altere a própria senha informando a senha atual, a nova senha (mínimo de 8 caracteres) e a confirmação igual à nova senha. O sistema deve conferir a senha atual com o hash gravado, gravar o novo hash bcrypt, encerrar todas as sessões da conta (inclusive a atual) e exigir novo login. As tentativas devem ser limitadas a 10 por janela de 120 segundos. |
| [RF12](#rf12) | Alterar nome e telefone com confirmação biométrica | Usuário autenticado | O sistema deve permitir que o usuário autenticado altere o próprio nome (obrigatório) e telefone (opcional; DDD + 8 ou 9 dígitos, gravado como (00) 00000-0000), mediante confirmação por biometria forte do aparelho antes do envio. O e-mail de acesso não pode ser alterado por este formulário. O servidor deve aceitar a alteração somente para a conta da própria sessão e devolver o perfil atualizado, que passa a ser exibido após a sincronização. |
| [RF13](#rf13) | Escolher tema claro ou escuro | Usuário autenticado | O sistema deve permitir que o usuário autenticado escolha o tema Claro (LIGHT) ou Escuro (DARK), gravar a preferência na própria conta no servidor e aplicá-la ao aplicativo somente depois da confirmação da API, mantendo-a nas próximas sessões e em outros aparelhos. Antes do login, o aplicativo deve seguir o tema do sistema operacional. |
| [RF18](#rf18) | Sair e limpar os dados locais | Usuário autenticado | O sistema deve permitir que o usuário autenticado encerre a sessão: a API deve apagar a sessão atual do banco e o aplicativo deve descartar o token em memória e no armazenamento protegido, substituir o cache local por dados vazios e voltar à tela de entrada. Os dados do servidor não devem ser alterados. |
| [RF01](#rf01) | Cadastrar organização | Usuário autenticado | O sistema deve permitir que o usuário autenticado cadastre uma organização informando nome (obrigatório) e CNPJ (obrigatório, exatamente 14 dígitos, digitado com máscara 00.000.000/0000-00 e gravado somente com os dígitos), após confirmar os dados em uma caixa de diálogo. O sistema deve definir o usuário da sessão como proprietário, gravar a organização na situação Pendente (PENDING) até a decisão do administrador (RF02) e recusar nome igual (sem diferenciar maiúsculas/minúsculas e espaços nas pontas) ou CNPJ já cadastrado. |
| [RF28](#rf28) | Alterar nome e CNPJ da organização | Proprietário da organização | O sistema deve permitir que o proprietário altere o nome e o CNPJ da própria organização, com as mesmas regras de preenchimento do cadastro (nome obrigatório; CNPJ com 14 dígitos gravado sem pontuação), após confirmação. Somente o proprietário atual pode alterar; a situação e o proprietário não mudam nesta operação. |
| [RF02](#rf02) | Aprovar ou recusar organização | Administrador do sistema | O sistema deve permitir que o administrador do sistema altere a situação de qualquer organização para Aprovada (APPROVED), Recusada (REJECTED) ou Pendente (PENDING), após confirmação. Somente organizações aprovadas aparecem no diretório para solicitação de ingresso e liberam ao proprietário as funções de gestão (comissões, membros e reuniões) no aplicativo. Usuários que não são administradores devem ser impedidos. |
| [RF03](#rf03) | Listar e excluir organizações | Administrador do sistema | O sistema deve exibir ao administrador do sistema todas as organizações, com nome, CNPJ e situação, e permitir excluir uma organização após confirmação. A exclusão deve remover em cascata, conforme as chaves estrangeiras do banco, as comissões, vínculos, reuniões e registros dependentes. Usuários comuns devem ver somente as organizações aprovadas e as que possuem, e não podem excluir organizações. |
| [RF27](#rf27) | Excluir conta de usuário | Administrador do sistema | O sistema deve permitir que o administrador do sistema exclua a conta de outro usuário, após confirmação, desde que a exclusão não apague histórico protegido. O sistema deve recusar a exclusão da própria conta, de contas de outros administradores (bloqueado na tela), de quem coordena alguma comissão, de quem tem votos registrados, de quem é aprovador de ata em aprovação ou aprovada e de quem é responsável por reuniões ou atas referenciadas. |
| [RF08](#rf08) | Solicitar e decidir ingresso na organização | Usuário autenticado | O sistema deve permitir que o usuário autenticado pesquise as organizações aprovadas por nome ou CNPJ e solicite ingresso em uma delas, criando uma solicitação Pendente com cargo Membro; uma segunda solicitação para a mesma organização deve devolver a solicitação existente em vez de duplicar. O sistema deve permitir que o proprietário da organização (ou o administrador do sistema) aprove ou recuse a solicitação; somente após a aprovação a pessoa passa a ver os dados da organização e pode ser incluída em comissões. Convites enviados pelo proprietário (RF23) só podem ser recusados por ele enquanto o destinatário não responder. |
| [RF09](#rf09) | Alterar cargo e remover membro da organização | Proprietário da organização | O sistema deve permitir que o proprietário altere o cargo organizacional de um membro aprovado entre Membro (MEMBER) e Coordenador (COORDINATOR) e remova um membro, mudando o vínculo para Revogado (REVOKED) após confirmação. O sistema deve impedir a remoção de quem ainda coordena alguma comissão da organização, exigindo primeiro a transferência da coordenação (RF06). |
| [RF23](#rf23) | Convidar conta existente para a organização | Proprietário da organização | O sistema deve permitir que o proprietário convide para a organização uma pessoa que já possui conta ativada, informando o e-mail dela. O sistema deve criar um convite pendente (vínculo PENDING, cargo Membro, com o autor do convite registrado) que aparece para o destinatário no aplicativo; o convite é interno e não envia e-mail. Deve recusar e-mail sem conta ativa, o próprio proprietário e pessoa que já tenha vínculo ou convite na organização. |
| [RF24](#rf24) | Aceitar ou recusar convite de organização | Usuário autenticado | O sistema deve exibir ao usuário autenticado os convites de organização pendentes endereçados a ele e permitir aceitá-los ou recusá-los. Ao aceitar, o vínculo deve passar a Aprovado (APPROVED) com o convite marcado como aceito; ao recusar, deve passar a Recusado (REJECTED). Somente o próprio destinatário pode responder, e apenas convites ainda pendentes. |
| [RF22](#rf22) | Transferir propriedade da organização | Proprietário da organização | O sistema deve permitir que o proprietário transfira a propriedade da organização a um membro com vínculo aprovado, após confirmação. A transferência deve ocorrer em uma única transação: o novo membro passa a ser o proprietário e o antigo proprietário permanece na organização como membro aprovado. Somente o proprietário atual pode transferir e o destino não pode ser ele mesmo. |
| [RF04](#rf04) | Criar comissão | Proprietário da organização | O sistema deve permitir que o proprietário de uma organização aprovada crie uma comissão ou grupo de trabalho informando nome (obrigatório e diferente dos nomes já existentes na organização), tipo (Comissão ou Grupo de trabalho; padrão Comissão) e descrição opcional. A comissão deve ser criada ativa e o proprietário deve ser incluído automaticamente como coordenador. A criação deve ser transacional: se a inclusão do coordenador falhar, a comissão não é criada. |
| [RF05](#rf05) | Editar, ativar/inativar e excluir comissão | Proprietário da organização | O sistema deve permitir que o proprietário edite nome (obrigatório), tipo, descrição e situação (Ativa ou Inativa) de uma comissão da sua organização, alterne a situação diretamente pela lista e exclua a comissão após confirmação. O sistema deve impedir a exclusão de comissão que já tenha reuniões, orientando a marcá-la como inativa para preservar o histórico. |
| [RF06](#rf06) | Gerenciar integrantes e coordenador da comissão | Proprietário da organização | O sistema deve permitir que o proprietário adicione à comissão membros aprovados da organização (ou ele próprio), remova integrantes e defina o coordenador. Cada comissão deve ter no máximo um coordenador: ao promover um integrante, o coordenador anterior deve passar automaticamente a membro na mesma transação. O sistema deve impedir remover ou rebaixar o coordenador atual sem antes escolher outro e impedir adicionar quem não tem acesso aprovado à organização ou já integra a comissão. |
| [RF02.01](#rf0201) | Agendar reunião da comissão | Presidente da comissão | O sistema deve permitir que o presidente da comissão agende uma reunião informando título (obrigatório, até 160 caracteres), pauta (obrigatória, até 10.000 caracteres), início e término (data e hora no fuso do aparelho, início no futuro e término posterior ao início), local opcional (até 300 caracteres) e detalhes opcionais (até 4.000 caracteres). Cada erro de preenchimento deve ser exibido junto ao campo correspondente. A reunião e todos os convites devem ser gravados em uma única transação e o próprio presidente deve ficar registrado como convidado com presença confirmada. |
| [RF02.02](#rf0202) | Selecionar convidados no agendamento | Presidente da comissão | O sistema deve listar no formulário de agendamento os integrantes da comissão, todos selecionados inicialmente, e permitir que o presidente marque ou desmarque cada pessoa (ou todas). O sistema deve aceitar como convidados somente integrantes da comissão, ignorar repetições e convidar automaticamente o próprio presidente. Os convidados recebem o convite com situação Convidado (INVITED) até responderem (RF02.03). |
| [RF03.07](#rf0307) | Agendar reunião de dia todo com local e detalhes | Presidente da comissão | O sistema deve permitir marcar a reunião como "dia todo", escolhendo apenas o primeiro e o último dia: o início deve ser a meia-noite do primeiro dia e o término a meia-noite do dia seguinte ao último, no fuso do aparelho, abrangendo pelo menos um dia de calendário (23 horas ou mais, para considerar o horário de verão). Para dia todo, o sistema deve aceitar o dia de hoje e recusar datas cujo término já passou. O sistema deve aceitar local (até 300 caracteres) e detalhes (até 4.000 caracteres) opcionais em qualquer reunião, exibindo-os no cartão da reunião. |
| [RF03.06](#rf0306) | Editar reunião ainda não iniciada | Presidente da comissão | O sistema deve permitir que o presidente edite título, pauta, início, término, dia todo, local, detalhes e convidados de uma reunião que ainda não começou e não tem presença registrada, com as mesmas validações do agendamento. Ao salvar, os convidados removidos devem perder o convite, os novos devem ser convidados (somente integrantes da comissão; o autor e quem edita são mantidos) e todos os convidados, exceto quem editou, devem voltar à situação Convidado para confirmar novamente a participação. |
| [RF02.03](#rf0203) | Responder convite de reunião | Convidado da reunião | O sistema deve permitir que o convidado aceite ou recuse o convite de uma reunião até o horário de término, podendo mudar a resposta nesse período, e registrar o instante da resposta. O sistema deve impedir recusar depois que a entrada da pessoa já foi registrada e impedir responder por outra pessoa. |
| [RF02.04](#rf0204) | Registrar entrada na reunião | Convidado da reunião | O sistema deve permitir que o convidado com convite aceito registre a própria entrada somente durante o horário da reunião (do início até antes do término), após confirmar a identidade com a biometria do aparelho. O horário deve ser o do servidor e o registro deve guardar quem registrou e o método (SELF). Se a pessoa já estiver presente, o registro existente deve ser devolvido sem duplicar; se havia saído, deve poder voltar, mantendo o horário da primeira entrada. Novas entradas devem ser recusadas enquanto a ata estiver em aprovação ou aprovada. Quem não tiver biometria pode usar o código temporário (RF03.09) ou pedir o registro ao presidente (RF03.10). |
| [RF02.05](#rf0205) | Registrar saída da reunião | Participante da reunião | O sistema deve permitir que o participante com entrada registrada registre a própria saída durante o horário da reunião, após confirmação biométrica, gravando o horário do servidor, quem registrou e o método. A saída só pode ser registrada se houver entrada e ainda não houver saída; depois de sair, a pessoa pode registrar nova entrada (RF02.04). |
| [RF03.09](#rf0309) | Registrar presença por código temporário | Presidente da comissão | O sistema deve permitir que o presidente gere, durante a reunião, um código numérico aleatório de 6 dígitos válido por 10 minutos ou até o término da reunião (o que ocorrer primeiro); gerar outro código substitui o anterior. O sistema deve guardar somente o hash do código e permitir que o convidado registre entrada ou saída informando esse código, como alternativa à biometria, com as mesmas regras de RF02.04 e RF02.05 e método CODE. As tentativas com código devem ser limitadas a 5 por janela de 900 segundos. |
| [RF03.10](#rf0310) | Registrar presença de convidado pelo presidente | Presidente da comissão | O sistema deve permitir que o presidente registre a entrada, a saída e o retorno de qualquer convidado que aceitou o convite, somente durante o horário da reunião, gravando o presidente como responsável pelo registro e o método CHAIR. As mesmas regras de entrada e saída de RF02.04 e RF02.05 se aplicam, inclusive o bloqueio de novas entradas durante a aprovação da ata. |
| [RF02.06](#rf0206) | Consultar e compartilhar lista de presença | Presidente da comissão | O sistema deve exibir ao presidente e aos convidados da reunião a lista de presença com todos os convidados, a situação de cada convite e os horários de entrada e saída, e permitir gerar a versão atualizada pelo servidor e compartilhá-la como texto pelo menu de compartilhamento do aparelho (ou copiá-la da tela quando o compartilhamento não estiver disponível). Pessoas sem convite e sem papel de presidente devem ser impedidas. |
| [RF03.11](#rf0311) | Exportar lista de presença em PDF | Presidente da comissão | O sistema deve gerar no servidor um PDF da lista de presença com título, organização, comissão e horários da reunião e, para cada convidado, o nome, a situação do convite e os horários de entrada e saída, disponível ao presidente, aos convidados e aos membros aprovados da organização. O download deve ser aberto no navegador por meio de um ticket vinculado à sessão e ao endereço do PDF, válido por 60 segundos, e não deve ser armazenado em cache. |
| [RF03.08](#rf0308) | Compartilhar anexos da reunião | Presidente da comissão | O sistema deve permitir que o presidente anexe à reunião até 10 arquivos dos tipos PDF, PNG, JPEG ou TXT, com no máximo 5 MB cada e nome de até 160 caracteres sem barras ou caracteres de controle, conferindo o tipo pelo conteúdo do arquivo (assinatura do PDF, PNG e JPEG). O sistema deve listar os anexos com nome e tamanho a presidente, convidados e membros aprovados da organização e permitir que baixem cada arquivo por ticket temporário de 60 segundos. |
| [RF02.07](#rf0207) | Redigir ou corrigir a ata | Presidente da comissão | O sistema deve permitir que o presidente escreva e salve o texto da ata da reunião, com 1 a 50.000 caracteres, na situação Rascunho (DRAFT). Salvar o mesmo texto de um rascunho não deve criar nova versão. Ao salvar uma correção de ata Em aprovação ou Reprovada, o sistema deve incrementar a versão, apagar as decisões da versão anterior, limpar a lista de aprovadores e voltar a situação para Rascunho. Uma ata aprovada não pode ser alterada. |
| [RF02.08](#rf0208) | Enviar ata para aprovação | Presidente da comissão | O sistema deve permitir que o presidente envie o rascunho salvo da ata para aprovação, após confirmação, somente quando houver pelo menos um participante com entrada registrada. No envio, o sistema deve congelar como aprovadores todas as pessoas com entrada registrada naquele instante (inclusive o presidente, se estiver presente), mudar a situação para Em aprovação (IN_REVIEW), registrar a data do envio e bloquear novas entradas na reunião enquanto a ata estiver em aprovação ou aprovada. |
| [RF02.09](#rf0209) | Aprovar ou reprovar a versão da ata | Aprovador da ata | O sistema deve permitir que cada aprovador congelado no envio aprove ou reprove a versão atual da ata em aprovação, após confirmação, com comentário opcional de até 2.000 caracteres, informando a versão lida. Uma reprovação deve mudar a situação para Reprovada (REJECTED) imediatamente; quando todos os aprovadores tiverem aprovado a mesma versão, a situação deve mudar para Aprovada (APPROVED) com a data da aprovação. O sistema deve recusar decisões sobre versão desatualizada, sobre ata que não está em aprovação e de quem não é aprovador, inclusive do presidente que não estava presente. |
| [RF02.10](#rf0210) | Gerar PDF da ata | Presidente da comissão | O sistema deve gerar no servidor o PDF da versão salva da ata, contendo reunião (título, pauta e horários), comissão, organização, autor e último editor, versão, situação, presentes com horários e decisões dos aprovadores, com datas no fuso horário do aparelho (padrão America/Sao_Paulo). O PDF deve estar disponível ao presidente e aos convidados, ser gerado somente se a versão pedida for a atual, identificar atas não aprovadas como documento não final e ser aberto no navegador por ticket vinculado à sessão e válido por 60 segundos. |
| [RF03.01](#rf0301) | Abrir votação | Presidente da comissão | O sistema deve permitir que o presidente abra uma votação na reunião, somente depois de haver pelo menos uma entrada registrada, informando uma pergunta (até 500 caracteres), de 2 a 8 propostas diferentes entre si (até 160 caracteres cada, uma por linha), a identificação dos votos — aberta (PUBLIC: os nomes aparecem com a escolha) ou fechada (SECRET: só a contagem) — e se os resultados ficam ocultos até o encerramento. O sistema deve acrescentar automaticamente as escolhas "Em branco" e "Nulo" ao final, recusar essas palavras como propostas e manter a configuração imutável. A votação é independente da aprovação da ata. |
| [RF03.02](#rf0302) | Votar ou alterar o voto | Participante da reunião | O sistema deve permitir que o participante com entrada registrada escolha uma única opção (inclusive Em branco ou Nulo) em cada votação aberta e altere a escolha enquanto a votação estiver aberta, mantendo um voto por pessoa e votação. O participante deve sempre ver o próprio voto; a contagem por opção deve ser exibida durante a votação somente se os resultados não estiverem ocultos, e os nomes dos votantes somente em votação aberta (PUBLIC) com resultados visíveis. |
| [RF03.03](#rf0303) | Encerrar votação | Presidente da comissão | O sistema deve permitir que o presidente encerre uma votação aberta, após confirmação, registrando a data de encerramento. Depois de encerrada, nenhum voto pode ser registrado ou alterado, os resultados ocultos passam a ser exibidos e o resultado permanece disponível para consulta e no relatório de resultados (RF03.12). |
| [RF03.12](#rf0312) | Gerar relatório de resultados da reunião | Presidente da comissão | O sistema deve gerar, para o presidente e os convidados, um relatório da reunião com título, pauta, horários, comissão, organização, quantidade de presentes, texto, situação e versão da ata e a apuração de cada votação (pergunta, situação, contagem por opção e, em votação aberta, os votos identificados), respeitando as mesmas regras de visibilidade de RF03.02 e identificando apurações ainda em andamento como parciais. O relatório deve ser exibido como texto para copiar e enviado ao menu de compartilhamento do aparelho, sem ser armazenado em cache. |
| [RF03.04](#rf0304) | Consultar relatório individual de participação | Usuário autenticado | O sistema deve exibir ao usuário autenticado um relatório individual com: as organizações a que pertence e o papel em cada uma (proprietário, membro ou coordenador); as comissões de que participa e o papel (integrante ou coordenador); e as reuniões em que teve entrada registrada, com título, organização, comissão, início e término previstos, horários de entrada e saída e situação da ata, da mais recente para a mais antiga. O relatório deve usar somente a identidade da sessão, não incluir reuniões em que a pessoa apenas foi convidada e poder ser atualizado e compartilhado como texto. |
| [RF03.05](#rf0305) | Consultar manual do usuário | Usuário autenticado | O sistema deve disponibilizar, na aba Manual, um manual de utilização embutido no aplicativo, consultável sem conexão com a API, com introdução, descrição dos perfis de usuário, capítulos com passo a passo (criar conta e entrar; perfil e preferências; participar de uma organização; cadastrar e administrar a organização; comissões; agendar e editar reuniões; convite e presença; arquivos e lista de presença; votações; ata; relatório individual; administração do sistema), perguntas frequentes e glossário, cada parte expansível ao toque. O mesmo conteúdo deve poder ser exportado para o documento do manual (docs/guias/MANUAL_DO_USUARIO.md). |
| [RF25](#rf25) | Sincronizar os dados autorizados | Usuário autenticado | O sistema deve carregar do servidor, após o login e a cada ação que altera dados ou ao tocar Atualizar, um retrato dos dados que a pessoa pode ver: organizações próprias, vinculadas e o diretório de organizações aprovadas; solicitações próprias ou da organização que possui; comissões e integrantes dessas organizações; reuniões em que é convidada ou que gerencia, com convites, presença, atas, decisões, votações e o próprio voto; e as pessoas relacionadas. O administrador do sistema recebe todos os dados. O cache local deve guardar esse retrato sem senhas, tokens ou segredos e nunca substituir a autenticação no servidor. |
| [RF15](#rf15) | Consultar contadores administrativos | Administrador do sistema | O sistema deve exibir ao administrador do sistema, na tela Sistema, um relatório resumido com a quantidade total de usuários, organizações, comissões e solicitações de ingresso pendentes, calculados a partir dos dados sincronizados sem filtro (RF25). |
| [RF14](#rf14) | Consultar informações operacionais do servidor | Administrador do sistema | O sistema deve exibir ao administrador do sistema as informações reais do servidor em execução: nome e versão da API, versão do Node.js, horário de início e tempo online do processo, processo (PID, plataforma, arquitetura, se roda em container Docker ou máquina local, ambiente e porta), memória do host e da API, conexões (sessões ativas, conexões do banco e pool), quantidade e tamanho dos anexos e o banco (situação, nome, versão, horário e tempo de resposta). Usuários sem papel de administrador devem ser impedidos. |
| [RF16](#rf16) | Verificar disponibilidade do servidor | Administrador do sistema | O sistema deve permitir que o administrador do sistema verifique, a pedido, se a API e o banco de dados estão respondendo, exibindo o tempo online da API e a situação do banco e recarregando as informações operacionais (RF14). O botão deve ficar bloqueado até a resposta. O aplicativo não reinicia processos: reinício é tarefa operacional feita no Docker. |
| [RF17](#rf17) | Consultar marcos de inicialização | Administrador do sistema | O sistema deve exibir ao administrador do sistema a data e hora em que a instalação foi inicializada (primeira aplicação da migração, gravada uma única vez em system_metadata) e a data e hora em que o processo atual da API foi iniciado, sem alterar esses valores em consultas ou reinícios. |

## 5. Fichas dos casos de uso

O critério de aceite de cada ficha é: com as pré-condições satisfeitas, o fluxo principal produz os dados indicados em "Dados gravados"; cada alternativa produz a resposta indicada, sem gravação parcial.

<a id="rf07"></a>

### RF07 — Cadastrar conta local

O sistema deve permitir que o visitante crie uma conta informando nome completo (obrigatório, até 120 caracteres), e-mail (obrigatório, formato nome@dominio, até 150 caracteres, gravado em minúsculas e sem espaços), telefone opcional (DDD + 8 ou 9 dígitos, gravado no formato (00) 00000-0000) e senha com no mínimo 8 caracteres repetida no campo de confirmação. O sistema deve recusar e-mail já cadastrado, gerar um código de ativação aleatório de 6 dígitos válido por 15 minutos, enviá-lo ao e-mail informado e somente então gravar a conta com a senha protegida por hash bcrypt e a situação "e-mail não verificado". Se o envio do e-mail falhar, nenhuma conta deve ser criada.

| Campo | Especificação |
| --- | --- |
| Ator principal | Visitante |
| Atores secundários | Servidor SMTP |
| Tela e gatilho | Tela de entrada → aba Criar conta → botão Criar conta |
| Pré-condições | Nenhuma sessão aberta. Servidor SMTP configurado no backend. |
| Contrato HTTP | POST /auth/register |
| Dados gravados | users: name, email, phone, password_hash, system_role = USER, theme = LIGHT, email_verified = FALSE, activation_hash, activation_expires = agora + 15 min. |
| Diagrama de sequência | [seq-cadastro](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-cadastro.svg) |

**Fluxo principal**

1. O visitante preenche nome, e-mail, telefone (opcional), senha e confirmação.
2. A tela valida os campos e exibe a mensagem ao lado do campo com erro; App.registerUser() repete a validação (validateRegistration).
3. services/api.js envia POST /api/auth/register.
4. A API normaliza o e-mail, verifica duplicidade, valida senha e telefone (normalizePhone) e gera o código.
5. A API envia o código por services/mailer.js (sendActivationEmail) e, com o envio aceito, insere o usuário com email_verified = FALSE e o hash SHA-256 do código.
6. O aplicativo abre a etapa Ativar conta já com o e-mail preenchido (continua em RF21).

**Alternativas e exceções**

- E-mail já cadastrado: HTTP 409 "Este e-mail já está cadastrado."
- Nome vazio, e-mail inválido ou senha com menos de 8 caracteres: HTTP 400; telefone com quantidade de dígitos diferente de 10 ou 11: HTTP 400 com o formato esperado.
- Falha no envio do e-mail: HTTP 503 e a conta não é criada.

<a id="rf21"></a>

### RF21 — Ativar conta e reenviar código

O sistema deve ativar a conta local quando o visitante informar o e-mail cadastrado e o código de 6 dígitos recebido, desde que o código corresponda ao último código emitido e ainda esteja dentro dos 15 minutos de validade; após a ativação o código deve ser apagado e não pode ser reutilizado. O sistema deve permitir solicitar o reenvio de um novo código para contas ainda não ativadas, respondendo sempre com a mesma mensagem genérica, exista ou não uma conta pendente para o e-mail, e deve limitar as tentativas de ativação a 5 e os reenvios a 3 por janela de 300 segundos.

| Campo | Especificação |
| --- | --- |
| Ator principal | Visitante |
| Atores secundários | Servidor SMTP |
| Tela e gatilho | Tela de entrada → Ativar conta → botões Ativar conta / Reenviar código |
| Pré-condições | Conta criada por RF07 e ainda não ativada. |
| Contrato HTTP | POST /auth/verify-email; POST /auth/resend-activation |
| Dados gravados | users.email_verified = TRUE; activation_hash e activation_expires nulos. No reenvio, novos activation_hash/activation_expires. |
| Diagrama de sequência | [seq-cadastro](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-cadastro.svg) |

**Fluxo principal**

1. O visitante informa e-mail e código e toca Ativar conta.
2. LoginScreen chama authRequest("verify-email") em services/api.js → POST /api/auth/verify-email.
3. A API compara o SHA-256 do código com activation_hash e confere activation_expires.
4. A API marca email_verified = TRUE e apaga activation_hash e activation_expires.
5. Para reenviar, a tela chama authRequest("resend-activation"); a API gera outro código, envia por e-mail e substitui o hash e a validade.

**Alternativas e exceções**

- Código incorreto, expirado ou já usado: HTTP 400 "Código inválido ou expirado."
- E-mail sem conta pendente no reenvio: mesma resposta de sucesso genérica, sem envio (não revela se a conta existe).
- Falha de envio no reenvio: HTTP 503 e o código anterior permanece.
- Limites excedidos: HTTP 429.

<a id="rf19"></a>

### RF19 — Entrar com e-mail e senha

O sistema deve autenticar o visitante que informar e-mail válido e senha, comparando a senha com o hash bcrypt gravado, e somente para contas com e-mail verificado. Em caso de sucesso deve emitir um token de sessão aleatório de 32 bytes (64 caracteres hexadecimais), válido por 7 dias, guardar no banco apenas o hash SHA-256 desse token, devolver o perfil sem a senha e carregar os dados autorizados da pessoa. O sistema deve informar separadamente usuário inexistente, senha incorreta e conta não ativada, e limitar as tentativas a 10 por janela de 120 segundos por IP e por e-mail.

| Campo | Especificação |
| --- | --- |
| Ator principal | Visitante |
| Atores secundários | — |
| Tela e gatilho | Tela de entrada → aba Entrar → botão Entrar |
| Pré-condições | Conta ativada (RF21) ou criada pelo Google. |
| Contrato HTTP | POST /auth/login; GET /sync |
| Dados gravados | auth_sessions: token_hash, user_id, expires_at = agora + 7 dias. |
| Diagrama de sequência | [seq-login](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-login.svg) |

**Fluxo principal**

1. O visitante informa e-mail e senha; App.login() valida o formato (validateLogin).
2. loginWithApi() envia POST /api/auth/login.
3. A API busca o usuário pelo e-mail normalizado, executa bcrypt.compare e confere email_verified.
4. security.issueSession() grava o hash do token em auth_sessions com validade de 7 dias.
5. O aplicativo guarda o token (session.rememberSession: memória e, havendo biometria cadastrada, SecureStore protegido).
6. App.finishLogin() abre a tela inicial do perfil e useSynpleData.syncWithRemote() busca GET /api/sync (RF25).

**Alternativas e exceções**

- E-mail ou senha ausentes: HTTP 400.
- Usuário não encontrado ou senha incorreta: HTTP 401 com a mensagem correspondente.
- Conta não ativada: HTTP 403 com código EMAIL_NOT_VERIFIED.
- Mais de 10 tentativas na janela: HTTP 429 com Retry-After.
- Servidor indisponível: o aplicativo informa falha de comunicação; não há login offline.

<a id="rf20"></a>

### RF20 — Entrar ou cadastrar com Google

O sistema deve permitir que o visitante entre com uma conta Google: o aplicativo obtém um ID token do Google e o servidor deve validá-lo contra os Client IDs configurados em GOOGLE_OAUTH_CLIENT_IDS, exigindo identificador (sub) e e-mail verificado. Se já existir conta com o mesmo e-mail, o sistema deve vinculá-la ao identificador Google e marcá-la como verificada; se não existir, deve criar uma conta nova com o nome do Google (até 120 caracteres), senha aleatória inutilizável e e-mail verificado. Em ambos os casos deve emitir sessão de 7 dias como em RF19. O sistema deve recusar e-mail já vinculado a outra conta Google.

| Campo | Especificação |
| --- | --- |
| Ator principal | Visitante |
| Atores secundários | Provedor Google |
| Tela e gatilho | Tela de entrada → botão Entrar com Google |
| Pré-condições | Client IDs do Google configurados no aplicativo e no servidor; build de desenvolvimento ou produção (o Expo Go não suporta o login nativo). |
| Contrato HTTP | POST /auth/google |
| Dados gravados | users.google_id e email_verified = TRUE (vínculo) ou novo registro users; auth_sessions com a nova sessão. |
| Diagrama de sequência | [seq-google](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-google.svg) |

**Fluxo principal**

1. O visitante toca Entrar com Google; LoginScreen.startGoogleLogin() abre GoogleSignin.signIn() (Android/iOS) ou promptGoogleLogin() (web).
2. O Google devolve o ID token; App.loginWithGoogle(idToken) chama loginWithGoogleApi().
3. A API valida o token com googleOAuthClient.verifyIdToken() e lê e-mail e sub.
4. A API vincula a conta existente (UPDATE users SET google_id) ou cria a conta (INSERT users).
5. security.issueSession() emite a sessão; o aplicativo segue como em RF19 (finishLogin e sincronização).

**Alternativas e exceções**

- Google não configurado no servidor: HTTP 503.
- Token inválido, expirado ou de outro Client ID: HTTP 401.
- Conta Google sem e-mail verificado: HTTP 401.
- E-mail já associado a outra conta Google: HTTP 409.
- Pessoa cancela a janela do Google: nada é enviado ao servidor.

<a id="rf11"></a>

### RF11 — Recuperar senha por código enviado por e-mail

O sistema deve permitir que o visitante redefina a senha em duas etapas. Na primeira, informa o e-mail cadastrado; se houver conta, o sistema deve gerar um código aleatório de 6 dígitos válido por 15 minutos, gravar somente o hash SHA-256 do código e enviá-lo por e-mail, respondendo com a mesma mensagem genérica exista ou não a conta. Na segunda, o visitante informa o código, a nova senha (mínimo de 8 caracteres) e a confirmação; o sistema deve aceitar o código uma única vez, gravar o novo hash bcrypt, apagar o código e encerrar todas as sessões abertas da conta. O sistema deve limitar a 3 os pedidos de código e a 5 as tentativas de redefinição por janela de 300 segundos.

| Campo | Especificação |
| --- | --- |
| Ator principal | Visitante |
| Atores secundários | Servidor SMTP |
| Tela e gatilho | Tela de entrada → Esqueci minha senha → Enviar código por e-mail → Salvar nova senha |
| Pré-condições | Servidor SMTP configurado. |
| Contrato HTTP | POST /auth/forgot-password; POST /auth/reset-password |
| Dados gravados | users.password_hash atualizado; reset_token e reset_token_expires nulos; auth_sessions da conta removidas. |
| Diagrama de sequência | [seq-recuperacao](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-recuperacao.svg) |

**Fluxo principal**

1. O visitante informa o e-mail; App.recoverAccountFromLogin() valida o formato e chama requestPasswordResetWithApi() → POST /api/auth/forgot-password.
2. A API confere a configuração SMTP, busca a conta, grava reset_token (hash) e reset_token_expires e chama mailer.sendPasswordResetEmail().
3. O visitante informa código, nova senha e confirmação; App.resetPasswordFromLogin() confere tamanho e igualdade.
4. resetPasswordWithApi() envia POST /api/auth/reset-password; a API compara o hash, confere a validade e atualiza a senha de forma condicional (só se o código ainda for o mesmo e válido).
5. A API remove todas as linhas de auth_sessions da conta; o aplicativo pede novo login.

**Alternativas e exceções**

- E-mail em formato inválido: HTTP 400. SMTP não configurado: HTTP 503.
- Falha no envio do e-mail: o código gravado é desfeito e a API responde HTTP 502.
- Código incorreto, expirado ou já usado: HTTP 400; senha nova com menos de 8 caracteres: HTTP 400.
- Limites excedidos: HTTP 429.

<a id="rf26"></a>

### RF26 — Reabrir sessão com biometria

O sistema deve pedir, ao abrir o aplicativo em um aparelho onde uma sessão foi guardada no armazenamento protegido (SecureStore com autenticação obrigatória), a biometria do aparelho para liberar o token e então confirmar a sessão no servidor consultando o perfil da pessoa. Se a sessão ainda for válida, deve abrir o aplicativo diretamente com os dados autorizados; se a biometria for cancelada ou indisponível, ou se o servidor recusar a sessão, deve apagar o token guardado e mostrar a tela de entrada. A biometria não é enviada ao servidor.

| Campo | Especificação |
| --- | --- |
| Ator principal | Visitante |
| Atores secundários | Serviço biométrico do aparelho |
| Tela e gatilho | Abertura do aplicativo (efeito executado quando o cache local termina de carregar) |
| Pré-condições | Login anterior feito em aparelho com biometria cadastrada e build com os módulos nativos de SecureStore e LocalAuthentication. |
| Contrato HTTP | GET /auth/me |
| Dados gravados | Sem alteração no banco; token mantido em memória enquanto o aplicativo estiver aberto. |
| Diagrama de sequência | [seq-reabrir-sessao](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-reabrir-sessao.svg) |

**Fluxo principal**

1. App.js chama session.restoreSession(); o SecureStore solicita a biometria ao sistema operacional.
2. Com o token liberado, App.js chama authRequest("me", null, "GET") → GET /api/auth/me.
3. security.authenticate() confere o hash do token e a validade em auth_sessions; a rota devolve o perfil.
4. App.finishLogin() abre o aplicativo e sincroniza os dados (RF25).

**Alternativas e exceções**

- Biometria cancelada, aparelho sem biometria ou módulo nativo ausente: não há token; a tela de entrada é exibida.
- Sessão expirada ou revogada: HTTP 401; App.js chama clearSession() e mostra a tela de entrada.
- Na versão web não há armazenamento protegido: a sessão vive apenas em memória.

<a id="rf10"></a>

### RF10 — Trocar senha

O sistema deve permitir que o usuário autenticado altere a própria senha informando a senha atual, a nova senha (mínimo de 8 caracteres) e a confirmação igual à nova senha. O sistema deve conferir a senha atual com o hash gravado, gravar o novo hash bcrypt, encerrar todas as sessões da conta (inclusive a atual) e exigir novo login. As tentativas devem ser limitadas a 10 por janela de 120 segundos.

| Campo | Especificação |
| --- | --- |
| Ator principal | Usuário autenticado |
| Atores secundários | — |
| Tela e gatilho | Perfil → Alterar senha → botão Salvar nova senha |
| Pré-condições | Sessão válida. Conta com senha local (contas criadas pelo Google recebem senha aleatória e devem usar RF11 para definir uma). |
| Contrato HTTP | POST /auth/change-password |
| Dados gravados | users.password_hash e updated_at; auth_sessions do usuário removidas. |
| Diagrama de sequência | [seq-senha-tema](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-senha-tema.svg) |

**Fluxo principal**

1. O usuário informa senha atual, nova e confirmação; App.updatePassword() valida com validatePassword().
2. changePasswordWithApi() envia POST /api/auth/change-password com o token Bearer.
3. A API identifica o usuário pela sessão (req.auth.id), executa bcrypt.compare com a senha atual e grava o novo hash.
4. A API remove todas as sessões do usuário; o aplicativo executa App.logout() e informa que é preciso entrar novamente.

**Alternativas e exceções**

- Nova senha com menos de 8 caracteres ou campos ausentes: HTTP 400.
- Senha atual incorreta: HTTP 400 "Senha atual informada está incorreta."
- Confirmação diferente: bloqueado na tela, nada é enviado.
- Limite excedido: HTTP 429.

<a id="rf12"></a>

### RF12 — Alterar nome e telefone com confirmação biométrica

O sistema deve permitir que o usuário autenticado altere o próprio nome (obrigatório) e telefone (opcional; DDD + 8 ou 9 dígitos, gravado como (00) 00000-0000), mediante confirmação por biometria forte do aparelho antes do envio. O e-mail de acesso não pode ser alterado por este formulário. O servidor deve aceitar a alteração somente para a conta da própria sessão e devolver o perfil atualizado, que passa a ser exibido após a sincronização.

| Campo | Especificação |
| --- | --- |
| Ator principal | Usuário autenticado |
| Atores secundários | Serviço biométrico do aparelho |
| Tela e gatilho | Perfil → Dados pessoais → botão Salvar dados |
| Pré-condições | Sessão válida; aparelho com biometria cadastrada e build com expo-local-authentication. |
| Contrato HTTP | PUT /users/:id |
| Dados gravados | users.name, users.phone e updated_at. |
| Diagrama de sequência | [seq-perfil-biometria](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-perfil-biometria.svg) |

**Fluxo principal**

1. O usuário altera nome e/ou telefone; App.updateProfile() valida (validateUser e validatePhone) e confere que o e-mail não mudou.
2. session.confirmBiometric() solicita a biometria forte ao sistema operacional.
3. updateUserWithApi() envia PUT /api/users/:id com { name, phone }.
4. authorization.authorize() só permite quando :id é o usuário da sessão; routes/users.js normaliza o telefone (normalizePhone) e atualiza o registro.
5. App.js sincroniza (syncWithRemote) e confirma a alteração.

**Alternativas e exceções**

- Biometria cancelada, ausente ou não cadastrada: nada é enviado e a tela informa o motivo.
- E-mail diferente do atual: bloqueado na tela; na API, HTTP 400.
- Telefone inválido: HTTP 400. Alterar outra conta: HTTP 403.

<a id="rf13"></a>

### RF13 — Escolher tema claro ou escuro

O sistema deve permitir que o usuário autenticado escolha o tema Claro (LIGHT) ou Escuro (DARK), gravar a preferência na própria conta no servidor e aplicá-la ao aplicativo somente depois da confirmação da API, mantendo-a nas próximas sessões e em outros aparelhos. Antes do login, o aplicativo deve seguir o tema do sistema operacional.

| Campo | Especificação |
| --- | --- |
| Ator principal | Usuário autenticado |
| Atores secundários | — |
| Tela e gatilho | Perfil → Tema → botões Claro / Escuro |
| Pré-condições | Sessão válida. |
| Contrato HTTP | PUT /users/:id com { theme } |
| Dados gravados | users.theme = LIGHT \| DARK. |
| Diagrama de sequência | [seq-senha-tema](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-senha-tema.svg) |

**Fluxo principal**

1. O usuário toca Claro ou Escuro; App.setTheme(theme) chama updateUserWithApi(userId, { theme }).
2. routes/users.js valida o valor e grava users.theme.
3. App.js sincroniza os dados; o tema da conta passa a definir os estilos (getThemeStyles).

**Alternativas e exceções**

- Valor diferente de LIGHT/DARK: HTTP 400.
- Servidor indisponível: o tema não muda e a tela informa que a preferência não foi salva.

<a id="rf18"></a>

### RF18 — Sair e limpar os dados locais

O sistema deve permitir que o usuário autenticado encerre a sessão: a API deve apagar a sessão atual do banco e o aplicativo deve descartar o token em memória e no armazenamento protegido, substituir o cache local por dados vazios e voltar à tela de entrada. Os dados do servidor não devem ser alterados.

| Campo | Especificação |
| --- | --- |
| Ator principal | Usuário autenticado |
| Atores secundários | — |
| Tela e gatilho | Menu → Sair; ou Sistema → Limpar cache e sair (com confirmação) |
| Pré-condições | Sessão aberta no aplicativo. |
| Contrato HTTP | POST /auth/logout |
| Dados gravados | auth_sessions: linha da sessão removida. Cache AsyncStorage @synple:incremento-1 sem dados da pessoa. |
| Diagrama de sequência | [seq-saida](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-saida.svg) |

**Fluxo principal**

1. O usuário toca Sair (ou confirma Limpar cache e sair); App.logout() chama authRequest("logout") → POST /api/auth/logout.
2. routes/auth.js remove a linha de auth_sessions correspondente ao token.
3. App.js executa session.clearSession(), redefine os dados para EMPTY_DATA (gravados no cache sanitizado) e mostra a tela de entrada.

**Alternativas e exceções**

- Sem conexão: o aparelho é limpo mesmo assim, mas a sessão no servidor só expira no prazo de 7 dias.

<a id="rf01"></a>

### RF01 — Cadastrar organização

O sistema deve permitir que o usuário autenticado cadastre uma organização informando nome (obrigatório) e CNPJ (obrigatório, exatamente 14 dígitos, digitado com máscara 00.000.000/0000-00 e gravado somente com os dígitos), após confirmar os dados em uma caixa de diálogo. O sistema deve definir o usuário da sessão como proprietário, gravar a organização na situação Pendente (PENDING) até a decisão do administrador (RF02) e recusar nome igual (sem diferenciar maiúsculas/minúsculas e espaços nas pontas) ou CNPJ já cadastrado.

| Campo | Especificação |
| --- | --- |
| Ator principal | Usuário autenticado |
| Atores secundários | — |
| Tela e gatilho | Minha organização → formulário Nome da organização / CNPJ → botão Enviar cadastro → Confirmar |
| Pré-condições | Sessão válida. |
| Contrato HTTP | POST /organizations |
| Dados gravados | organizations: name, document (14 dígitos), owner_id = usuário da sessão, status = PENDING. |
| Diagrama de sequência | [seq-organizacao](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-organizacao.svg) |

**Fluxo principal**

1. O usuário preenche nome e CNPJ; App.createOrganization() valida (validateOrganization) e confere CNPJ repetido nos dados carregados.
2. confirmAction() pede confirmação; o botão fica bloqueado enquanto a operação está em andamento.
3. createOrganizationWithApi() envia POST /api/organizations.
4. authorization.authorize() substitui ownerId pelo usuário da sessão e força status = PENDING.
5. routes/organizations.js verifica duplicidade de nome/CNPJ e insere a organização.
6. O aplicativo adiciona a organização à lista e informa que ela aguarda aprovação.

**Alternativas e exceções**

- Nome ou CNPJ ausente, ou CNPJ com quantidade de dígitos diferente de 14: bloqueado na tela; na API, HTTP 400.
- Nome ou CNPJ já cadastrado: HTTP 409.
- Falha de comunicação: nada é criado e a tela informa que o cadastro não foi confirmado.
- A validação confere a quantidade de dígitos do CNPJ, não os dígitos verificadores.

<a id="rf28"></a>

### RF28 — Alterar nome e CNPJ da organização

O sistema deve permitir que o proprietário altere o nome e o CNPJ da própria organização, com as mesmas regras de preenchimento do cadastro (nome obrigatório; CNPJ com 14 dígitos gravado sem pontuação), após confirmação. Somente o proprietário atual pode alterar; a situação e o proprietário não mudam nesta operação.

| Campo | Especificação |
| --- | --- |
| Ator principal | Proprietário da organização |
| Atores secundários | — |
| Tela e gatilho | Minha organização → Dados da organização → botão Salvar alterações → Confirmar |
| Pré-condições | Sessão válida; usuário é o proprietário da organização selecionada. |
| Contrato HTTP | PATCH /organizations/:id |
| Dados gravados | organizations.name, organizations.document e updated_at. |
| Diagrama de sequência | [seq-organizacao](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-organizacao.svg) |

**Fluxo principal**

1. O proprietário edita os campos; App.updateOrganization() valida e pede confirmação.
2. updateOrganizationWithApi() envia PATCH /api/organizations/:id.
3. authorization.authorize() confere organizations.owner_id; routes/organizations.js valida o CNPJ (normalizeCNPJ) e atualiza com a condição owner_id = usuário.
4. O aplicativo substitui os dados exibidos pelos devolvidos pela API.

**Alternativas e exceções**

- Campos ausentes ou CNPJ sem 14 dígitos: HTTP 400.
- Usuário que não é o proprietário: HTTP 403.
- CNPJ ou nome já usado por outra organização: a gravação é recusada pelo índice único e a API devolve HTTP 500 com orientação para conferir o CNPJ (limitação: não há HTTP 409 específico).

<a id="rf02"></a>

### RF02 — Aprovar ou recusar organização

O sistema deve permitir que o administrador do sistema altere a situação de qualquer organização para Aprovada (APPROVED), Recusada (REJECTED) ou Pendente (PENDING), após confirmação. Somente organizações aprovadas aparecem no diretório para solicitação de ingresso e liberam ao proprietário as funções de gestão (comissões, membros e reuniões) no aplicativo. Usuários que não são administradores devem ser impedidos.

| Campo | Especificação |
| --- | --- |
| Ator principal | Administrador do sistema |
| Atores secundários | — |
| Tela e gatilho | Gestão (administrador) → organização → botões Aprovar / Recusar → Confirmar |
| Pré-condições | Sessão de usuário com system_role = SYSTEM_ADMIN; organização existente. |
| Contrato HTTP | PATCH /organizations/:id/status |
| Dados gravados | organizations.status e updated_at. |
| Diagrama de sequência | [seq-gestao-admin](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-gestao-admin.svg) |

**Fluxo principal**

1. O administrador toca Aprovar ou Recusar; App.changeOrganizationStatus() pede confirmação e bloqueia toques repetidos na mesma organização.
2. updateOrganizationStatusWithApi() envia PATCH /api/organizations/:id/status.
3. authorization.authorize() exige SYSTEM_ADMIN; routes/organizations.js valida o valor e atualiza a situação.
4. O aplicativo atualiza a organização exibida e sincroniza os dados.

**Alternativas e exceções**

- Usuário sem papel de administrador: HTTP 403.
- Situação fora de APPROVED, PENDING ou REJECTED: HTTP 400.
- Organização inexistente: HTTP 404.

<a id="rf03"></a>

### RF03 — Listar e excluir organizações

O sistema deve exibir ao administrador do sistema todas as organizações, com nome, CNPJ e situação, e permitir excluir uma organização após confirmação. A exclusão deve remover em cascata, conforme as chaves estrangeiras do banco, as comissões, vínculos, reuniões e registros dependentes. Usuários comuns devem ver somente as organizações aprovadas e as que possuem, e não podem excluir organizações.

| Campo | Especificação |
| --- | --- |
| Ator principal | Administrador do sistema |
| Atores secundários | — |
| Tela e gatilho | Gestão (administrador) → organização → botão Remover → Confirmar |
| Pré-condições | Sessão SYSTEM_ADMIN. |
| Contrato HTTP | GET /organizations; DELETE /organizations/:id |
| Dados gravados | Linha de organizations removida e dependentes excluídos por ON DELETE CASCADE. |
| Diagrama de sequência | [seq-gestao-admin](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-gestao-admin.svg) |

**Fluxo principal**

1. A lista é carregada pela sincronização (GET /api/sync, sem filtro para o administrador) ou por GET /api/organizations.
2. O administrador toca Remover; App.removeOrganization() pede confirmação destrutiva.
3. deleteOrganizationWithApi() envia DELETE /api/organizations/:id; authorization.authorize() permite DELETE ao administrador.
4. routes/organizations.js exclui a organização; o banco aplica as cascatas.
5. O aplicativo sincroniza os dados.

**Alternativas e exceções**

- Cancelar a confirmação: nada é enviado.
- Organização inexistente: HTTP 404.
- Usuário sem permissão: HTTP 403.
- Não há proteção de histórico nesta rota: atas e votações da organização são removidas em cascata.

<a id="rf27"></a>

### RF27 — Excluir conta de usuário

O sistema deve permitir que o administrador do sistema exclua a conta de outro usuário, após confirmação, desde que a exclusão não apague histórico protegido. O sistema deve recusar a exclusão da própria conta, de contas de outros administradores (bloqueado na tela), de quem coordena alguma comissão, de quem tem votos registrados, de quem é aprovador de ata em aprovação ou aprovada e de quem é responsável por reuniões ou atas referenciadas.

| Campo | Especificação |
| --- | --- |
| Ator principal | Administrador do sistema |
| Atores secundários | — |
| Tela e gatilho | Gestão (administrador) → Usuários → botão Remover → Remover |
| Pré-condições | Sessão SYSTEM_ADMIN; conta alvo diferente da própria e não administradora. |
| Contrato HTTP | DELETE /users/:id |
| Dados gravados | Linha de users removida; dependentes com cascata (sessões, vínculos e organizações próprias) removidos. |
| Diagrama de sequência | [seq-gestao-admin](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-gestao-admin.svg) |

**Fluxo principal**

1. O administrador toca Remover; App.removeUser() pede confirmação destrutiva.
2. deleteUserWithApi() envia DELETE /api/users/:id; authorization.authorize() exige SYSTEM_ADMIN.
3. routes/users.js abre transação, bloqueia as reuniões relacionadas e o usuário (FOR UPDATE) e confere coordenação, votos e aprovações.
4. Sem impedimentos, exclui o usuário e confirma a transação; o aplicativo remove a pessoa e as organizações dela dos dados locais.

**Alternativas e exceções**

- Própria conta: HTTP 409. Coordenador de comissão: HTTP 409 (transferir a coordenação antes).
- Conta com votos registrados ou aprovador de ata em aprovação/aprovada: HTTP 409 para preservar o histórico.
- Conta referenciada por reunião ou ata (chave estrangeira): HTTP 409.
- Conta inexistente: HTTP 404. Usuário sem papel de administrador: HTTP 403.

<a id="rf08"></a>

### RF08 — Solicitar e decidir ingresso na organização

O sistema deve permitir que o usuário autenticado pesquise as organizações aprovadas por nome ou CNPJ e solicite ingresso em uma delas, criando uma solicitação Pendente com cargo Membro; uma segunda solicitação para a mesma organização deve devolver a solicitação existente em vez de duplicar. O sistema deve permitir que o proprietário da organização (ou o administrador do sistema) aprove ou recuse a solicitação; somente após a aprovação a pessoa passa a ver os dados da organização e pode ser incluída em comissões. Convites enviados pelo proprietário (RF23) só podem ser recusados por ele enquanto o destinatário não responder.

| Campo | Especificação |
| --- | --- |
| Ator principal | Usuário autenticado |
| Atores secundários | Proprietário da organização |
| Tela e gatilho | Organizações → pesquisar → Solicitar acesso; Minha organização → Solicitações pendentes → Aprovar / Recusar |
| Pré-condições | Sessão válida; organização aprovada; para decidir, ser o proprietário ou SYSTEM_ADMIN. |
| Contrato HTTP | POST /organizations/:id/access-requests; PATCH /organizations/access-requests/:requestId |
| Dados gravados | access_requests: organization_id, user_id, status (PENDING → APPROVED \| REJECTED), organization_role = MEMBER. |
| Diagrama de sequência | [seq-ingresso](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-ingresso.svg) |

**Fluxo principal**

1. O usuário toca Solicitar acesso; App.requestAccess() chama requestAccessWithApi() → POST /api/organizations/:id/access-requests.
2. authorization.authorize() substitui userId pelo usuário da sessão; a rota devolve a solicitação existente ou insere uma nova PENDING/MEMBER.
3. O proprietário toca Aprovar ou Recusar; App.changeAccessStatus() chama updateAccessRequestStatusWithApi() → PATCH /api/organizations/access-requests/:requestId.
4. authorization.authorize() confere se o usuário é o proprietário da organização da solicitação ou administrador; a rota atualiza a situação.
5. O aplicativo atualiza a solicitação e sincroniza os dados.

**Alternativas e exceções**

- Organização ou usuário inexistente: HTTP 400. Solicitação inexistente: HTTP 404.
- Quem não é proprietário nem administrador tenta decidir: HTTP 403.
- Tentar aprovar um convite ainda não respondido pelo destinatário: HTTP 409.
- Situação fora de APPROVED, PENDING, REJECTED ou REVOKED: HTTP 400.

<a id="rf09"></a>

### RF09 — Alterar cargo e remover membro da organização

O sistema deve permitir que o proprietário altere o cargo organizacional de um membro aprovado entre Membro (MEMBER) e Coordenador (COORDINATOR) e remova um membro, mudando o vínculo para Revogado (REVOKED) após confirmação. O sistema deve impedir a remoção de quem ainda coordena alguma comissão da organização, exigindo primeiro a transferência da coordenação (RF06).

| Campo | Especificação |
| --- | --- |
| Ator principal | Proprietário da organização |
| Atores secundários | — |
| Tela e gatilho | Minha organização → Membros → Membro / Coordenador / Remover |
| Pré-condições | Sessão válida do proprietário; vínculo aprovado. |
| Contrato HTTP | PATCH /organizations/access-requests/:requestId |
| Dados gravados | access_requests.organization_role ou access_requests.status = REVOKED; updated_at. |
| Diagrama de sequência | [seq-ingresso](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-ingresso.svg) |

**Fluxo principal**

1. O proprietário escolhe o cargo; App.updateOrganizationRole() chama updateAccessRequestStatusWithApi(requestId, null, cargo).
2. Para remover, App.removeOrganizationMember() pede confirmação e chama changeAccessStatus(requestId, "REVOKED").
3. A rota PATCH /api/organizations/access-requests/:requestId valida cargo/situação e, para REVOKED, verifica se a pessoa coordena alguma comissão.
4. O aplicativo sincroniza os dados.

**Alternativas e exceções**

- Cargo fora de MEMBER/COORDINATOR: HTTP 400.
- Membro coordenador de comissão: HTTP 409 "Transfira a coordenação das comissões antes de remover o membro."
- Usuário que não é o proprietário: HTTP 403.
- A revogação não remove automaticamente os vínculos de comissão (limitação registrada).

<a id="rf23"></a>

### RF23 — Convidar conta existente para a organização

O sistema deve permitir que o proprietário convide para a organização uma pessoa que já possui conta ativada, informando o e-mail dela. O sistema deve criar um convite pendente (vínculo PENDING, cargo Membro, com o autor do convite registrado) que aparece para o destinatário no aplicativo; o convite é interno e não envia e-mail. Deve recusar e-mail sem conta ativa, o próprio proprietário e pessoa que já tenha vínculo ou convite na organização.

| Campo | Especificação |
| --- | --- |
| Ator principal | Proprietário da organização |
| Atores secundários | — |
| Tela e gatilho | Minha organização → Convidar por e-mail → Enviar convite |
| Pré-condições | Sessão do proprietário da organização. |
| Contrato HTTP | POST /organizations/:id/invitations |
| Dados gravados | access_requests: status = PENDING, organization_role = MEMBER, invited_by = proprietário, invitation_accepted = FALSE. |
| Diagrama de sequência | [seq-convite-org](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-convite-org.svg) |

**Fluxo principal**

1. O proprietário informa o e-mail; App.inviteOrganizationMember() chama organizationInvitation(organizationId, { email }) → POST /api/organizations/:id/invitations.
2. authorization.authorize() confere organizations.owner_id.
3. A rota busca conta ativa pelo e-mail e insere access_requests com invited_by e invitation_accepted = FALSE.
4. O aplicativo sincroniza e informa que o destinatário precisa aceitar.

**Alternativas e exceções**

- Nenhuma conta ativa com o e-mail: HTTP 404.
- E-mail do próprio proprietário: HTTP 400.
- Pessoa já com vínculo ou convite: HTTP 409. Usuário que não é o proprietário: HTTP 403.

<a id="rf24"></a>

### RF24 — Aceitar ou recusar convite de organização

O sistema deve exibir ao usuário autenticado os convites de organização pendentes endereçados a ele e permitir aceitá-los ou recusá-los. Ao aceitar, o vínculo deve passar a Aprovado (APPROVED) com o convite marcado como aceito; ao recusar, deve passar a Recusado (REJECTED). Somente o próprio destinatário pode responder, e apenas convites ainda pendentes.

| Campo | Especificação |
| --- | --- |
| Ator principal | Usuário autenticado |
| Atores secundários | — |
| Tela e gatilho | Organizações → Convites recebidos → Aceitar / Recusar |
| Pré-condições | Sessão válida; convite pendente criado por RF23. |
| Contrato HTTP | PATCH /organizations/:id/invitations/:requestId |
| Dados gravados | access_requests.status = APPROVED e invitation_accepted = TRUE, ou status = REJECTED. |
| Diagrama de sequência | [seq-convite-org](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-convite-org.svg) |

**Fluxo principal**

1. O usuário toca Aceitar ou Recusar; App.respondOrganizationInvitation() chama organizationInvitation(organizationId, { decision }, requestId) → PATCH /api/organizations/:id/invitations/:requestId.
2. A rota atualiza o vínculo somente se user_id for o usuário da sessão, houver invited_by e a situação for PENDING.
3. O aplicativo sincroniza; ao aceitar, a organização passa a aparecer como vínculo aprovado.

**Alternativas e exceções**

- Decisão diferente de ACCEPTED/DECLINED: HTTP 400.
- Convite inexistente, já respondido ou de outra pessoa: HTTP 404.

<a id="rf22"></a>

### RF22 — Transferir propriedade da organização

O sistema deve permitir que o proprietário transfira a propriedade da organização a um membro com vínculo aprovado, após confirmação. A transferência deve ocorrer em uma única transação: o novo membro passa a ser o proprietário e o antigo proprietário permanece na organização como membro aprovado. Somente o proprietário atual pode transferir e o destino não pode ser ele mesmo.

| Campo | Especificação |
| --- | --- |
| Ator principal | Proprietário da organização |
| Atores secundários | — |
| Tela e gatilho | Minha organização → Membros → Transferir cargo de dono → Confirmar |
| Pré-condições | Sessão do proprietário atual; destinatário com vínculo APPROVED. |
| Contrato HTTP | PATCH /organizations/:id/owner |
| Dados gravados | organizations.owner_id = novo proprietário; access_requests do antigo proprietário com status APPROVED e organization_role MEMBER. |
| Diagrama de sequência | [seq-transferencia](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-transferencia.svg) |

**Fluxo principal**

1. O proprietário escolhe o membro; App.transferOrganizationOwnership() pede confirmação.
2. transferOrganizationOwnershipWithApi() envia PATCH /api/organizations/:id/owner; security.bindActor() define currentOwnerId pela sessão.
3. A rota abre transação, bloqueia a organização (FOR UPDATE) conferindo o proprietário, confere o vínculo aprovado do novo dono, grava o antigo dono como MEMBER aprovado e altera owner_id.
4. O aplicativo atualiza a organização e sincroniza.

**Alternativas e exceções**

- Quem não é o proprietário atual: HTTP 403.
- Novo proprietário sem vínculo aprovado ou igual ao atual: HTTP 400.
- Qualquer falha desfaz a transação inteira.

<a id="rf04"></a>

### RF04 — Criar comissão

O sistema deve permitir que o proprietário de uma organização aprovada crie uma comissão ou grupo de trabalho informando nome (obrigatório e diferente dos nomes já existentes na organização), tipo (Comissão ou Grupo de trabalho; padrão Comissão) e descrição opcional. A comissão deve ser criada ativa e o proprietário deve ser incluído automaticamente como coordenador. A criação deve ser transacional: se a inclusão do coordenador falhar, a comissão não é criada.

| Campo | Especificação |
| --- | --- |
| Ator principal | Proprietário da organização |
| Atores secundários | — |
| Tela e gatilho | Comissões → Nova comissão → botão Cadastrar comissão |
| Pré-condições | Sessão do proprietário; organização com situação APPROVED. |
| Contrato HTTP | POST /commissions |
| Dados gravados | commissions: organization_id, name, type, description, status = ACTIVE; commission_members: proprietário com role = COORDINATOR. |
| Diagrama de sequência | [seq-comissoes](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-comissoes.svg) |

**Fluxo principal**

1. O proprietário preenche o formulário; App.createCommission() valida (validateCommission) e confere nome repetido na organização.
2. createCommissionWithApi() envia POST /api/commissions com memberIds = [proprietário].
3. authorization.authorize() exige que a organização seja do usuário e esteja APPROVED.
4. routes/commissions.js abre transação, insere a comissão ACTIVE e o primeiro integrante como COORDINATOR, conferindo que ele tem acesso à organização.
5. O aplicativo sincroniza e seleciona a nova comissão.

**Alternativas e exceções**

- Nome vazio: bloqueado na tela; na API, HTTP 400.
- Nome repetido na organização: bloqueado na tela (o banco não possui índice único para esse nome).
- Organização não aprovada ou de outra pessoa: HTTP 403.

<a id="rf05"></a>

### RF05 — Editar, ativar/inativar e excluir comissão

O sistema deve permitir que o proprietário edite nome (obrigatório), tipo, descrição e situação (Ativa ou Inativa) de uma comissão da sua organização, alterne a situação diretamente pela lista e exclua a comissão após confirmação. O sistema deve impedir a exclusão de comissão que já tenha reuniões, orientando a marcá-la como inativa para preservar o histórico.

| Campo | Especificação |
| --- | --- |
| Ator principal | Proprietário da organização |
| Atores secundários | — |
| Tela e gatilho | Comissões → comissão → Editar / Ativar-Inativar / Excluir |
| Pré-condições | Sessão do proprietário da organização da comissão. |
| Contrato HTTP | PATCH /commissions/:commissionId; DELETE /commissions/:commissionId |
| Dados gravados | commissions.name, type, description, status e updated_at; ou exclusão da comissão e dos integrantes (cascata). |
| Diagrama de sequência | [seq-comissoes](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-comissoes.svg) |

**Fluxo principal**

1. Editar: App.startEditCommission() abre o formulário; App.saveEditCommission() valida e chama commissionRequest(id, "PATCH", formulário).
2. Ativar/inativar: App.toggleCommissionStatus() envia PATCH com a situação invertida.
3. Excluir: App.deleteCommission() pede confirmação e chama commissionRequest(id, "DELETE").
4. authorization.authorize() confere que o usuário é o proprietário da organização da comissão; routes/commissions.js atualiza ou exclui.
5. O aplicativo sincroniza os dados.

**Alternativas e exceções**

- Nome vazio ou situação fora de ACTIVE/INACTIVE: HTTP 400. Comissão inexistente: HTTP 404.
- Comissão com reuniões: HTTP 409 "Comissão com reuniões históricas não pode ser excluída. Marque-a como inativa."
- Usuário que não é o proprietário: HTTP 403.

<a id="rf06"></a>

### RF06 — Gerenciar integrantes e coordenador da comissão

O sistema deve permitir que o proprietário adicione à comissão membros aprovados da organização (ou ele próprio), remova integrantes e defina o coordenador. Cada comissão deve ter no máximo um coordenador: ao promover um integrante, o coordenador anterior deve passar automaticamente a membro na mesma transação. O sistema deve impedir remover ou rebaixar o coordenador atual sem antes escolher outro e impedir adicionar quem não tem acesso aprovado à organização ou já integra a comissão.

| Campo | Especificação |
| --- | --- |
| Ator principal | Proprietário da organização |
| Atores secundários | — |
| Tela e gatilho | Comissões → comissão selecionada → Equipe → Adicionar / Tornar coordenador / Remover |
| Pré-condições | Sessão do proprietário; organização APPROVED. |
| Contrato HTTP | POST /commissions/:commissionId/members; PATCH e DELETE /commissions/:commissionId/members/:userId |
| Dados gravados | commission_members (commission_id, user_id, role); índice parcial garante no máximo um COORDINATOR por comissão. |
| Diagrama de sequência | [seq-integrantes](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-integrantes.svg) |

**Fluxo principal**

1. O proprietário escolhe a ação; App.addCommissionMember(), toggleCommissionMemberRole() ou removeCommissionMember() chamam App.changeCommissionMember(), que bloqueia operações repetidas sobre a mesma pessoa.
2. services/api.js envia POST /commissions/:id/members, PATCH /commissions/:id/members/:userId ou DELETE /commissions/:id/members/:userId.
3. routes/commissions.js (memberTransaction) abre transação, bloqueia a comissão, confere o proprietário, a elegibilidade e a regra do coordenador, e grava a alteração.
4. O aplicativo atualiza a equipe exibida e sincroniza.

**Alternativas e exceções**

- Papel fora de MEMBER/COORDINATOR: HTTP 400. Pessoa sem acesso aprovado: HTTP 400.
- Pessoa já integrante: HTTP 409. Remover ou rebaixar o coordenador atual: HTTP 409.
- Usuário que não é o proprietário: HTTP 403. Comissão inexistente: HTTP 404.

<a id="rf0201"></a>

### RF02.01 — Agendar reunião da comissão

O sistema deve permitir que o presidente da comissão agende uma reunião informando título (obrigatório, até 160 caracteres), pauta (obrigatória, até 10.000 caracteres), início e término (data e hora no fuso do aparelho, início no futuro e término posterior ao início), local opcional (até 300 caracteres) e detalhes opcionais (até 4.000 caracteres). Cada erro de preenchimento deve ser exibido junto ao campo correspondente. A reunião e todos os convites devem ser gravados em uma única transação e o próprio presidente deve ficar registrado como convidado com presença confirmada.

| Campo | Especificação |
| --- | --- |
| Ator principal | Presidente da comissão |
| Atores secundários | — |
| Tela e gatilho | Reuniões → selecionar comissão → Nova reunião → Salvar reunião |
| Pré-condições | Sessão de quem é coordenador da comissão ou proprietário da organização. |
| Contrato HTTP | POST /meetings |
| Dados gravados | meetings: commission_id, title, agenda, starts_at, ends_at, all_day, location, details, created_by; meeting_invitations do presidente (ACCEPTED) e dos convidados (INVITED). |
| Diagrama de sequência | [seq-agendamento](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-agendamento.svg) |

**Fluxo principal**

1. O presidente preenche o formulário do MeetingEditor e toca Salvar; MeetingEditor.save() monta o envio com services/meetings.buildMeetingPayload(), que valida os campos e converte as datas para ISO com fuso.
2. meetingRequest("", "POST", payload) envia POST /api/meetings; security.bindActor() define createdBy pela sessão.
3. routes/meetings.js valida os campos (validateSchedule), confere a permissão de presidente (bloqueando a comissão) e valida os convidados (RF02.02).
4. A rota insere a reunião, grava dia todo/local/detalhes e cria os convites: o presidente como ACCEPTED e os demais como INVITED.
5. O editor fecha e a lista é atualizada (onSaved → sincronização).

**Alternativas e exceções**

- Campo inválido: HTTP 400 com o objeto fields (título, pauta, início, término, local, detalhes); a tela mostra cada mensagem no campo.
- Usuário que não é presidente da comissão: HTTP 403.
- Qualquer falha desfaz a transação: nenhuma reunião ou convite parcial é gravado.
- Reunião de dia todo e local/detalhes: regras de RF03.07.

<a id="rf0202"></a>

### RF02.02 — Selecionar convidados no agendamento

O sistema deve listar no formulário de agendamento os integrantes da comissão, todos selecionados inicialmente, e permitir que o presidente marque ou desmarque cada pessoa (ou todas). O sistema deve aceitar como convidados somente integrantes da comissão, ignorar repetições e convidar automaticamente o próprio presidente. Os convidados recebem o convite com situação Convidado (INVITED) até responderem (RF02.03).

| Campo | Especificação |
| --- | --- |
| Ator principal | Presidente da comissão |
| Atores secundários | — |
| Tela e gatilho | Reuniões → Nova reunião → seção Convidados da comissão |
| Pré-condições | Formulário de agendamento aberto (RF02.01). |
| Contrato HTTP | POST /meetings (campo inviteeIds) |
| Dados gravados | meeting_invitations: meeting_id, user_id, status = INVITED (presidente: ACCEPTED). |
| Diagrama de sequência | [seq-agendamento](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-agendamento.svg) |

**Fluxo principal**

1. MeetingsScreen passa ao MeetingEditor os integrantes da comissão (exceto o presidente) já selecionados.
2. O presidente ajusta a seleção; buildMeetingPayload() envia os ids em inviteeIds.
3. routes/meetings.js resolve cada id e confere em commission_members que a pessoa integra a comissão.
4. Os convites são inseridos na mesma transação da reunião.

**Alternativas e exceções**

- Convidado inexistente: HTTP 400 "Um dos convidados não foi encontrado."
- Convidado que não integra a comissão: HTTP 400 "Convide somente integrantes desta comissão."
- Comissão sem outros integrantes: a reunião é criada só com o presidente.

<a id="rf0307"></a>

### RF03.07 — Agendar reunião de dia todo com local e detalhes

O sistema deve permitir marcar a reunião como "dia todo", escolhendo apenas o primeiro e o último dia: o início deve ser a meia-noite do primeiro dia e o término a meia-noite do dia seguinte ao último, no fuso do aparelho, abrangendo pelo menos um dia de calendário (23 horas ou mais, para considerar o horário de verão). Para dia todo, o sistema deve aceitar o dia de hoje e recusar datas cujo término já passou. O sistema deve aceitar local (até 300 caracteres) e detalhes (até 4.000 caracteres) opcionais em qualquer reunião, exibindo-os no cartão da reunião.

| Campo | Especificação |
| --- | --- |
| Ator principal | Presidente da comissão |
| Atores secundários | — |
| Tela e gatilho | Formulário de agendamento ou edição → chave Dia todo; campos Local e Detalhes |
| Pré-condições | Formulário de agendamento (RF02.01) ou edição (RF03.06) aberto. |
| Contrato HTTP | POST /meetings; PATCH /meetings/:meetingId |
| Dados gravados | meetings.all_day, meetings.location e meetings.details. |
| Diagrama de sequência | [seq-agendamento](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-agendamento.svg) |

**Fluxo principal**

1. O presidente liga Dia todo; os campos de data passam a aceitar só a data.
2. buildMeetingPayload() converte as datas para a meia-noite local e o término para o dia seguinte ao último.
3. routes/meetings.validateSchedule() confere a duração mínima, a data (hoje ou futura) e os limites de local e detalhes.
4. A reunião é gravada com all_day = TRUE, location e details.

**Alternativas e exceções**

- Duração menor que um dia de calendário: HTTP 400 no campo Término.
- Dia todo no passado: HTTP 400 no campo Início ("Escolha hoje ou uma data futura.").
- Local acima de 300 ou detalhes acima de 4.000 caracteres: HTTP 400 no campo correspondente.

<a id="rf0306"></a>

### RF03.06 — Editar reunião ainda não iniciada

O sistema deve permitir que o presidente edite título, pauta, início, término, dia todo, local, detalhes e convidados de uma reunião que ainda não começou e não tem presença registrada, com as mesmas validações do agendamento. Ao salvar, os convidados removidos devem perder o convite, os novos devem ser convidados (somente integrantes da comissão; o autor e quem edita são mantidos) e todos os convidados, exceto quem editou, devem voltar à situação Convidado para confirmar novamente a participação.

| Campo | Especificação |
| --- | --- |
| Ator principal | Presidente da comissão |
| Atores secundários | — |
| Tela e gatilho | Reuniões → cartão da reunião → Editar → Salvar reunião |
| Pré-condições | Sessão do presidente; reunião futura sem presença registrada. |
| Contrato HTTP | PATCH /meetings/:meetingId |
| Dados gravados | meetings atualizada (updated_at); meeting_invitations sincronizadas e com status INVITED. |
| Diagrama de sequência | [seq-editar-reuniao](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-editar-reuniao.svg) |

**Fluxo principal**

1. O presidente toca Editar; o MeetingEditor abre preenchido com a reunião.
2. MeetingEditor.save() monta o envio e chama meetingRequest("/:id", "PATCH", payload).
3. routes/meetings.js bloqueia a reunião (getMeeting FOR UPDATE), confere presidente, data de início e ausência de presença e valida os campos.
4. A rota atualiza a reunião, sincroniza a lista de convites e redefine as respostas para INVITED (quem editou fica ACCEPTED).
5. A lista é atualizada.

**Alternativas e exceções**

- Reunião já iniciada: HTTP 409. Reunião com presença registrada: HTTP 409.
- Campos inválidos: HTTP 400 com fields. Convidado fora da comissão: HTTP 400.
- Usuário que não é presidente: HTTP 403. Reunião inexistente: HTTP 404.

<a id="rf0203"></a>

### RF02.03 — Responder convite de reunião

O sistema deve permitir que o convidado aceite ou recuse o convite de uma reunião até o horário de término, podendo mudar a resposta nesse período, e registrar o instante da resposta. O sistema deve impedir recusar depois que a entrada da pessoa já foi registrada e impedir responder por outra pessoa.

| Campo | Especificação |
| --- | --- |
| Ator principal | Convidado da reunião |
| Atores secundários | — |
| Tela e gatilho | Reuniões → cartão da reunião → Aceitar / Recusar |
| Pré-condições | Sessão válida; convite existente para a pessoa. |
| Contrato HTTP | PATCH /meetings/:meetingId/invitation |
| Dados gravados | meeting_invitations.status = ACCEPTED \| DECLINED; responded_at. |
| Diagrama de sequência | [seq-convite-reuniao](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-convite-reuniao.svg) |

**Fluxo principal**

1. O convidado toca Aceitar ou Recusar; MeetingCard.perform("invite") chama App.respondToMeeting().
2. respondToMeetingInvitationWithApi() envia PATCH /api/meetings/:id/invitation; security.bindActor() define userId pela sessão.
3. routes/meetings.js confere o prazo, a ausência de entrada (para recusa) e atualiza o convite da própria pessoa.
4. O aplicativo substitui o convite exibido pelo devolvido.

**Alternativas e exceções**

- Resposta diferente de ACCEPTED/DECLINED: HTTP 400.
- Reunião encerrada: HTTP 409. Recusa após entrada registrada: HTTP 409.
- Pessoa sem convite: HTTP 404.

<a id="rf0204"></a>

### RF02.04 — Registrar entrada na reunião

O sistema deve permitir que o convidado com convite aceito registre a própria entrada somente durante o horário da reunião (do início até antes do término), após confirmar a identidade com a biometria do aparelho. O horário deve ser o do servidor e o registro deve guardar quem registrou e o método (SELF). Se a pessoa já estiver presente, o registro existente deve ser devolvido sem duplicar; se havia saído, deve poder voltar, mantendo o horário da primeira entrada. Novas entradas devem ser recusadas enquanto a ata estiver em aprovação ou aprovada. Quem não tiver biometria pode usar o código temporário (RF03.09) ou pedir o registro ao presidente (RF03.10).

| Campo | Especificação |
| --- | --- |
| Ator principal | Convidado da reunião |
| Atores secundários | Serviço biométrico do aparelho |
| Tela e gatilho | Reuniões → cartão da reunião → Presença → Registrar entrada |
| Pré-condições | Sessão válida; reunião em andamento; convite aceito (a API também aceita membro aprovado da organização ou o presidente). |
| Contrato HTTP | PATCH /meetings/:meetingId/attendance (action = ENTER) |
| Dados gravados | meeting_attendance: meeting_id, user_id, entered_at (servidor), recorded_by, method = SELF; no retorno, left_at volta a nulo. |
| Diagrama de sequência | [seq-presenca](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-presenca.svg) |

**Fluxo principal**

1. O convidado toca Registrar entrada; MeetingCard.perform("attendance") chama App.recordAttendance(meetingId, "ENTER").
2. session.confirmBiometric() solicita a biometria forte.
3. recordMeetingAttendanceWithApi() envia PATCH /api/meetings/:id/attendance com action = ENTER.
4. routes/meetings.js bloqueia a reunião, confere o horário (requireOngoing), o convite/vínculo e a situação da ata.
5. A rota insere a entrada (ou reabre a presença de quem saiu) e devolve o registro, que o aplicativo exibe.

**Alternativas e exceções**

- Biometria cancelada ou indisponível: nada é enviado; a tela indica o código ou o presidente.
- Fora do horário da reunião: HTTP 409. Sem convite aceito nem vínculo com a organização: HTTP 403.
- Ata em aprovação ou aprovada: HTTP 409 "A lista de presentes está fechada para aprovação da ata."

<a id="rf0205"></a>

### RF02.05 — Registrar saída da reunião

O sistema deve permitir que o participante com entrada registrada registre a própria saída durante o horário da reunião, após confirmação biométrica, gravando o horário do servidor, quem registrou e o método. A saída só pode ser registrada se houver entrada e ainda não houver saída; depois de sair, a pessoa pode registrar nova entrada (RF02.04).

| Campo | Especificação |
| --- | --- |
| Ator principal | Participante da reunião |
| Atores secundários | Serviço biométrico do aparelho |
| Tela e gatilho | Reuniões → cartão da reunião → Presença → Registrar saída |
| Pré-condições | Entrada registrada e sem saída; reunião em andamento. |
| Contrato HTTP | PATCH /meetings/:meetingId/attendance (action = EXIT) |
| Dados gravados | meeting_attendance.left_at (servidor), recorded_by e method. |
| Diagrama de sequência | [seq-presenca](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-presenca.svg) |

**Fluxo principal**

1. O participante toca Registrar saída; App.recordAttendance(meetingId, "EXIT") confirma a biometria.
2. recordMeetingAttendanceWithApi() envia PATCH /api/meetings/:id/attendance com action = EXIT.
3. routes/meetings.js confere horário e vínculo e atualiza left_at somente se entered_at existir e left_at for nulo.
4. O aplicativo exibe o registro atualizado.

**Alternativas e exceções**

- Sem entrada ou saída já registrada: HTTP 409 "Registre a entrada antes da saída; a saída só pode ser registrada uma vez."
- Fora do horário: HTTP 409. Biometria cancelada: nada é enviado.

<a id="rf0309"></a>

### RF03.09 — Registrar presença por código temporário

O sistema deve permitir que o presidente gere, durante a reunião, um código numérico aleatório de 6 dígitos válido por 10 minutos ou até o término da reunião (o que ocorrer primeiro); gerar outro código substitui o anterior. O sistema deve guardar somente o hash do código e permitir que o convidado registre entrada ou saída informando esse código, como alternativa à biometria, com as mesmas regras de RF02.04 e RF02.05 e método CODE. As tentativas com código devem ser limitadas a 5 por janela de 900 segundos.

| Campo | Especificação |
| --- | --- |
| Ator principal | Presidente da comissão |
| Atores secundários | Convidado da reunião |
| Tela e gatilho | Reuniões → cartão da reunião → Arquivos → Gerar código (presidente) / Entrada com código, Saída com código (convidado) |
| Pré-condições | Reunião em andamento; para usar, convite aceito. |
| Contrato HTTP | POST /meetings/:meetingId/attendance-code; PATCH /meetings/:meetingId/attendance |
| Dados gravados | meeting_attendance_codes: meeting_id (um por reunião), code_hash, expires_at, created_by; meeting_attendance com method = CODE. |
| Diagrama de sequência | [seq-presenca-codigo](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-presenca-codigo.svg) |

**Fluxo principal**

1. O presidente toca Gerar código; MeetingResources chama meetingRequest("/:id/attendance-code", "POST").
2. routes/meetings.js confere presidente e horário, gera o código (crypto.randomInt), grava o hash e a validade e devolve código e expiração para exibição.
3. O convidado digita o código e toca Entrada ou Saída com código; MeetingResources.useCode() envia PATCH /api/meetings/:id/attendance com { action, code }.
4. A rota aplica o limite de tentativas, confere o hash e a validade do código e registra a presença com method = CODE.

**Alternativas e exceções**

- Código incorreto ou expirado: HTTP 403. Limite excedido: HTTP 429.
- Fora do horário: HTTP 409. Usuário que não é presidente tentando gerar: HTTP 403.

<a id="rf0310"></a>

### RF03.10 — Registrar presença de convidado pelo presidente

O sistema deve permitir que o presidente registre a entrada, a saída e o retorno de qualquer convidado que aceitou o convite, somente durante o horário da reunião, gravando o presidente como responsável pelo registro e o método CHAIR. As mesmas regras de entrada e saída de RF02.04 e RF02.05 se aplicam, inclusive o bloqueio de novas entradas durante a aprovação da ata.

| Campo | Especificação |
| --- | --- |
| Ator principal | Presidente da comissão |
| Atores secundários | — |
| Tela e gatilho | Reuniões → cartão da reunião → Presença → Registrar entrada/saída/retorno deste participante |
| Pré-condições | Sessão do presidente; reunião em andamento; convidado com convite aceito. |
| Contrato HTTP | PATCH /meetings/:meetingId/attendance/:participantId |
| Dados gravados | meeting_attendance do convidado: entered_at/left_at, recorded_by = presidente, method = CHAIR. |
| Diagrama de sequência | [seq-presenca-presidente](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-presenca-presidente.svg) |

**Fluxo principal**

1. O presidente toca o botão na linha do convidado; MeetingCard chama meetingRequest("/:id/attendance/:userId", "PATCH", { action }).
2. routes/meetings.js confere o horário e, como há participantId, exige que o autor seja presidente (requireManager).
3. A rota grava a presença do convidado com recorded_by = presidente e method = CHAIR.
4. A tela atualiza a lista de presença.

**Alternativas e exceções**

- Autor que não é presidente: HTTP 403. Fora do horário: HTTP 409.
- Saída sem entrada: HTTP 409. Ata em aprovação: HTTP 409 para entrada.

<a id="rf0206"></a>

### RF02.06 — Consultar e compartilhar lista de presença

O sistema deve exibir ao presidente e aos convidados da reunião a lista de presença com todos os convidados, a situação de cada convite e os horários de entrada e saída, e permitir gerar a versão atualizada pelo servidor e compartilhá-la como texto pelo menu de compartilhamento do aparelho (ou copiá-la da tela quando o compartilhamento não estiver disponível). Pessoas sem convite e sem papel de presidente devem ser impedidas.

| Campo | Especificação |
| --- | --- |
| Ator principal | Presidente da comissão |
| Atores secundários | Convidado da reunião |
| Tela e gatilho | Reuniões → cartão da reunião → Presença → Gerar / compartilhar lista de presença |
| Pré-condições | Sessão de presidente ou convidado da reunião. |
| Contrato HTTP | GET /meetings/:meetingId/attendance |
| Dados gravados | Somente leitura. |
| Diagrama de sequência | [seq-lista-presenca](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-lista-presenca.svg) |

**Fluxo principal**

1. O usuário toca Gerar / compartilhar; MeetingCard.generateAttendance() chama App.generateMeetingAttendance().
2. fetchMeetingAttendanceWithApi() envia GET /api/meetings/:id/attendance.
3. routes/meetings.js confere presidente ou convite e devolve convidados com nome, e-mail, situação do convite, entrada e saída.
4. services/meetings.buildAttendanceText() monta o texto, exibido na tela e enviado ao menu de compartilhamento.

**Alternativas e exceções**

- Sem convite e sem papel de presidente: HTTP 403.
- Compartilhamento cancelado ou indisponível: o texto fica visível para copiar.

<a id="rf0311"></a>

### RF03.11 — Exportar lista de presença em PDF

O sistema deve gerar no servidor um PDF da lista de presença com título, organização, comissão e horários da reunião e, para cada convidado, o nome, a situação do convite e os horários de entrada e saída, disponível ao presidente, aos convidados e aos membros aprovados da organização. O download deve ser aberto no navegador por meio de um ticket vinculado à sessão e ao endereço do PDF, válido por 60 segundos, e não deve ser armazenado em cache.

| Campo | Especificação |
| --- | --- |
| Ator principal | Presidente da comissão |
| Atores secundários | Convidado da reunião |
| Tela e gatilho | Reuniões → cartão da reunião → Arquivos → Baixar lista de presença em PDF |
| Pré-condições | Sessão válida com acesso à reunião. |
| Contrato HTTP | POST /auth/download-ticket; GET /meetings/:meetingId/attendance/pdf |
| Dados gravados | download_tickets: token_hash, session_hash, path, expires_at. O PDF não é gravado no banco. |
| Diagrama de sequência | [seq-presenca-pdf](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-presenca-pdf.svg) |

**Fluxo principal**

1. O usuário toca Baixar lista; MeetingResources.open("/attendance/pdf") chama api.authorizePdfDownload(url).
2. authorizePdfDownload() envia POST /api/auth/download-ticket com o caminho; a API grava o hash do ticket com validade de 60 s.
3. O aplicativo abre o navegador com ?download=ticket; security.authenticate() aceita o ticket para aquele caminho.
4. routes/meetings.js confere o acesso (requireMeetingAccess), lê os dados e services/attendancePdf.generateAttendancePdf() gera o arquivo.

**Alternativas e exceções**

- Sem acesso à reunião: HTTP 403. Ticket expirado ou de outro caminho: HTTP 401 "Link expirado. Gere o PDF novamente."

<a id="rf0308"></a>

### RF03.08 — Compartilhar anexos da reunião

O sistema deve permitir que o presidente anexe à reunião até 10 arquivos dos tipos PDF, PNG, JPEG ou TXT, com no máximo 5 MB cada e nome de até 160 caracteres sem barras ou caracteres de controle, conferindo o tipo pelo conteúdo do arquivo (assinatura do PDF, PNG e JPEG). O sistema deve listar os anexos com nome e tamanho a presidente, convidados e membros aprovados da organização e permitir que baixem cada arquivo por ticket temporário de 60 segundos.

| Campo | Especificação |
| --- | --- |
| Ator principal | Presidente da comissão |
| Atores secundários | Convidado da reunião |
| Tela e gatilho | Reuniões → cartão da reunião → Arquivos → Anexar PDF, imagem ou texto / tocar no arquivo |
| Pré-condições | Sessão válida; para anexar, ser presidente; build com expo-document-picker e expo-file-system. |
| Contrato HTTP | GET e POST /meetings/:meetingId/attachments; GET /meetings/:meetingId/attachments/:attachmentId |
| Dados gravados | meeting_attachments: meeting_id, name, mime_type, content (bytea), created_by. |
| Diagrama de sequência | [seq-anexos](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-anexos.svg) |

**Fluxo principal**

1. O presidente toca Anexar; MeetingResources.upload() abre DocumentPicker.getDocumentAsync() e lê o arquivo em base64 (File.base64() ou arrayBuffer na web), recusando mais de 5 MB.
2. meetingRequest("/:id/attachments", "POST", { name, mimeType, base64 }) envia o arquivo.
3. routes/meetings.js confere presidente, tipo, tamanho, assinatura do conteúdo e o limite de 10 anexos, e grava o arquivo.
4. Para baixar, MeetingResources.open() obtém ticket (authorizePdfDownload) e abre GET /meetings/:id/attachments/:attachmentId?download=ticket.

**Alternativas e exceções**

- Tipo, nome ou base64 inválido: HTTP 400. Arquivo vazio ou maior que 5 MB: HTTP 400.
- Conteúdo que não corresponde ao tipo: HTTP 400. Décimo primeiro anexo: HTTP 409.
- Usuário que não é presidente tentando anexar: HTTP 403. Sem acesso à reunião: HTTP 403. Anexo inexistente: HTTP 404.

<a id="rf0207"></a>

### RF02.07 — Redigir ou corrigir a ata

O sistema deve permitir que o presidente escreva e salve o texto da ata da reunião, com 1 a 50.000 caracteres, na situação Rascunho (DRAFT). Salvar o mesmo texto de um rascunho não deve criar nova versão. Ao salvar uma correção de ata Em aprovação ou Reprovada, o sistema deve incrementar a versão, apagar as decisões da versão anterior, limpar a lista de aprovadores e voltar a situação para Rascunho. Uma ata aprovada não pode ser alterada.

| Campo | Especificação |
| --- | --- |
| Ator principal | Presidente da comissão |
| Atores secundários | — |
| Tela e gatilho | Reuniões → cartão da reunião → Ata → Salvar ata |
| Pré-condições | Sessão do presidente da comissão. |
| Contrato HTTP | POST /meetings/:meetingId/minutes |
| Dados gravados | meeting_minutes: content, status = DRAFT, version (+1 em correção), required_approver_ids vazio, updated_by; meeting_minutes_approvals da ata removidas. |
| Diagrama de sequência | [seq-ata](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-ata.svg) |

**Fluxo principal**

1. O presidente digita o texto; MeetingCard.saveMinutes() impede texto vazio e chama App.saveMeetingMinutes().
2. saveMeetingMinutesWithApi() envia POST /api/meetings/:id/minutes.
3. routes/meetings.js bloqueia a reunião, exige presidente (requireManager) e lê a ata atual.
4. A rota grava a ata com INSERT ... ON CONFLICT (meeting_id) DO UPDATE (nova versão quando já existia) e apaga as decisões anteriores.
5. App.storeMeetingMinutes() substitui a ata exibida.

**Alternativas e exceções**

- Texto vazio ou acima de 50.000 caracteres: HTTP 400.
- Ata aprovada: HTTP 409 "A ata aprovada não pode ser alterada."
- Usuário que não é presidente: HTTP 403. Sem conexão: o texto permanece na tela para nova tentativa.

<a id="rf0208"></a>

### RF02.08 — Enviar ata para aprovação

O sistema deve permitir que o presidente envie o rascunho salvo da ata para aprovação, após confirmação, somente quando houver pelo menos um participante com entrada registrada. No envio, o sistema deve congelar como aprovadores todas as pessoas com entrada registrada naquele instante (inclusive o presidente, se estiver presente), mudar a situação para Em aprovação (IN_REVIEW), registrar a data do envio e bloquear novas entradas na reunião enquanto a ata estiver em aprovação ou aprovada.

| Campo | Especificação |
| --- | --- |
| Ator principal | Presidente da comissão |
| Atores secundários | — |
| Tela e gatilho | Reuniões → cartão da reunião → Ata → Enviar para aprovação → Enviar |
| Pré-condições | Ata em Rascunho salva (RF02.07); pelo menos uma entrada registrada. |
| Contrato HTTP | POST /meetings/:meetingId/minutes/submit |
| Dados gravados | meeting_minutes.status = IN_REVIEW, required_approver_ids = ids dos presentes, submitted_at, updated_by. |
| Diagrama de sequência | [seq-ata](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-ata.svg) |

**Fluxo principal**

1. O presidente toca Enviar para aprovação; MeetingCard.confirmSubmission() explica as consequências e, confirmado, chama App.submitMeetingMinutes().
2. submitMeetingMinutesWithApi() envia POST /api/meetings/:id/minutes/submit.
3. routes/meetings.js bloqueia a reunião, exige presidente e situação DRAFT e lê as entradas registradas.
4. A rota bloqueia as contas dos presentes (FOR KEY SHARE) para que não sejam excluídas e grava IN_REVIEW, required_approver_ids e submitted_at.
5. App.storeMeetingMinutes() atualiza a ata e informa que todos os presentes devem aprovar.

**Alternativas e exceções**

- Ata inexistente: HTTP 404. Ata que não está em Rascunho: HTTP 409.
- Nenhuma entrada registrada: HTTP 409. Lista de presentes alterada durante o envio: HTTP 409.
- Usuário que não é presidente: HTTP 403.

<a id="rf0209"></a>

### RF02.09 — Aprovar ou reprovar a versão da ata

O sistema deve permitir que cada aprovador congelado no envio aprove ou reprove a versão atual da ata em aprovação, após confirmação, com comentário opcional de até 2.000 caracteres, informando a versão lida. Uma reprovação deve mudar a situação para Reprovada (REJECTED) imediatamente; quando todos os aprovadores tiverem aprovado a mesma versão, a situação deve mudar para Aprovada (APPROVED) com a data da aprovação. O sistema deve recusar decisões sobre versão desatualizada, sobre ata que não está em aprovação e de quem não é aprovador, inclusive do presidente que não estava presente.

| Campo | Especificação |
| --- | --- |
| Ator principal | Aprovador da ata |
| Atores secundários | — |
| Tela e gatilho | Reuniões → cartão da reunião → Ata → Aprovar ata / Rejeitar ata → Confirmar |
| Pré-condições | Ata IN_REVIEW; usuário em required_approver_ids. |
| Contrato HTTP | PATCH /meetings/:meetingId/minutes/approval |
| Dados gravados | meeting_minutes_approvals: minutes_id, user_id, version, decision, comment, decided_at; meeting_minutes.status e approved_at. |
| Diagrama de sequência | [seq-ata](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-ata.svg) |

**Fluxo principal**

1. O aprovador lê a ata, opcionalmente comenta e toca Aprovar ou Rejeitar; MeetingCard.confirmDecision() pede confirmação e chama App.approveMeetingMinutes() com a versão exibida.
2. approveMeetingMinutesWithApi() envia PATCH /api/meetings/:id/minutes/approval.
3. routes/meetings.js bloqueia a reunião, confere versão, situação e se o usuário é aprovador.
4. A rota grava ou substitui a decisão da pessoa, conta as aprovações da versão e recalcula a situação (APPROVED, REJECTED ou IN_REVIEW).
5. O aplicativo atualiza a ata e as decisões exibidas.

**Alternativas e exceções**

- Decisão inválida ou comentário acima de 2.000 caracteres: HTTP 400. Versão ausente: HTTP 400.
- Versão desatualizada ou ata fora de aprovação: HTTP 409. Usuário que não é aprovador: HTTP 403.
- Reprovação: o presidente corrige (RF02.07, nova versão) e reenvia (RF02.08).

<a id="rf0210"></a>

### RF02.10 — Gerar PDF da ata

O sistema deve gerar no servidor o PDF da versão salva da ata, contendo reunião (título, pauta e horários), comissão, organização, autor e último editor, versão, situação, presentes com horários e decisões dos aprovadores, com datas no fuso horário do aparelho (padrão America/Sao_Paulo). O PDF deve estar disponível ao presidente e aos convidados, ser gerado somente se a versão pedida for a atual, identificar atas não aprovadas como documento não final e ser aberto no navegador por ticket vinculado à sessão e válido por 60 segundos.

| Campo | Especificação |
| --- | --- |
| Ator principal | Presidente da comissão |
| Atores secundários | Convidado da reunião |
| Tela e gatilho | Reuniões → cartão da reunião → Ata → Exportar PDF |
| Pré-condições | Ata salva e sem alterações pendentes na tela. |
| Contrato HTTP | HEAD/GET /meetings/:meetingId/minutes/pdf; POST /auth/download-ticket |
| Dados gravados | download_tickets temporário; o PDF não é gravado no banco. |
| Diagrama de sequência | [seq-pdf](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-pdf.svg) |

**Fluxo principal**

1. O usuário toca Exportar PDF; MeetingCard.exportMinutesPdf() chama services/meetingMinutesPdf.prepareMinutesPdf(), que monta a URL (buildMinutesPdfUrl) e faz HEAD autenticado.
2. A rota HEAD /meetings/:id/minutes/pdf confere acesso, existência e versão e responde só com cabeçalhos.
3. authorizePdfDownload() obtém o ticket (POST /auth/download-ticket) e o aplicativo abre o navegador com a URL e o ticket.
4. A rota GET lê os dados da ata, libera a transação e chama services/meetingMinutesPdf.generateMeetingMinutesPdf() no backend.

**Alternativas e exceções**

- Sem acesso: HTTP 403. Ata inexistente: HTTP 404. Versão desatualizada: HTTP 409 (STALE_VERSION).
- Fuso horário inválido: HTTP 400. Ticket expirado: HTTP 401.
- O PDF não contém assinatura digital e não altera a ata.

<a id="rf0301"></a>

### RF03.01 — Abrir votação

O sistema deve permitir que o presidente abra uma votação na reunião, somente depois de haver pelo menos uma entrada registrada, informando uma pergunta (até 500 caracteres), de 2 a 8 propostas diferentes entre si (até 160 caracteres cada, uma por linha), a identificação dos votos — aberta (PUBLIC: os nomes aparecem com a escolha) ou fechada (SECRET: só a contagem) — e se os resultados ficam ocultos até o encerramento. O sistema deve acrescentar automaticamente as escolhas "Em branco" e "Nulo" ao final, recusar essas palavras como propostas e manter a configuração imutável. A votação é independente da aprovação da ata.

| Campo | Especificação |
| --- | --- |
| Ator principal | Presidente da comissão |
| Atores secundários | — |
| Tela e gatilho | Reuniões → cartão da reunião → Votações → Pergunta, Opções, Identificação, Resultados → Abrir votação |
| Pré-condições | Sessão do presidente; pelo menos uma entrada registrada. |
| Contrato HTTP | POST /meetings/:meetingId/votes |
| Dados gravados | meeting_votes: question, status = OPEN, visibility, hide_results, created_by; meeting_vote_options: label, position, kind. |
| Diagrama de sequência | [seq-votacoes](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-votacoes.svg) |

**Fluxo principal**

1. O presidente preenche o formulário; MeetingCard.openVote() separa as opções por linha e chama App.createMeetingVote() com { visibility, hideResults }.
2. createMeetingVoteWithApi() envia POST /api/meetings/:id/votes.
3. routes/meetings.js valida pergunta, opções e configuração, bloqueia a reunião, exige presidente e confere a presença.
4. A rota insere a votação OPEN e as opções numeradas (propostas como OPTION, depois BLANK e NULL).
5. App.js sincroniza para exibir a votação a todos.

**Alternativas e exceções**

- Pergunta vazia, menos de 2 ou mais de 8 propostas, propostas repetidas ou longas: HTTP 400.
- "Em branco" ou "Nulo" como proposta: HTTP 400. Identificação ou exibição inválida: HTTP 400.
- Nenhuma entrada registrada: HTTP 409. Usuário que não é presidente: HTTP 403.

<a id="rf0302"></a>

### RF03.02 — Votar ou alterar o voto

O sistema deve permitir que o participante com entrada registrada escolha uma única opção (inclusive Em branco ou Nulo) em cada votação aberta e altere a escolha enquanto a votação estiver aberta, mantendo um voto por pessoa e votação. O participante deve sempre ver o próprio voto; a contagem por opção deve ser exibida durante a votação somente se os resultados não estiverem ocultos, e os nomes dos votantes somente em votação aberta (PUBLIC) com resultados visíveis.

| Campo | Especificação |
| --- | --- |
| Ator principal | Participante da reunião |
| Atores secundários | — |
| Tela e gatilho | Reuniões → cartão da reunião → Votações → tocar na opção |
| Pré-condições | Votação OPEN; entrada registrada na reunião. |
| Contrato HTTP | POST /meetings/:meetingId/votes/:voteId/ballot |
| Dados gravados | meeting_vote_ballots: vote_id, option_id, user_id, cast_at (um por pessoa e votação). |
| Diagrama de sequência | [seq-votacoes](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-votacoes.svg) |

**Fluxo principal**

1. O participante toca uma opção; MeetingCard.perform("ballot") chama App.castMeetingVote().
2. castMeetingVoteWithApi() envia POST /api/meetings/:id/votes/:voteId/ballot.
3. routes/meetings.js bloqueia a reunião e a votação, confere a situação OPEN e a entrada registrada.
4. A rota grava o voto com INSERT ... ON CONFLICT (vote_id, user_id) DO UPDATE, garantindo que a opção pertence à votação.
5. App.js sincroniza; services/voteResults.loadVoteResults() aplica as regras de visibilidade na apuração devolvida.

**Alternativas e exceções**

- Votação encerrada: HTTP 409. Sem entrada registrada: HTTP 403.
- Opção de outra votação ou ausente: HTTP 400. Votação inexistente: HTTP 404.

<a id="rf0303"></a>

### RF03.03 — Encerrar votação

O sistema deve permitir que o presidente encerre uma votação aberta, após confirmação, registrando a data de encerramento. Depois de encerrada, nenhum voto pode ser registrado ou alterado, os resultados ocultos passam a ser exibidos e o resultado permanece disponível para consulta e no relatório de resultados (RF03.12).

| Campo | Especificação |
| --- | --- |
| Ator principal | Presidente da comissão |
| Atores secundários | — |
| Tela e gatilho | Reuniões → cartão da reunião → Votações → Encerrar votação → Encerrar |
| Pré-condições | Sessão do presidente; votação OPEN. |
| Contrato HTTP | PATCH /meetings/:meetingId/votes/:voteId/close |
| Dados gravados | meeting_votes.status = CLOSED e closed_at. |
| Diagrama de sequência | [seq-votacoes](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-votacoes.svg) |

**Fluxo principal**

1. O presidente toca Encerrar votação e confirma; MeetingCard chama App.closeMeetingVote().
2. closeMeetingVoteWithApi() envia PATCH /api/meetings/:id/votes/:voteId/close.
3. routes/meetings.js exige presidente e atualiza a votação para CLOSED somente se ainda estiver OPEN.
4. App.js sincroniza a apuração final.

**Alternativas e exceções**

- Votação inexistente ou já encerrada: HTTP 409. Usuário que não é presidente: HTTP 403.

<a id="rf0312"></a>

### RF03.12 — Gerar relatório de resultados da reunião

O sistema deve gerar, para o presidente e os convidados, um relatório da reunião com título, pauta, horários, comissão, organização, quantidade de presentes, texto, situação e versão da ata e a apuração de cada votação (pergunta, situação, contagem por opção e, em votação aberta, os votos identificados), respeitando as mesmas regras de visibilidade de RF03.02 e identificando apurações ainda em andamento como parciais. O relatório deve ser exibido como texto para copiar e enviado ao menu de compartilhamento do aparelho, sem ser armazenado em cache.

| Campo | Especificação |
| --- | --- |
| Ator principal | Presidente da comissão |
| Atores secundários | Convidado da reunião |
| Tela e gatilho | Reuniões → cartão da reunião → Votações → Gerar relatório de resultados |
| Pré-condições | Sessão de presidente ou convidado da reunião. |
| Contrato HTTP | GET /meetings/:meetingId/results/report |
| Dados gravados | Somente leitura (Cache-Control: private, no-store). |
| Diagrama de sequência | [seq-resultados](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-resultados.svg) |

**Fluxo principal**

1. O usuário toca Gerar relatório; MeetingCard.generateResultsReport() chama meetingRequest("/:id/results/report").
2. routes/meetings.js confere presidente ou convite e lê reunião, presença e ata.
3. services/voteResults.loadVoteResults() devolve votações, opções, contagens e votos públicos já filtrados pela visibilidade.
4. services/meetingResults.buildMeetingResultsText() monta o texto, exibido e compartilhado.

**Alternativas e exceções**

- Sem convite e sem papel de presidente: HTTP 403. Reunião inexistente: HTTP 404.
- Compartilhamento indisponível: o texto fica na tela para copiar.

<a id="rf0304"></a>

### RF03.04 — Consultar relatório individual de participação

O sistema deve exibir ao usuário autenticado um relatório individual com: as organizações a que pertence e o papel em cada uma (proprietário, membro ou coordenador); as comissões de que participa e o papel (integrante ou coordenador); e as reuniões em que teve entrada registrada, com título, organização, comissão, início e término previstos, horários de entrada e saída e situação da ata, da mais recente para a mais antiga. O relatório deve usar somente a identidade da sessão, não incluir reuniões em que a pessoa apenas foi convidada e poder ser atualizado e compartilhado como texto.

| Campo | Especificação |
| --- | --- |
| Ator principal | Usuário autenticado |
| Atores secundários | — |
| Tela e gatilho | Menu → Relatório → Atualizar relatório / Compartilhar relatório |
| Pré-condições | Sessão válida. |
| Contrato HTTP | GET /meetings/participation/report |
| Dados gravados | Somente leitura. |
| Diagrama de sequência | [seq-relatorio-participacao](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-relatorio-participacao.svg) |

**Fluxo principal**

1. Ao abrir a tela, MeetingParticipationScreen.refresh() chama fetchMeetingParticipationReportWithApi() → GET /api/meetings/participation/report.
2. routes/meetings.js executa em paralelo três consultas filtradas por req.auth.id: organizações, comissões e reuniões com entrada registrada.
3. A tela exibe as três seções com horários no fuso do aparelho.
4. Compartilhar: services/participationReport.buildParticipationReportText() monta o texto e o envia a Share.share() (ou navigator.share/área de transferência na web).

**Alternativas e exceções**

- Sem participação: cada seção exibe "Nenhuma".
- Falha do servidor: HTTP 500 e a tela mostra a mensagem, mantendo o botão Atualizar.

<a id="rf0305"></a>

### RF03.05 — Consultar manual do usuário

O sistema deve disponibilizar, na aba Manual, um manual de utilização embutido no aplicativo, consultável sem conexão com a API, com introdução, descrição dos perfis de usuário, capítulos com passo a passo (criar conta e entrar; perfil e preferências; participar de uma organização; cadastrar e administrar a organização; comissões; agendar e editar reuniões; convite e presença; arquivos e lista de presença; votações; ata; relatório individual; administração do sistema), perguntas frequentes e glossário, cada parte expansível ao toque. O mesmo conteúdo deve poder ser exportado para o documento do manual (docs/guias/MANUAL_DO_USUARIO.md).

| Campo | Especificação |
| --- | --- |
| Ator principal | Usuário autenticado |
| Atores secundários | — |
| Tela e gatilho | Menu → Manual → tocar no capítulo, em Perguntas frequentes ou Glossário |
| Pré-condições | Sessão aberta no aplicativo (o conteúdo não depende da API). |
| Contrato HTTP | Sem endpoint (conteúdo local em constants/userManual.js) |
| Dados gravados | Somente leitura. |
| Diagrama de sequência | [seq-manual-consulta](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-manual-consulta.svg) |

**Fluxo principal**

1. O usuário toca Manual; NavigationTabs chama onOpenManual e App.js mostra ManualScreen.
2. ManualScreen lê USER_MANUAL de constants/userManual.js e exibe introdução, perfis e a lista de capítulos.
3. Ao tocar um capítulo, ManualScreen.toggle(id) expande apenas aquele item.
4. Para atualizar o documento do repositório, o comando npm run manual (scripts/export-manual.js) gera o Markdown a partir da mesma constante.

**Alternativas e exceções**

- Sem conexão: o manual continua disponível, pois está no pacote do aplicativo.

<a id="rf25"></a>

### RF25 — Sincronizar os dados autorizados

O sistema deve carregar do servidor, após o login e a cada ação que altera dados ou ao tocar Atualizar, um retrato dos dados que a pessoa pode ver: organizações próprias, vinculadas e o diretório de organizações aprovadas; solicitações próprias ou da organização que possui; comissões e integrantes dessas organizações; reuniões em que é convidada ou que gerencia, com convites, presença, atas, decisões, votações e o próprio voto; e as pessoas relacionadas. O administrador do sistema recebe todos os dados. O cache local deve guardar esse retrato sem senhas, tokens ou segredos e nunca substituir a autenticação no servidor.

| Campo | Especificação |
| --- | --- |
| Ator principal | Usuário autenticado |
| Atores secundários | — |
| Tela e gatilho | Login, botões Atualizar e conclusão de operações que alteram dados |
| Pré-condições | Sessão válida. |
| Contrato HTTP | GET /sync |
| Dados gravados | Somente leitura no servidor; cache local sanitizado atualizado. |
| Diagrama de sequência | [seq-sincronizacao](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-sincronizacao.svg) |

**Fluxo principal**

1. App.js chama useSynpleData.syncWithRemote(), que confere o token (getSessionToken) e chama fetchRemoteData() → GET /api/sync.
2. security.authenticate() valida a sessão; routes/sync.js consulta as tabelas e aplica security.scopeSnapshot(snapshot, req.auth).
3. O hook grava os dados com removeCredentials() e marca o servidor como ONLINE.
4. services/storage.saveData() grava o JSON sanitizado em AsyncStorage (@synple:incremento-1).

**Alternativas e exceções**

- Sem token: nada é consultado. Servidor indisponível: os dados atuais permanecem e o estado passa a OFFLINE.
- Sessão expirada: HTTP 401; a pessoa precisa entrar novamente.

<a id="rf15"></a>

### RF15 — Consultar contadores administrativos

O sistema deve exibir ao administrador do sistema, na tela Sistema, um relatório resumido com a quantidade total de usuários, organizações, comissões e solicitações de ingresso pendentes, calculados a partir dos dados sincronizados sem filtro (RF25).

| Campo | Especificação |
| --- | --- |
| Ator principal | Administrador do sistema |
| Atores secundários | — |
| Tela e gatilho | Menu do administrador → Sistema → Relatório resumido |
| Pré-condições | Sessão SYSTEM_ADMIN. |
| Contrato HTTP | GET /sync |
| Dados gravados | Somente leitura. |
| Diagrama de sequência | [seq-sincronizacao](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-sincronizacao.svg) |

**Fluxo principal**

1. App.js passa a SystemScreen os totais calculados dos dados sincronizados (usersCount, organizationsCount, commissionsCount, pendingRequestsCount).
2. SystemScreen exibe os quatro números no cartão Relatório resumido.
3. Os totais mudam após cada sincronização.

**Alternativas e exceções**

- Sem conexão: são exibidos os totais da última sincronização.

<a id="rf14"></a>

### RF14 — Consultar informações operacionais do servidor

O sistema deve exibir ao administrador do sistema as informações reais do servidor em execução: nome e versão da API, versão do Node.js, horário de início e tempo online do processo, processo (PID, plataforma, arquitetura, se roda em container Docker ou máquina local, ambiente e porta), memória do host e da API, conexões (sessões ativas, conexões do banco e pool), quantidade e tamanho dos anexos e o banco (situação, nome, versão, horário e tempo de resposta). Usuários sem papel de administrador devem ser impedidos.

| Campo | Especificação |
| --- | --- |
| Ator principal | Administrador do sistema |
| Atores secundários | — |
| Tela e gatilho | Menu do administrador → Sistema (carregado ao abrir a tela) |
| Pré-condições | Sessão SYSTEM_ADMIN. |
| Contrato HTTP | GET /system |
| Dados gravados | Somente leitura. |
| Diagrama de sequência | [seq-sistema](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-sistema.svg) |

**Fluxo principal**

1. SystemScreen chama fetchSystemInfo() → GET /api/system ao abrir.
2. security.adminOnly() exige SYSTEM_ADMIN; routes/system.js consulta o banco (NOW(), version(), sessões, anexos, conexões) e o processo (os, process).
3. SystemScreen exibe os dados no cartão Status do sistema.

**Alternativas e exceções**

- Usuário sem papel de administrador: HTTP 403.
- Servidor indisponível: a tela mostra "Não foi possível consultar o estado real do servidor."
- Contagem de conexões do banco indisponível no provedor: o campo aparece como "—".

<a id="rf16"></a>

### RF16 — Verificar disponibilidade do servidor

O sistema deve permitir que o administrador do sistema verifique, a pedido, se a API e o banco de dados estão respondendo, exibindo o tempo online da API e a situação do banco e recarregando as informações operacionais (RF14). O botão deve ficar bloqueado até a resposta. O aplicativo não reinicia processos: reinício é tarefa operacional feita no Docker.

| Campo | Especificação |
| --- | --- |
| Ator principal | Administrador do sistema |
| Atores secundários | — |
| Tela e gatilho | Sistema → API / PostgreSQL → botão Verificar |
| Pré-condições | Sessão SYSTEM_ADMIN. |
| Contrato HTTP | GET /system |
| Dados gravados | Somente leitura. |
| Diagrama de sequência | [seq-sistema](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-sistema.svg) |

**Fluxo principal**

1. O administrador toca Verificar; SystemScreen.run() bloqueia os botões e chama App.restartSubsystem().
2. App.restartSubsystem() chama fetchSystemInfo() → GET /api/system e mostra o alerta com tempo online e situação do banco.
3. App.js sincroniza os dados e SystemScreen recarrega os detalhes (loadDetails).

**Alternativas e exceções**

- Servidor indisponível: alerta "Servidor indisponível" com a mensagem do erro.

<a id="rf17"></a>

### RF17 — Consultar marcos de inicialização

O sistema deve exibir ao administrador do sistema a data e hora em que a instalação foi inicializada (primeira aplicação da migração, gravada uma única vez em system_metadata) e a data e hora em que o processo atual da API foi iniciado, sem alterar esses valores em consultas ou reinícios.

| Campo | Especificação |
| --- | --- |
| Ator principal | Administrador do sistema |
| Atores secundários | — |
| Tela e gatilho | Sistema → Status do sistema |
| Pré-condições | Sessão SYSTEM_ADMIN. |
| Contrato HTTP | GET /system; GET /sync |
| Dados gravados | Somente leitura. |
| Diagrama de sequência | [seq-sistema](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-sistema.svg) |

**Fluxo principal**

1. routes/sync.js devolve system.initializedAt lido de system_metadata; routes/system.js devolve startedAt e initializedAt.
2. SystemScreen exibe "Inicializado em" e "Servidor iniciado em" no fuso do aparelho.

**Alternativas e exceções**

- Instalação antiga sem marco histórico: é exibida a data da primeira migração que criou o registro.

## 6. Requisitos não funcionais

| ID | Atributo | Critério verificável | Como verificar / evidência |
| --- | --- | --- | --- |
| RNF01 | Autenticação | Recurso privado sem token válido responde 401 e não grava nada; o token é aleatório (32 bytes), o banco guarda apenas o SHA-256 e a sessão vale 7 dias | security.test.js |
| RNF02 | Autorização | A identidade vem da sessão: `bindActor` sobrescreve userId/actorId/createdBy enviados pelo cliente; usuário não altera outra conta nem acessa /system sem SYSTEM_ADMIN | security.test.js |
| RNF03 | Credenciais locais | O cache do aparelho (AsyncStorage) não contém campos de senha, token ou segredo, inclusive aninhados | cacheSafety.test.js |
| RNF04 | Validade de credenciais | Código de ativação e de recuperação: 15 min; ticket de download: 60 s; código de presença: até 10 min; troca e recuperação de senha revogam todas as sessões | security.test.js, meetings.test.js |
| RNF05 | Limitação de tentativas | Login, Google e troca de senha: 10 em 120 s; envio/reenvio de código: 3 em 300 s; ativação e redefinição: 5 em 300 s; código de presença: 5 em 900 s; o excedente responde 429 | security.test.js |
| RNF06 | Integridade transacional | Agendamento, edição de reunião, comissão, integrantes, transferência, presença, ata, votos e exclusão de conta executam em transação e não deixam gravação parcial | meetings.test.js, security.test.js |
| RNF07 | Concorrência | Presença, envio da ata, decisões e votos bloqueiam a reunião (FOR UPDATE); decisão sobre versão antiga, voto após encerramento e encerramento duplicado respondem 409 | meetings.test.js, voting.test.js |
| RNF08 | Persistência confirmada | A interface só informa sucesso depois da resposta positiva da API; não existe gravação offline | Revisão de código; roteiro manual |
| RNF09 | Privacidade | O snapshot de uma conta não contém pessoas, reuniões ou atas de organizações às quais ela não pertence; votos secretos não revelam a escolha de terceiros | security.test.js, voting.test.js |
| RNF10 | Compatibilidade | Expo SDK 58.1 / React Native 0.88; Android 7 (API 24) ou superior; iOS 16.4 ou superior; Node.js 22.13 ou superior; PostgreSQL 16 | [Versões](tecnologias-versoes.md); validação em aparelhos registrada em [Validação em aparelhos](VALIDACAO_EM_APARELHOS.md) |
| RNF11 | Usabilidade e acessibilidade | Mensagens de erro junto ao campo; temas claro e escuro; botões bloqueados durante a operação; textos de acessibilidade nos campos obrigatórios | [Interfaces](INTERFACES.md); roteiro manual |
| RNF12 | PDF | PDFs gerados em memória, em português, com versão, situação e fuso identificados; download apenas com sessão ou ticket de 60 s, sem cache | meetingMinutesPdf.test.js |
| RNF13 | Comunicação | Produção deve usar HTTPS com endereço estável; HTTP em rede local é apenas para desenvolvimento | [Como rodar](guias/COMO_RODAR_DOCKER.md) |
| RNF14 | Manutenção | Requisitos, diagramas de casos de uso e snapshot são gerados de uma fonte única e validados por `validate-documentation.cjs` | Script de validação |

## 7. Diagramas de sequência

Convenção: cada participante é um arquivo real do código (tela, `App.js`, `services/api.js`, middleware, rota ou serviço do backend) e cada mensagem é uma função, rota HTTP ou comando SQL existente nesse arquivo. Retornos tracejados mostram a resposta HTTP ou o valor devolvido.

| Diagrama | Requisitos | Imagem | Fonte |
| --- | --- | --- | --- |
| seq-requisicao-protegida | Todas as rotas privadas | [SVG](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-requisicao-protegida.svg) | [PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/seq-requisicao-protegida.puml) |
| seq-cadastro | [RF07](#rf07), [RF21](#rf21) | [SVG](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-cadastro.svg) | [PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/seq-cadastro.puml) |
| seq-login | [RF19](#rf19) | [SVG](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-login.svg) | [PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/seq-login.puml) |
| seq-google | [RF20](#rf20) | [SVG](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-google.svg) | [PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/seq-google.puml) |
| seq-recuperacao | [RF11](#rf11) | [SVG](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-recuperacao.svg) | [PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/seq-recuperacao.puml) |
| seq-reabrir-sessao | [RF26](#rf26) | [SVG](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-reabrir-sessao.svg) | [PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/seq-reabrir-sessao.puml) |
| seq-senha-tema | [RF10](#rf10), [RF13](#rf13) | [SVG](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-senha-tema.svg) | [PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/seq-senha-tema.puml) |
| seq-perfil-biometria | [RF12](#rf12) | [SVG](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-perfil-biometria.svg) | [PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/seq-perfil-biometria.puml) |
| seq-saida | [RF18](#rf18) | [SVG](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-saida.svg) | [PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/seq-saida.puml) |
| seq-organizacao | [RF01](#rf01), [RF28](#rf28) | [SVG](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-organizacao.svg) | [PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/seq-organizacao.puml) |
| seq-gestao-admin | [RF02](#rf02), [RF03](#rf03), [RF27](#rf27) | [SVG](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-gestao-admin.svg) | [PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/seq-gestao-admin.puml) |
| seq-ingresso | [RF08](#rf08), [RF09](#rf09) | [SVG](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-ingresso.svg) | [PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/seq-ingresso.puml) |
| seq-convite-org | [RF23](#rf23), [RF24](#rf24) | [SVG](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-convite-org.svg) | [PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/seq-convite-org.puml) |
| seq-transferencia | [RF22](#rf22) | [SVG](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-transferencia.svg) | [PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/seq-transferencia.puml) |
| seq-comissoes | [RF04](#rf04), [RF05](#rf05) | [SVG](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-comissoes.svg) | [PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/seq-comissoes.puml) |
| seq-integrantes | [RF06](#rf06) | [SVG](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-integrantes.svg) | [PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/seq-integrantes.puml) |
| seq-agendamento | [RF02.01](#rf0201), [RF02.02](#rf0202), [RF03.07](#rf0307) | [SVG](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-agendamento.svg) | [PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/seq-agendamento.puml) |
| seq-editar-reuniao | [RF03.06](#rf0306) | [SVG](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-editar-reuniao.svg) | [PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/seq-editar-reuniao.puml) |
| seq-convite-reuniao | [RF02.03](#rf0203) | [SVG](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-convite-reuniao.svg) | [PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/seq-convite-reuniao.puml) |
| seq-presenca | [RF02.04](#rf0204), [RF02.05](#rf0205) | [SVG](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-presenca.svg) | [PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/seq-presenca.puml) |
| seq-presenca-codigo | [RF03.09](#rf0309) | [SVG](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-presenca-codigo.svg) | [PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/seq-presenca-codigo.puml) |
| seq-presenca-presidente | [RF03.10](#rf0310) | [SVG](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-presenca-presidente.svg) | [PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/seq-presenca-presidente.puml) |
| seq-lista-presenca | [RF02.06](#rf0206) | [SVG](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-lista-presenca.svg) | [PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/seq-lista-presenca.puml) |
| seq-presenca-pdf | [RF03.11](#rf0311) | [SVG](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-presenca-pdf.svg) | [PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/seq-presenca-pdf.puml) |
| seq-anexos | [RF03.08](#rf0308) | [SVG](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-anexos.svg) | [PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/seq-anexos.puml) |
| seq-ata | [RF02.07](#rf0207), [RF02.08](#rf0208), [RF02.09](#rf0209) | [SVG](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-ata.svg) | [PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/seq-ata.puml) |
| seq-pdf | [RF02.10](#rf0210) | [SVG](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-pdf.svg) | [PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/seq-pdf.puml) |
| seq-votacoes | [RF03.01](#rf0301), [RF03.02](#rf0302), [RF03.03](#rf0303) | [SVG](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-votacoes.svg) | [PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/seq-votacoes.puml) |
| seq-resultados | [RF03.12](#rf0312) | [SVG](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-resultados.svg) | [PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/seq-resultados.puml) |
| seq-relatorio-participacao | [RF03.04](#rf0304) | [SVG](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-relatorio-participacao.svg) | [PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/seq-relatorio-participacao.puml) |
| seq-manual-consulta | [RF03.05](#rf0305) | [SVG](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-manual-consulta.svg) | [PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/seq-manual-consulta.puml) |
| seq-sincronizacao | [RF25](#rf25), [RF15](#rf15) | [SVG](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-sincronizacao.svg) | [PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/seq-sincronizacao.puml) |
| seq-sistema | [RF14](#rf14), [RF16](#rf16), [RF17](#rf17) | [SVG](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-sistema.svg) | [PlantUML](Diagramas/ENTREGA_DEFINITIVA/fontes/seq-sistema.puml) |

Todas as imagens, com as demais categorias de diagramas, estão no [catálogo de diagramas](Diagramas/README.md).

## 8. Modelos de classes e relacional

- Diagramas de classes: [cadastro](Diagramas/ENTREGA_DEFINITIVA/renderizados/classes-cadastro.svg), [reuniões](Diagramas/ENTREGA_DEFINITIVA/renderizados/classes-reunioes.svg), [incremento 3](Diagramas/ENTREGA_DEFINITIVA/renderizados/classes-incremento-3.svg) e [módulos e serviços](Diagramas/ENTREGA_DEFINITIVA/renderizados/classes-servicos.svg). Descrição de cada classe, atributo e operação: [dicionário de classes](dicionario-classes.md).
- Modelo relacional: [cadastro](Diagramas/ENTREGA_DEFINITIVA/renderizados/relacional-cadastro.svg), [reuniões](Diagramas/ENTREGA_DEFINITIVA/renderizados/relacional-reunioes.svg), [incremento 3](Diagramas/ENTREGA_DEFINITIVA/renderizados/relacional-incremento-3.svg) e [segurança](Diagramas/ENTREGA_DEFINITIVA/renderizados/relacional-seguranca.svg). Todas as tabelas, colunas, restrições e índices extraídos do DDL atual: [dicionário de dados](dicionario-banco-dados.md).

## 9. Matriz de rastreabilidade

| RF | Ator principal | Caso de uso (diagrama) | Contrato HTTP | Sequência |
| --- | --- | --- | --- | --- |
| [RF07](#rf07) | Visitante | uc-contas | POST /auth/register | [seq-cadastro](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-cadastro.svg) |
| [RF21](#rf21) | Visitante | uc-contas | POST /auth/verify-email; POST /auth/resend-activation | [seq-cadastro](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-cadastro.svg) |
| [RF19](#rf19) | Visitante | uc-contas | POST /auth/login; GET /sync | [seq-login](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-login.svg) |
| [RF20](#rf20) | Visitante | uc-contas | POST /auth/google | [seq-google](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-google.svg) |
| [RF11](#rf11) | Visitante | uc-contas | POST /auth/forgot-password; POST /auth/reset-password | [seq-recuperacao](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-recuperacao.svg) |
| [RF26](#rf26) | Visitante | uc-contas | GET /auth/me | [seq-reabrir-sessao](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-reabrir-sessao.svg) |
| [RF10](#rf10) | Usuário autenticado | uc-contas | POST /auth/change-password | [seq-senha-tema](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-senha-tema.svg) |
| [RF12](#rf12) | Usuário autenticado | uc-contas | PUT /users/:id | [seq-perfil-biometria](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-perfil-biometria.svg) |
| [RF13](#rf13) | Usuário autenticado | uc-contas | PUT /users/:id com { theme } | [seq-senha-tema](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-senha-tema.svg) |
| [RF18](#rf18) | Usuário autenticado | uc-contas | POST /auth/logout | [seq-saida](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-saida.svg) |
| [RF01](#rf01) | Usuário autenticado | uc-organizacoes | POST /organizations | [seq-organizacao](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-organizacao.svg) |
| [RF28](#rf28) | Proprietário da organização | uc-organizacoes | PATCH /organizations/:id | [seq-organizacao](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-organizacao.svg) |
| [RF02](#rf02) | Administrador do sistema | uc-organizacoes | PATCH /organizations/:id/status | [seq-gestao-admin](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-gestao-admin.svg) |
| [RF03](#rf03) | Administrador do sistema | uc-organizacoes | GET /organizations; DELETE /organizations/:id | [seq-gestao-admin](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-gestao-admin.svg) |
| [RF27](#rf27) | Administrador do sistema | uc-organizacoes | DELETE /users/:id | [seq-gestao-admin](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-gestao-admin.svg) |
| [RF08](#rf08) | Usuário autenticado | uc-organizacoes | POST /organizations/:id/access-requests; PATCH /organizations/access-requests/:requestId | [seq-ingresso](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-ingresso.svg) |
| [RF09](#rf09) | Proprietário da organização | uc-organizacoes | PATCH /organizations/access-requests/:requestId | [seq-ingresso](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-ingresso.svg) |
| [RF23](#rf23) | Proprietário da organização | uc-organizacoes | POST /organizations/:id/invitations | [seq-convite-org](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-convite-org.svg) |
| [RF24](#rf24) | Usuário autenticado | uc-organizacoes | PATCH /organizations/:id/invitations/:requestId | [seq-convite-org](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-convite-org.svg) |
| [RF22](#rf22) | Proprietário da organização | uc-organizacoes | PATCH /organizations/:id/owner | [seq-transferencia](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-transferencia.svg) |
| [RF04](#rf04) | Proprietário da organização | uc-organizacoes | POST /commissions | [seq-comissoes](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-comissoes.svg) |
| [RF05](#rf05) | Proprietário da organização | uc-organizacoes | PATCH /commissions/:commissionId; DELETE /commissions/:commissionId | [seq-comissoes](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-comissoes.svg) |
| [RF06](#rf06) | Proprietário da organização | uc-organizacoes | POST /commissions/:commissionId/members; PATCH e DELETE /commissions/:commissionId/members/:userId | [seq-integrantes](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-integrantes.svg) |
| [RF02.01](#rf0201) | Presidente da comissão | uc-reunioes | POST /meetings | [seq-agendamento](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-agendamento.svg) |
| [RF02.02](#rf0202) | Presidente da comissão | uc-reunioes | POST /meetings (campo inviteeIds) | [seq-agendamento](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-agendamento.svg) |
| [RF03.07](#rf0307) | Presidente da comissão | uc-reunioes | POST /meetings; PATCH /meetings/:meetingId | [seq-agendamento](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-agendamento.svg) |
| [RF03.06](#rf0306) | Presidente da comissão | uc-reunioes | PATCH /meetings/:meetingId | [seq-editar-reuniao](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-editar-reuniao.svg) |
| [RF02.03](#rf0203) | Convidado da reunião | uc-reunioes | PATCH /meetings/:meetingId/invitation | [seq-convite-reuniao](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-convite-reuniao.svg) |
| [RF02.04](#rf0204) | Convidado da reunião | uc-reunioes | PATCH /meetings/:meetingId/attendance (action = ENTER) | [seq-presenca](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-presenca.svg) |
| [RF02.05](#rf0205) | Participante da reunião | uc-reunioes | PATCH /meetings/:meetingId/attendance (action = EXIT) | [seq-presenca](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-presenca.svg) |
| [RF03.09](#rf0309) | Presidente da comissão | uc-reunioes | POST /meetings/:meetingId/attendance-code; PATCH /meetings/:meetingId/attendance | [seq-presenca-codigo](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-presenca-codigo.svg) |
| [RF03.10](#rf0310) | Presidente da comissão | uc-reunioes | PATCH /meetings/:meetingId/attendance/:participantId | [seq-presenca-presidente](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-presenca-presidente.svg) |
| [RF02.06](#rf0206) | Presidente da comissão | uc-reunioes | GET /meetings/:meetingId/attendance | [seq-lista-presenca](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-lista-presenca.svg) |
| [RF03.11](#rf0311) | Presidente da comissão | uc-reunioes | POST /auth/download-ticket; GET /meetings/:meetingId/attendance/pdf | [seq-presenca-pdf](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-presenca-pdf.svg) |
| [RF03.08](#rf0308) | Presidente da comissão | uc-reunioes | GET e POST /meetings/:meetingId/attachments; GET /meetings/:meetingId/attachments/:attachmentId | [seq-anexos](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-anexos.svg) |
| [RF02.07](#rf0207) | Presidente da comissão | uc-atas-votacoes | POST /meetings/:meetingId/minutes | [seq-ata](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-ata.svg) |
| [RF02.08](#rf0208) | Presidente da comissão | uc-atas-votacoes | POST /meetings/:meetingId/minutes/submit | [seq-ata](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-ata.svg) |
| [RF02.09](#rf0209) | Aprovador da ata | uc-atas-votacoes | PATCH /meetings/:meetingId/minutes/approval | [seq-ata](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-ata.svg) |
| [RF02.10](#rf0210) | Presidente da comissão | uc-atas-votacoes | HEAD/GET /meetings/:meetingId/minutes/pdf; POST /auth/download-ticket | [seq-pdf](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-pdf.svg) |
| [RF03.01](#rf0301) | Presidente da comissão | uc-atas-votacoes | POST /meetings/:meetingId/votes | [seq-votacoes](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-votacoes.svg) |
| [RF03.02](#rf0302) | Participante da reunião | uc-atas-votacoes | POST /meetings/:meetingId/votes/:voteId/ballot | [seq-votacoes](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-votacoes.svg) |
| [RF03.03](#rf0303) | Presidente da comissão | uc-atas-votacoes | PATCH /meetings/:meetingId/votes/:voteId/close | [seq-votacoes](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-votacoes.svg) |
| [RF03.12](#rf0312) | Presidente da comissão | uc-atas-votacoes | GET /meetings/:meetingId/results/report | [seq-resultados](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-resultados.svg) |
| [RF03.04](#rf0304) | Usuário autenticado | uc-consultas | GET /meetings/participation/report | [seq-relatorio-participacao](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-relatorio-participacao.svg) |
| [RF03.05](#rf0305) | Usuário autenticado | uc-consultas | Sem endpoint (conteúdo local em constants/userManual.js) | [seq-manual-consulta](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-manual-consulta.svg) |
| [RF25](#rf25) | Usuário autenticado | uc-consultas | GET /sync | [seq-sincronizacao](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-sincronizacao.svg) |
| [RF15](#rf15) | Administrador do sistema | uc-consultas | GET /sync | [seq-sincronizacao](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-sincronizacao.svg) |
| [RF14](#rf14) | Administrador do sistema | uc-consultas | GET /system | [seq-sistema](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-sistema.svg) |
| [RF16](#rf16) | Administrador do sistema | uc-consultas | GET /system | [seq-sistema](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-sistema.svg) |
| [RF17](#rf17) | Administrador do sistema | uc-consultas | GET /system; GET /sync | [seq-sistema](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-sistema.svg) |

Testes automatizados: `Synple/backend/test` (security, meetings, voting, migrate, backend, demo-seed, meetingMinutesPdf) e `Synple/mobile/test` (validation, cacheSafety, session, meetings, meetingResults, meetingMinutesPdf, participationReport, userManual). Execute `npm test` em `Synple/` com o PostgreSQL do Docker ativo.

## 10. Limitações conhecidas

1. A validação do CNPJ confere 14 dígitos, não os dígitos verificadores. Alterar o CNPJ para um já usado responde 500 em vez de 409 (RF28).
2. Nome de comissão repetido é bloqueado apenas na interface; o banco não tem índice único para esse nome.
3. Revogar o vínculo organizacional (RF09) não remove automaticamente os vínculos de comissão da pessoa.
4. A exclusão de organização (RF03) segue as cascatas do banco e remove reuniões, atas e votações; não há proteção de histórico nessa rota.
5. Convite de organização é interno (sem e-mail) e não pode ser refeito para quem já recusou, pois o vínculo único já existe.
6. Não há login offline. Sair sem conexão limpa o aparelho, mas a sessão no servidor só expira no prazo de 7 dias.
7. A biometria é verificação local do aparelho; o servidor não recebe atestado biométrico. Exige build com os módulos nativos.
8. A ata guarda apenas a versão atual e as decisões dessa versão; não há histórico completo de versões nem assinatura digital.
9. O sigilo do voto fechado se refere ao que o aplicativo exibe; operadores do banco conseguem ver a escolha de cada pessoa.
10. O registro de entrada também é aceito, pela API, para membro aprovado da organização sem convite aceito; a interface só oferece o botão a convidados.
