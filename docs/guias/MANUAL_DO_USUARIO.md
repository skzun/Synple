# Manual do usuário do Synple

Revisão: 26/11/2026. Este arquivo é gerado a partir do manual exibido no app (`Synple/mobile/src/constants/userManual.js`); para alterá-lo, edite essa fonte e rode `npm run manual` na pasta `Synple/mobile`.

## Apresentação

O Synple organiza a vida de coletivos, associações e empresas: organizações, comissões, reuniões, presença, votações e atas ficam registradas em um só lugar, com as regras aplicadas pelo servidor.

Este manual explica, passo a passo, o que cada tipo de usuário pode fazer. Cada capítulo indica quem pode executar a tarefa, os passos na ordem em que aparecem na tela e os cuidados importantes.

## Perfis de usuário

| Perfil | O que pode fazer |
| --- | --- |
| Usuário | Qualquer pessoa com conta. Procura organizações, solicita acesso, participa de reuniões para as quais foi convidado, vota e aprova atas. |
| Proprietário da organização | Quem cadastrou a organização. Gerencia integrantes, convites e comissões, e tem os mesmos poderes do presidente em todas as comissões da organização. |
| Coordenador (presidente) da comissão | Integrante escolhido pelo proprietário. Agenda reuniões, controla a presença, abre e encerra votações e redige a ata. |
| Administrador do sistema | Conta interna da plataforma. Aprova organizações novas e acompanha usuários e o estado do sistema nas áreas Gestão e Sistema. |

## Sumário

