// Fonte única do manual do usuário: a tela Manual do app e o arquivo
// docs/guias/MANUAL_DO_USUARIO.md (gerado por scripts/export-manual.js) usam este conteúdo.
const USER_MANUAL = {
  title: 'Manual do usuário do Synple',
  revision: '26/11/2026',
  introduction: [
    'O Synple organiza a vida de coletivos, associações e empresas: organizações, comissões, reuniões, presença, votações e atas ficam registradas em um só lugar, com as regras aplicadas pelo servidor.',
    'Este manual explica, passo a passo, o que cada tipo de usuário pode fazer. Cada capítulo indica quem pode executar a tarefa, os passos na ordem em que aparecem na tela e os cuidados importantes.',
  ],
  roles: [
    ['Usuário', 'Qualquer pessoa com conta. Procura organizações, solicita acesso, participa de reuniões para as quais foi convidado, vota e aprova atas.'],
    ['Proprietário da organização', 'Quem cadastrou a organização. Gerencia integrantes, convites e comissões, e tem os mesmos poderes do presidente em todas as comissões da organização.'],
    ['Coordenador (presidente) da comissão', 'Integrante escolhido pelo proprietário. Agenda reuniões, controla a presença, abre e encerra votações e redige a ata.'],
    ['Administrador do sistema', 'Conta interna da plataforma. Aprova organizações novas e acompanha usuários e o estado do sistema nas áreas Gestão e Sistema.'],
  ],
  chapters: [
    {
      id: 'acesso',
      title: 'Criar conta e entrar',
      who: 'Todos',
      summary: 'Como criar a conta, ativá-la, entrar e recuperar a senha.',
      steps: [
        'Abra o app e toque em Criar conta. Informe nome completo, e-mail, telefone e uma senha de pelo menos oito caracteres, repetida em Confirmar senha.',
        'Digite o código de ativação enviado para o seu e-mail. Se ele não chegar, toque em Reenviar código.',
        'Nas próximas vezes, informe e-mail e senha e toque em Entrar, ou use Continuar com Google.',
        'Se esquecer a senha, toque em Esqueci minha senha, informe o código recebido por e-mail e cadastre a nova senha.',
      ],
      notes: [
        'Não existe botão de “entrar como administrador”: o servidor reconhece o papel da conta e abre a área correta.',
        'A senha do Synple é independente da senha da sua conta Google.',
      ],
    },
    {
      id: 'perfil',
      title: 'Perfil e preferências',
      who: 'Todos',
      summary: 'Atualizar dados pessoais, senha e tema.',
      steps: [
        'Toque em Perfil na barra de navegação.',
        'Em Dados pessoais, altere nome ou telefone e toque em Salvar dados. Confirme com a biometria do celular quando solicitado.',
        'Em Trocar senha, informe a senha atual, a nova senha duas vezes e toque em Atualizar senha.',
        'Em Tema preferido, escolha Claro ou Escuro. A preferência fica salva na sua conta.',
      ],
      notes: ['O e-mail de acesso não pode ser alterado, pois foi verificado no cadastro.'],
    },
    {
      id: 'organizacoes',
      title: 'Participar de uma organização',
      who: 'Usuário',
      summary: 'Encontrar uma organização e pedir para entrar, ou responder a um convite.',
      steps: [
        'Toque em Organizações e pesquise pelo nome.',
        'No cartão da organização, toque em Solicitar entrada e aguarde a aprovação do proprietário.',
        'Se você recebeu um convite, ele aparece na mesma tela: toque em Aceitar convite ou Recusar.',
      ],
      notes: ['Somente organizações aprovadas pelo administrador do sistema aparecem na pesquisa.'],
    },
    {
      id: 'minha-organizacao',
      title: 'Cadastrar e administrar a sua organização',
      who: 'Proprietário da organização',
      summary: 'Cadastrar a organização, aprovar integrantes, enviar convites e transferir a propriedade.',
      steps: [
        'Toque em Minha organização e preencha Criar organização com o nome e o CNPJ. A organização fica pendente até o administrador do sistema aprová-la.',
        'Depois da aprovação, acompanhe os pedidos de entrada e aprove ou recuse cada integrante.',
        'Para trazer alguém, use Convidar participante e toque em Enviar convite.',
        'Em Dados da organização, corrija as informações e toque em Salvar organização.',
        'Se precisar deixar a organização com outra pessoa, use Transferir cargo de dono no cartão do integrante.',
      ],
      notes: [],
    },
    {
      id: 'comissoes',
      title: 'Comissões e grupos de trabalho',
      who: 'Proprietário da organização',
      summary: 'Criar comissões, montar a equipe e escolher o coordenador (presidente).',
      steps: [
        'Toque em Comissões (ou em Gerenciar comissões e equipe, na tela Minha organização).',
        'Em Nova comissão ou grupo de trabalho, informe nome, tipo e descrição e toque em Cadastrar comissão.',
        'Abra a equipe da comissão e adicione os integrantes da organização.',
        'Defina quem é o Coordenador. Ele passa a presidir as reuniões dessa comissão.',
      ],
      notes: ['Um usuário comum não ganha permissões de coordenador escolhendo uma opção na tela: o papel é sempre definido pelo proprietário.'],
    },
    {
      id: 'reunioes',
      title: 'Agendar e editar reuniões',
      who: 'Coordenador da comissão e proprietário da organização',
      summary: 'Criar a reunião, convidar os integrantes e ajustar o agendamento.',
      steps: [
        'Toque em Reuniões e, se houver mais de uma, escolha a comissão.',
        'Toque em Nova reunião. Informe título, pauta, data e hora de início e término (ou marque Dia todo), local e detalhes.',
        'Selecione os convidados entre os integrantes da comissão e salve.',
        'Enquanto a reunião não começar e ninguém tiver registrado presença, use Editar agendamento para alterar os dados. Os convidados precisam confirmar de novo.',
      ],
      notes: [
        'Não é possível agendar no passado nem responder a convites depois do término.',
        'Os erros de preenchimento aparecem junto a cada campo.',
      ],
    },
    {
      id: 'presenca',
      title: 'Responder ao convite e registrar presença',
      who: 'Convidados e integrantes da organização',
      summary: 'Confirmar participação e registrar entrada, saída e retorno.',
      steps: [
        'Em Reuniões, toque em Abrir reunião e escolha a aba Presença.',
        'Toque em Aceitar convite (ou Recusar, se não puder participar).',
        'Durante o horário da reunião, toque em Entrada com biometria. Ao sair, toque em Saída com biometria; se voltar, use Voltar para a reunião.',
        'Sem biometria, peça ao presidente o código de seis dígitos e use Entrada com código ou Saída com código na aba Arquivos.',
      ],
      notes: [
        'O presidente gera o código em Gerar código válido por até 10 minutos e também pode registrar a entrada e a saída de cada convidado que aceitou.',
        'Os horários e quem fez o registro ficam gravados no servidor. A biometria é apenas uma confirmação no próprio celular.',
        'Depois que a ata é enviada para aprovação, novas entradas ficam bloqueadas.',
      ],
    },
    {
      id: 'arquivos',
      title: 'Arquivos e lista de presença',
      who: 'Presidente anexa; convidados baixam',
      summary: 'Anexar documentos à reunião e obter a lista de presença.',
      steps: [
        'Abra a reunião e escolha a aba Arquivos.',
        'O presidente toca em Anexar PDF, imagem ou texto (até dez arquivos de até 5 MB cada).',
        'Toque no nome de um arquivo para baixá-lo.',
        'Toque em Baixar lista de presença em PDF, ou, na aba Presença, em Gerar / compartilhar lista de presença para enviar a lista em texto.',
      ],
      notes: ['Os links de download expiram depois de pouco tempo. Se um link deixar de funcionar, toque no botão de novo.'],
    },
    {
      id: 'votacoes',
      title: 'Votações',
      who: 'Presidente abre e encerra; presentes votam',
      summary: 'Abrir uma votação aberta ou secreta, votar, encerrar e gerar o relatório de resultados.',
      steps: [
        'Abra a reunião e escolha a aba Votações. É preciso que pelo menos um participante já tenha registrado entrada.',
        'O presidente escreve a pergunta e as opções (de duas a oito, uma por linha). Em branco e Nulo são incluídos automaticamente.',
        'Escolha a identificação dos votos: Aberto (identificado), em que todos veem quem votou em quê, ou Fechado (sigiloso), em que ninguém vê as escolhas individuais.',
        'Escolha a exibição dos resultados: Durante a votação ou Somente ao encerrar. No segundo caso, a contagem e as escolhas de outras pessoas ficam ocultas até o encerramento.',
        'Toque em Abrir votação. Essas configurações não podem ser alteradas depois.',
        'Cada participante com entrada registrada toca em uma opção, em Em branco ou em Nulo. É possível trocar o voto enquanto a votação estiver aberta; vale sempre o último.',
        'O presidente toca em Encerrar votação. A partir daí ninguém pode votar ou mudar o voto.',
        'Toque em Gerar relatório de resultados para obter a apuração de todas as votações da reunião, com presenças e a ata, e compartilhá-la.',
      ],
      notes: [
        'Brancos e nulos são contados separadamente das opções válidas.',
        'Resultados de votações em andamento são parciais. O sigilo e a ocultação são aplicados pelo servidor, inclusive no relatório.',
        'A votação da reunião é diferente da aprovação da ata.',
      ],
    },
    {
      id: 'atas',
      title: 'Ata: redigir, aprovar e compartilhar',
      who: 'Presidente redige; presentes aprovam; todos os convidados podem compartilhar',
      summary: 'Do rascunho à ata aprovada e compartilhada.',
      steps: [
        'Abra a reunião e escolha a aba Ata.',
        'O presidente escreve as discussões e decisões e toca em Salvar rascunho da ata.',
        'Com pelo menos um participante presente, o presidente toca em Enviar ata para aprovação.',
        'Cada pessoa que registrou entrada lê a versão, escreve um comentário se quiser e toca em Aprovar ata ou Rejeitar ata.',
        'Se alguém rejeitar, o presidente corrige o texto, toca em Salvar correção da ata e envia de novo. Cada correção gera uma nova versão.',
        'Para compartilhar, toque em Compartilhar ata: o menu do celular abre (WhatsApp, e-mail etc.) com o texto, a situação, os presentes e as aprovações.',
        'Para a versão formal, toque em Baixar ata em PDF.',
      ],
      notes: [
        'A ata só é aprovada quando todos os presentes registrados no envio aprovam a mesma versão.',
        'Salve as alterações antes de compartilhar ou baixar o PDF: os dois usam sempre a versão salva.',
        'Uma ata aprovada não pode mais ser alterada.',
      ],
    },
    {
      id: 'relatorio',
      title: 'Relatório individual',
      who: 'Todos os usuários',
      summary: 'Consultar e compartilhar as suas organizações, comissões e participações.',
      steps: [
        'Toque em Meu relatório.',
        'Confira as suas organizações (com o seu papel em cada uma), as comissões de que participa (integrante ou coordenador) e as reuniões em que sua entrada foi registrada, com entrada, saída e situação da ata.',
        'Toque em Atualizar relatório para buscar os dados mais recentes.',
        'Toque em Compartilhar relatório para enviar o relatório em texto.',
      ],
      notes: ['O relatório mostra somente os seus dados; não é possível consultar o relatório de outra pessoa.'],
    },
    {
      id: 'administracao',
      title: 'Administração do sistema',
      who: 'Administrador do sistema',
      summary: 'Aprovar organizações e acompanhar a plataforma.',
      steps: [
        'Entre com a conta administrativa. As áreas Gestão e Sistema aparecem automaticamente.',
        'Em Gestão, aprove ou recuse as organizações pendentes e acompanhe os usuários.',
        'Em Sistema, confira o estado da API e do banco de dados.',
      ],
      notes: ['Um usuário com votos registrados não pode ser excluído, para preservar os resultados.'],
    },
  ],
  faq: [
    ['O botão de entrada está desativado. Por quê?', 'A presença só pode ser registrada durante o horário da reunião e depois de aceitar o convite. Toque em Atualizar reuniões e aprovações quando a reunião começar.'],
    ['Não consigo votar.', 'Somente quem registrou entrada na reunião pode votar, e apenas enquanto a votação estiver aberta.'],
    ['Por que não vejo os resultados da votação?', 'O presidente escolheu exibir os resultados somente ao encerrar. Eles aparecem assim que a votação for encerrada.'],
    ['Não recebi o código por e-mail.', 'Confira a caixa de spam e toque em Reenviar código. O envio depende da configuração de e-mail do servidor.'],
    ['Apareceu uma mensagem de erro ao salvar.', 'A alteração não foi gravada. Confira a conexão, toque em atualizar e tente de novo. Só considere a alteração feita quando o app confirmar.'],
  ],
  glossary: [
    ['Ata', 'Registro escrito do que foi discutido e decidido na reunião.'],
    ['Comissão', 'Grupo de trabalho dentro de uma organização, com integrantes e um coordenador.'],
    ['Coordenador (presidente)', 'Integrante que conduz as reuniões da comissão.'],
    ['Voto aberto', 'Votação em que a escolha de cada participante é identificada.'],
    ['Voto fechado (secreto)', 'Votação em que só a contagem é divulgada, nunca a escolha de cada pessoa.'],
    ['Voto em branco', 'O participante decide não escolher nenhuma opção.'],
    ['Voto nulo', 'O participante anula o próprio voto. É contado separadamente do branco.'],
  ],
};

