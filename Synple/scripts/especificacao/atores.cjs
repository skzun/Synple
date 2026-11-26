// Fonte única dos atores. Os diagramas de casos de uso, as fichas e a tabela de
// atores da especificação usam exatamente estes nomes (validado por
// validate-documentation.cjs). "pai" indica generalização UML (o filho herda os
// casos de uso do pai).
module.exports = [
  { id: 'V', nome: 'Visitante', tipo: 'humano', definicao: 'Pessoa que ainda não tem sessão aberta no aplicativo. Pode criar e ativar conta, entrar com e-mail/senha ou Google, recuperar a senha e reabrir uma sessão guardada no aparelho.' },
  { id: 'U', nome: 'Usuário autenticado', tipo: 'humano', definicao: 'Pessoa com sessão válida. A identidade vem sempre do token Bearer validado pelo servidor (services/security.js), nunca de um userId enviado pelo aplicativo.' },
  { id: 'A', nome: 'Administrador do sistema', pai: 'U', tipo: 'humano', definicao: 'Usuário com users.system_role = SYSTEM_ADMIN. Decide a situação das organizações, remove organizações e contas e consulta as informações operacionais do servidor.' },
  { id: 'O', nome: 'Proprietário da organização', pai: 'U', tipo: 'humano', definicao: 'Usuário apontado por organizations.owner_id. Administra a própria organização (dados, membros, convites, comissões e transferência de propriedade). É um papel por organização, não global.' },
  { id: 'P', nome: 'Presidente da comissão', pai: 'U', tipo: 'humano', definicao: 'Quem gerencia as reuniões de uma comissão: o integrante com commission_members.role = COORDINATOR ou o proprietário da organização dona da comissão (função canManage em routes/meetings.js). Agenda e edita reuniões, anexa arquivos, controla presença, redige e envia a ata e abre/encerra votações.' },
  { id: 'C', nome: 'Convidado da reunião', pai: 'U', tipo: 'humano', definicao: 'Usuário com registro em meeting_invitations para a reunião. Responde ao convite, registra presença, consulta lista de presença, anexos, ata e resultados. O acesso histórico permanece mesmo se sair da comissão.' },
  { id: 'R', nome: 'Participante da reunião', pai: 'C', tipo: 'humano', definicao: 'Convidado com entrada registrada (meeting_attendance.entered_at preenchido). Registra a própria saída e vota nas votações abertas da reunião.' },
  { id: 'Ap', nome: 'Aprovador da ata', pai: 'R', tipo: 'humano', definicao: 'Participante que estava com entrada registrada no momento em que a ata foi enviada para aprovação; seu id fica congelado em meeting_minutes.required_approver_ids. Somente ele aprova ou reprova aquela versão.' },
  { id: 'G', nome: 'Provedor Google', tipo: 'sistema', definicao: 'Sistema externo que emite o ID token OpenID Connect validado pela API (google-auth-library).' },
  { id: 'S', nome: 'Servidor SMTP', tipo: 'sistema', definicao: 'Sistema externo que entrega os códigos de ativação e de recuperação enviados por services/mailer.js.' },
  { id: 'B', nome: 'Serviço biométrico do aparelho', tipo: 'sistema', definicao: 'Biometria do sistema operacional (expo-local-authentication / SecureStore com requireAuthentication). Confirma a identidade localmente; o servidor não recebe prova biométrica.' },
];