1. [Criar conta e entrar](#1-acesso)
2. [Perfil e preferências](#2-perfil)
3. [Participar de uma organização](#3-organizacoes)
4. [Cadastrar e administrar a sua organização](#4-minha-organizacao)
5. [Comissões e grupos de trabalho](#5-comissoes)
6. [Agendar e editar reuniões](#6-reunioes)
7. [Responder ao convite e registrar presença](#7-presenca)
8. [Arquivos e lista de presença](#8-arquivos)
9. [Votações](#9-votacoes)
10. [Ata: redigir, aprovar e compartilhar](#10-atas)
11. [Relatório individual](#11-relatorio)
12. [Administração do sistema](#12-administracao)
13. [Perguntas frequentes](#perguntas-frequentes)
14. [Glossário](#glossário)

<a id="1-acesso"></a>
## 1. Criar conta e entrar

**Quem pode:** Todos. Como criar a conta, ativá-la, entrar e recuperar a senha.

**Passo a passo**

1. Abra o app e toque em Criar conta. Informe nome completo, e-mail, telefone e uma senha de pelo menos oito caracteres, repetida em Confirmar senha.
2. Digite o código de ativação enviado para o seu e-mail. Se ele não chegar, toque em Reenviar código.
3. Nas próximas vezes, informe e-mail e senha e toque em Entrar, ou use Continuar com Google.
4. Se esquecer a senha, toque em Esqueci minha senha, informe o código recebido por e-mail e cadastre a nova senha.

**Importante**

- Não existe botão de “entrar como administrador”: o servidor reconhece o papel da conta e abre a área correta.
- A senha do Synple é independente da senha da sua conta Google.

<a id="2-perfil"></a>
## 2. Perfil e preferências

**Quem pode:** Todos. Atualizar dados pessoais, senha e tema.

**Passo a passo**

1. Toque em Perfil na barra de navegação.
2. Em Dados pessoais, altere nome ou telefone e toque em Salvar dados. Confirme com a biometria do celular quando solicitado.
3. Em Trocar senha, informe a senha atual, a nova senha duas vezes e toque em Atualizar senha.
4. Em Tema preferido, escolha Claro ou Escuro. A preferência fica salva na sua conta.

**Importante**

- O e-mail de acesso não pode ser alterado, pois foi verificado no cadastro.

<a id="3-organizacoes"></a>
## 3. Participar de uma organização

**Quem pode:** Usuário. Encontrar uma organização e pedir para entrar, ou responder a um convite.

**Passo a passo**

1. Toque em Organizações e pesquise pelo nome.
2. No cartão da organização, toque em Solicitar entrada e aguarde a aprovação do proprietário.
3. Se você recebeu um convite, ele aparece na mesma tela: toque em Aceitar convite ou Recusar.

**Importante**

- Somente organizações aprovadas pelo administrador do sistema aparecem na pesquisa.

<a id="4-minha-organizacao"></a>
## 4. Cadastrar e administrar a sua organização

**Quem pode:** Proprietário da organização. Cadastrar a organização, aprovar integrantes, enviar convites e transferir a propriedade.

**Passo a passo**

1. Toque em Minha organização e preencha Criar organização com o nome e o CNPJ. A organização fica pendente até o administrador do sistema aprová-la.
2. Depois da aprovação, acompanhe os pedidos de entrada e aprove ou recuse cada integrante.
3. Para trazer alguém, use Convidar participante e toque em Enviar convite.
4. Em Dados da organização, corrija as informações e toque em Salvar organização.
5. Se precisar deixar a organização com outra pessoa, use Transferir cargo de dono no cartão do integrante.

<a id="5-comissoes"></a>
## 5. Comissões e grupos de trabalho

**Quem pode:** Proprietário da organização. Criar comissões, montar a equipe e escolher o coordenador (presidente).

**Passo a passo**

1. Toque em Comissões (ou em Gerenciar comissões e equipe, na tela Minha organização).
2. Em Nova comissão ou grupo de trabalho, informe nome, tipo e descrição e toque em Cadastrar comissão.
3. Abra a equipe da comissão e adicione os integrantes da organização.
4. Defina quem é o Coordenador. Ele passa a presidir as reuniões dessa comissão.

**Importante**

- Um usuário comum não ganha permissões de coordenador escolhendo uma opção na tela: o papel é sempre definido pelo proprietário.

<a id="6-reunioes"></a>
## 6. Agendar e editar reuniões

**Quem pode:** Coordenador da comissão e proprietário da organização. Criar a reunião, convidar os integrantes e ajustar o agendamento.

**Passo a passo**

1. Toque em Reuniões e, se houver mais de uma, escolha a comissão.
2. Toque em Nova reunião. Informe título, pauta, data e hora de início e término (ou marque Dia todo), local e detalhes.
3. Selecione os convidados entre os integrantes da comissão e salve.
4. Enquanto a reunião não começar e ninguém tiver registrado presença, use Editar agendamento para alterar os dados. Os convidados precisam confirmar de novo.

**Importante**

- Não é possível agendar no passado nem responder a convites depois do término.
- Os erros de preenchimento aparecem junto a cada campo.

<a id="7-presenca"></a>
## 7. Responder ao convite e registrar presença

**Quem pode:** Convidados e integrantes da organização. Confirmar participação e registrar entrada, saída e retorno.

**Passo a passo**

1. Em Reuniões, toque em Abrir reunião e escolha a aba Presença.
2. Toque em Aceitar convite (ou Recusar, se não puder participar).
3. Durante o horário da reunião, toque em Entrada com biometria. Ao sair, toque em Saída com biometria; se voltar, use Voltar para a reunião.
4. Sem biometria, peça ao presidente o código de seis dígitos e use Entrada com código ou Saída com código na aba Arquivos.

**Importante**

- O presidente gera o código em Gerar código válido por até 10 minutos e também pode registrar a entrada e a saída de cada convidado que aceitou.
- Os horários e quem fez o registro ficam gravados no servidor. A biometria é apenas uma confirmação no próprio celular.
- Depois que a ata é enviada para aprovação, novas entradas ficam bloqueadas.

<a id="8-arquivos"></a>
## 8. Arquivos e lista de presença

**Quem pode:** Presidente anexa; convidados baixam. Anexar documentos à reunião e obter a lista de presença.

**Passo a passo**

1. Abra a reunião e escolha a aba Arquivos.
2. O presidente toca em Anexar PDF, imagem ou texto (até dez arquivos de até 5 MB cada).
3. Toque no nome de um arquivo para baixá-lo.
4. Toque em Baixar lista de presença em PDF, ou, na aba Presença, em Gerar / compartilhar lista de presença para enviar a lista em texto.

**Importante**

- Os links de download expiram depois de pouco tempo. Se um link deixar de funcionar, toque no botão de novo.

<a id="9-votacoes"></a>
## 9. Votações

**Quem pode:** Presidente abre e encerra; presentes votam. Abrir uma votação aberta ou secreta, votar, encerrar e gerar o relatório de resultados.

**Passo a passo**

1. Abra a reunião e escolha a aba Votações. É preciso que pelo menos um participante já tenha registrado entrada.
2. O presidente escreve a pergunta e as opções (de duas a oito, uma por linha). Em branco e Nulo são incluídos automaticamente.
3. Escolha a identificação dos votos: Aberto (identificado), em que todos veem quem votou em quê, ou Fechado (sigiloso), em que ninguém vê as escolhas individuais.
4. Escolha a exibição dos resultados: Durante a votação ou Somente ao encerrar. No segundo caso, a contagem e as escolhas de outras pessoas ficam ocultas até o encerramento.
5. Toque em Abrir votação. Essas configurações não podem ser alteradas depois.
6. Cada participante com entrada registrada toca em uma opção, em Em branco ou em Nulo. É possível trocar o voto enquanto a votação estiver aberta; vale sempre o último.
7. O presidente toca em Encerrar votação. A partir daí ninguém pode votar ou mudar o voto.
8. Toque em Gerar relatório de resultados para obter a apuração de todas as votações da reunião, com presenças e a ata, e compartilhá-la.

**Importante**

- Brancos e nulos são contados separadamente das opções válidas.
- Resultados de votações em andamento são parciais. O sigilo e a ocultação são aplicados pelo servidor, inclusive no relatório.
- A votação da reunião é diferente da aprovação da ata.

<a id="10-atas"></a>
## 10. Ata: redigir, aprovar e compartilhar

**Quem pode:** Presidente redige; presentes aprovam; todos os convidados podem compartilhar. Do rascunho à ata aprovada e compartilhada.

**Passo a passo**

1. Abra a reunião e escolha a aba Ata.
2. O presidente escreve as discussões e decisões e toca em Salvar rascunho da ata.
3. Com pelo menos um participante presente, o presidente toca em Enviar ata para aprovação.
4. Cada pessoa que registrou entrada lê a versão, escreve um comentário se quiser e toca em Aprovar ata ou Rejeitar ata.
5. Se alguém rejeitar, o presidente corrige o texto, toca em Salvar correção da ata e envia de novo. Cada correção gera uma nova versão.
6. Para compartilhar, toque em Compartilhar ata: o menu do celular abre (WhatsApp, e-mail etc.) com o texto, a situação, os presentes e as aprovações.
7. Para a versão formal, toque em Baixar ata em PDF.

**Importante**

- A ata só é aprovada quando todos os presentes registrados no envio aprovam a mesma versão.
- Salve as alterações antes de compartilhar ou baixar o PDF: os dois usam sempre a versão salva.
- Uma ata aprovada não pode mais ser alterada.

<a id="11-relatorio"></a>
## 11. Relatório individual

**Quem pode:** Todos os usuários. Consultar e compartilhar as suas organizações, comissões e participações.

**Passo a passo**

1. Toque em Meu relatório.
2. Confira as suas organizações (com o seu papel em cada uma), as comissões de que participa (integrante ou coordenador) e as reuniões em que sua entrada foi registrada, com entrada, saída e situação da ata.
3. Toque em Atualizar relatório para buscar os dados mais recentes.
4. Toque em Compartilhar relatório para enviar o relatório em texto.

**Importante**

- O relatório mostra somente os seus dados; não é possível consultar o relatório de outra pessoa.

<a id="12-administracao"></a>
## 12. Administração do sistema

**Quem pode:** Administrador do sistema. Aprovar organizações e acompanhar a plataforma.

**Passo a passo**

1. Entre com a conta administrativa. As áreas Gestão e Sistema aparecem automaticamente.
2. Em Gestão, aprove ou recuse as organizações pendentes e acompanhe os usuários.
3. Em Sistema, confira o estado da API e do banco de dados.

**Importante**

- Um usuário com votos registrados não pode ser excluído, para preservar os resultados.

## Perguntas frequentes

**O botão de entrada está desativado. Por quê?**

A presença só pode ser registrada durante o horário da reunião e depois de aceitar o convite. Toque em Atualizar reuniões e aprovações quando a reunião começar.

**Não consigo votar.**

Somente quem registrou entrada na reunião pode votar, e apenas enquanto a votação estiver aberta.

**Por que não vejo os resultados da votação?**

O presidente escolheu exibir os resultados somente ao encerrar. Eles aparecem assim que a votação for encerrada.

**Não recebi o código por e-mail.**

Confira a caixa de spam e toque em Reenviar código. O envio depende da configuração de e-mail do servidor.

**Apareceu uma mensagem de erro ao salvar.**

A alteração não foi gravada. Confira a conexão, toque em atualizar e tente de novo. Só considere a alteração feita quando o app confirmar.

## Glossário

- **Ata:** Registro escrito do que foi discutido e decidido na reunião.
- **Comissão:** Grupo de trabalho dentro de uma organização, com integrantes e um coordenador.
- **Coordenador (presidente):** Integrante que conduz as reuniões da comissão.
- **Voto aberto:** Votação em que a escolha de cada participante é identificada.
- **Voto fechado (secreto):** Votação em que só a contagem é divulgada, nunca a escolha de cada pessoa.
- **Voto em branco:** O participante decide não escolher nenhuma opção.
- **Voto nulo:** O participante anula o próprio voto. É contado separadamente do branco.