function buildUserManualMarkdown(manual = USER_MANUAL) {
  const lines = [`# ${manual.title}`, '', `Revisão: ${manual.revision}. Este arquivo é gerado a partir do manual exibido no app (\`Synple/mobile/src/constants/userManual.js\`); para alterá-lo, edite essa fonte e rode \`npm run manual\` na pasta \`Synple/mobile\`.`, ''];
  lines.push('## Apresentação', '', ...manual.introduction.flatMap((p) => [p, '']));
  lines.push('## Perfis de usuário', '', '| Perfil | O que pode fazer |', '| --- | --- |', ...manual.roles.map(([role, text]) => `| ${role} | ${text} |`), '');
  lines.push('## Sumário', '', ...manual.chapters.map((c, i) => `${i + 1}. [${c.title}](#${i + 1}-${c.id})`), `${manual.chapters.length + 1}. [Perguntas frequentes](#perguntas-frequentes)`, `${manual.chapters.length + 2}. [Glossário](#glossário)`, '');
  manual.chapters.forEach((chapter, index) => {
    lines.push(`<a id="${index + 1}-${chapter.id}"></a>`, `## ${index + 1}. ${chapter.title}`, '', `**Quem pode:** ${chapter.who}. ${chapter.summary}`, '', '**Passo a passo**', '');
    chapter.steps.forEach((step, i) => lines.push(`${i + 1}. ${step}`));
    lines.push('');
    if (chapter.notes.length) lines.push('**Importante**', '', ...chapter.notes.map((note) => `- ${note}`), '');
  });
  lines.push('## Perguntas frequentes', '', ...manual.faq.flatMap(([q, a]) => [`**${q}**`, '', a, '']));
  lines.push('## Glossário', '', ...manual.glossary.map(([term, definition]) => `- **${term}:** ${definition}`), '');
  return lines.join('\n');
}

module.exports = { USER_MANUAL, buildUserManualMarkdown };
