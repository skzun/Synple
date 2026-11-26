# Documentação técnica — Synple

Revisão: 26/11/2026. Os requisitos estão na [especificação](ESPECIFICACAO.md); esta página resume a arquitetura e os contratos técnicos.

## Estrutura implementada

- mobile: Expo SDK 58.1 / React Native 0.88, JavaScript, componentes próprios, API cliente, cache sanitizado e sessão protegida quando disponível.
- backend: Express4/Node22, pg/SQL parametrizado, bcryptjs, Google OAuth, SMTP e PDFKit.
- PostgreSQL16: esquema/migrações idempotentes e volume Docker persistente.
- scripts: detecção de IP, inicialização e dois túneis de desenvolvimento.

Android7/API24+ e iOS16.4+. [Todas as versões declaradas/resolvidas](tecnologias-versoes.md). Não há Sequelize, JWT de sessão ou autenticação por senha no AsyncStorage.

## Contratos atuais

Todas as rotas privadas exigem sessão; a identidade vem do token. Snapshot é filtrado por sessão/vínculo/histórico. Cadastro local exige código de ativação por e-mail; Google exige e-mail verificado. Recuperação usa código de seis dígitos, hash e expiração, não link simulado. Senha nova exige oito caracteres no aplicativo e no servidor.

Tema é funcionalidade do perfil: users.theme=LIGHT/DARK, confirmado pela API e refletido no cache JSON da chave @synple:incremento-1. SecureStore usa synple.session.v1 para token protegido. Nenhum desses mecanismos é garantia universal de funcionamento offline; reabertura precisa validar a sessão online.

Biometria confirma a liberação local da sessão e o formulário de perfil; não é prova biométrica validada pelo backend. E-mail de acesso é somente leitura nesse formulário. Sem biometria disponível, a edição pelo fluxo atual não avança.

Sistema mostra marco persistido da instalação, início do processo, uptime e consulta real ao banco. Não reinicia processos nem restaura backup. Limpar cache e sair preserva o PostgreSQL. A tabela system_subsystems é legado, não monitor de disponibilidade.

Reuniões/atas usam transações, presença do servidor, conjunto fixado de aprovadores e voto por versão. PDF usa HEAD autenticado e ticket curto ligado à sessão/rota; não tem assinatura digital nem altera a ata. Fluxos em [seq-ata](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-ata.svg) e [seq-pdf](Diagramas/ENTREGA_DEFINITIVA/renderizados/seq-pdf.svg).

Votações independentes da ata permitem ao presidente da comissão abrir e encerrar perguntas de escolha única, com voto aberto ou fechado, resultados visíveis ou ocultos até o encerramento e as escolhas Em branco e Nulo incluídas automaticamente; participantes com entrada registrada votam enquanto a votação estiver aberta. O relatório de resultados da reunião reúne presença, ata e apuração. O relatório individual lista organizações, comissões e reuniões com presença da sessão autenticada. O manual de utilização está no aplicativo e é exportado para [guias/MANUAL_DO_USUARIO.md](guias/MANUAL_DO_USUARIO.md).

## Guias e evidências

- [Como iniciar e preparar outro computador](../README.md), [Docker](guias/COMO_RODAR_DOCKER.md), [tutorial do app](guias/GUIA_USO_E_INICIALIZACAO.md).
- [Google](guias/LOGIN_COM_GOOGLE.md), [SMTP/recuperação](guias/EMAIL_RECOVERY_SETUP.md).
- [Dicionário físico completo](dicionario-banco-dados.md), [classes/operações](dicionario-classes.md), [diagramas](Diagramas/README.md).
- Verificações anteriores: [histórico](historico/README.md).

O boot normal aplica migrações e preserva senhas, sem seed automático. Novos módulos de biometria/SecureStore exigem novo development build; alterações só de PDF não devem ser confundidas com essa atualização. Túnel temporário não é hospedagem estável. Os limites de autorização, validação, cascatas e retenção estão na seção 10 da [especificação](ESPECIFICACAO.md#10-limitações-conhecidas), sem prometer proteções não implementadas.
