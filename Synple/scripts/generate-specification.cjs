// Gera a especificação de requisitos (docs/ESPECIFICACAO.md), o snapshot dos requisitos
// e as fontes PlantUML dos diagramas de casos de uso a partir de uma fonte única:
// scripts/especificacao/atores.cjs e scripts/especificacao/requisitos.cjs.
// Uso (na raiz do repositório): node Synple/scripts/generate-specification.cjs
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const docs = path.join(root, 'docs');
const fontes = path.join(docs, 'Diagramas/ENTREGA_DEFINITIVA/fontes');
const ATORES = require('./especificacao/atores.cjs');
const REQUISITOS = require('./especificacao/requisitos.cjs');

const GRUPOS = {
  contas: { arquivo: 'uc-contas', titulo: 'Contas, acesso e perfil' },
  organizacoes: { arquivo: 'uc-organizacoes', titulo: 'Organizações, membros e comissões' },
  reunioes: { arquivo: 'uc-reunioes', titulo: 'Reuniões, convites, presença e arquivos' },
  atas: { arquivo: 'uc-atas-votacoes', titulo: 'Atas, votações e resultados' },
  consultas: { arquivo: 'uc-consultas', titulo: 'Consultas, sincronização e operação' },
};

// ---------------------------------------------------------------- validação da fonte
const porNome = new Map(ATORES.map(a => [a.nome, a]));
const porId = new Map(ATORES.map(a => [a.id, a]));
const ids = new Set();
for (const r of REQUISITOS) {
  if (ids.has(r.id)) throw new Error('RF duplicado: ' + r.id);
  ids.add(r.id);
  for (const campo of ['nome', 'declarativo', 'gatilho', 'pre', 'pos', 'api', 'seq', 'grupo']) if (!r[campo]) throw new Error(`${r.id}: campo ${campo} vazio`);
  if (!r.fluxo?.length || !r.alternativas?.length) throw new Error(r.id + ': fluxo/alternativas vazios');
  if (!GRUPOS[r.grupo]) throw new Error(r.id + ': grupo desconhecido ' + r.grupo);
  for (const nome of r.atores) if (!porNome.has(nome)) throw new Error(`${r.id}: ator "${nome}" não está em atores.cjs`);
  if (porNome.get(r.atores[0]).tipo !== 'humano') throw new Error(r.id + ': ator principal deve ser humano');
  if (!/^O sistema deve /.test(r.declarativo)) throw new Error(r.id + ': requisito declarativo deve começar por "O sistema deve"');
}

// ---------------------------------------------------------------- casos de uso
const estilo = `!pragma layout smetana
skinparam backgroundColor white
skinparam shadowing false
skinparam defaultFontName SansSerif
skinparam defaultFontSize 13
skinparam ArrowColor #334155
skinparam packageStyle rectangle
skinparam roundcorner 5
skinparam dpi 130
skinparam usecase {
  BackgroundColor #F8FAFC
  BorderColor #334155
}
skinparam actor {
  BorderColor #334155
  BackgroundColor #FFFFFF
}
`;
const alias = nome => 'a_' + porNome.get(nome).id;
const uc = id => 'uc_' + id.replace('.', '_');
const gerados = [];
for (const [grupo, { arquivo, titulo }] of Object.entries(GRUPOS)) {
  const reqs = REQUISITOS.filter(r => r.grupo === grupo);
  const usados = [...new Set(reqs.flatMap(r => r.atores))];
  const humanos = usados.filter(n => porNome.get(n).tipo === 'humano');
  const sistemas = usados.filter(n => porNome.get(n).tipo === 'sistema');
  let puml = `@startuml\n${estilo}left to right direction\ntitle Casos de uso — ${titulo}\n`;
  for (const n of humanos) puml += `actor "${n}" as ${alias(n)}\n`;
  for (const n of sistemas) puml += `actor "${n}" as ${alias(n)} <<sistema>>\n`;
  for (const n of humanos) {
    const pai = porNome.get(n).pai && porId.get(porNome.get(n).pai).nome;
    if (pai && humanos.includes(pai)) puml += `${alias(pai)} <|-- ${alias(n)}\n`;
  }
  puml += 'rectangle "Synple" {\n';
  for (const r of reqs) puml += `  usecase "${r.id}\\n${r.nome}" as ${uc(r.id)}\n`;
  puml += '}\n';
  for (const r of reqs) {
    const [principal, ...secundarios] = r.atores;
    puml += `${alias(principal)} -- ${uc(r.id)}\n`;
    for (const s of secundarios) puml += porNome.get(s).tipo === 'sistema' ? `${uc(r.id)} -- ${alias(s)}\n` : `${alias(s)} -- ${uc(r.id)}\n`;
  }
  puml += '@enduml\n';
  fs.writeFileSync(path.join(fontes, arquivo + '.puml'), puml);
  gerados.push(arquivo);
}

// ---------------------------------------------------------------- especificação
const esc = s => String(s).replaceAll('|', '\\|');
const ancora = id => id.toLowerCase().replaceAll('.', '');
const img = nome => `Diagramas/ENTREGA_DEFINITIVA/renderizados/${nome}.svg`;
const fonte = nome => `Diagramas/ENTREGA_DEFINITIVA/fontes/${nome}.puml`;
const SEQUENCIAS = [...new Set(REQUISITOS.map(r => r.seq))];

let md = `# Especificação de requisitos — Synple

**Revisão:** 26/11/2026. **Base:** código deste repositório (aplicativo Expo em \`Synple/mobile\`, API Express em \`Synple/backend\`, DDL em \`Synple/backend/src/db/schema.sql\`). Este é o documento principal de requisitos: substitui a especificação do incremento 1 e os documentos de requisitos dos incrementos 2 e 3, preservados em [histórico](historico/README.md).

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
- **Contratos.** Todas as rotas têm o prefixo \`/api\`. Exceto \`/health\` e as rotas públicas de \`/auth\` (login, cadastro, Google, recuperação, ativação e reenvio), toda requisição passa por \`security.authenticate\` → \`security.bindActor\` → \`authorization.authorize\` antes da rota ([diagrama](${img('seq-requisicao-protegida')})).
- **Fonte.** Este documento, o [snapshot dos requisitos](requisitos.snapshot.json) e os diagramas de casos de uso são gerados por \`node Synple/scripts/generate-specification.cjs\` a partir de \`Synple/scripts/especificacao/\`. Edite a fonte, não o arquivo gerado.

## 2. Atores

| Ator | Tipo | Especializa | Definição |
| --- | --- | --- | --- |
`;
for (const a of ATORES) md += `| ${a.nome} | ${a.tipo === 'humano' ? 'Pessoa' : 'Sistema externo'} | ${a.pai ? porId.get(a.pai).nome : '—'} | ${esc(a.definicao)} |\n`;
md += `
A especialização segue a UML: o ator filho pode executar todos os casos de uso do pai. Exemplo: o Aprovador da ata é um Participante da reunião, que por sua vez é um Convidado da reunião. "Presidente da comissão" é o nome usado no aplicativo para o coordenador da comissão ou o proprietário da organização quando gerenciam a reunião.

## 3. Diagramas de casos de uso

Cada requisito funcional aparece em exatamente um diagrama, com o mesmo identificador e nome usados nas fichas. As linhas são associações entre o ator e o caso de uso de que participa; atores à esquerda iniciam o caso de uso e sistemas externos (estereótipo «sistema») são acionados por ele. Triângulo vazio indica especialização de ator.

`;
for (const [grupo, { arquivo, titulo }] of Object.entries(GRUPOS)) {
  const reqs = REQUISITOS.filter(r => r.grupo === grupo);
  md += `### 3.${Object.keys(GRUPOS).indexOf(grupo) + 1}. ${titulo}\n\n![${titulo}](${img(arquivo)})\n\nCasos de uso: ${reqs.map(r => `[${r.id}](#${ancora(r.id)})`).join(', ')}. [Fonte PlantUML](${fonte(arquivo)}).\n\n`;
}
md += `## 4. Requisitos funcionais

| ID | Nome | Ator principal | Requisito |
| --- | --- | --- | --- |
`;
for (const r of REQUISITOS) md += `| [${r.id}](#${ancora(r.id)}) | ${esc(r.nome)} | ${r.atores[0]} | ${esc(r.declarativo)} |\n`;
md += '\n## 5. Fichas dos casos de uso\n\nO critério de aceite de cada ficha é: com as pré-condições satisfeitas, o fluxo principal produz os dados indicados em "Dados gravados"; cada alternativa produz a resposta indicada, sem gravação parcial.\n';
for (const r of REQUISITOS) {
  const [principal, ...secundarios] = r.atores;
  md += `\n<a id="${ancora(r.id)}"></a>\n\n### ${r.id} — ${r.nome}\n\n${r.declarativo}\n\n| Campo | Especificação |\n| --- | --- |\n`;
  md += `| Ator principal | ${principal} |\n| Atores secundários | ${secundarios.join(', ') || '—'} |\n| Tela e gatilho | ${esc(r.gatilho)} |\n| Pré-condições | ${esc(r.pre)} |\n| Contrato HTTP | ${esc(r.api)} |\n| Dados gravados | ${esc(r.pos)} |\n| Diagrama de sequência | [${r.seq}](${img(r.seq)}) |\n\n**Fluxo principal**\n\n`;
  r.fluxo.forEach((p, i) => { md += `${i + 1}. ${p}\n`; });
  md += '\n**Alternativas e exceções**\n\n' + r.alternativas.map(a => `- ${a}`).join('\n') + '\n';
}
md += `
## 6. Requisitos não funcionais

| ID | Atributo | Critério verificável | Como verificar / evidência |
| --- | --- | --- | --- |
| RNF01 | Autenticação | Recurso privado sem token válido responde 401 e não grava nada; o token é aleatório (32 bytes), o banco guarda apenas o SHA-256 e a sessão vale 7 dias | security.test.js |
| RNF02 | Autorização | A identidade vem da sessão: \`bindActor\` sobrescreve userId/actorId/createdBy enviados pelo cliente; usuário não altera outra conta nem acessa /system sem SYSTEM_ADMIN | security.test.js |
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
| RNF14 | Manutenção | Requisitos, diagramas de casos de uso e snapshot são gerados de uma fonte única e validados por \`validate-documentation.cjs\` | Script de validação |

## 7. Diagramas de sequência

Convenção: cada participante é um arquivo real do código (tela, \`App.js\`, \`services/api.js\`, middleware, rota ou serviço do backend) e cada mensagem é uma função, rota HTTP ou comando SQL existente nesse arquivo. Retornos tracejados mostram a resposta HTTP ou o valor devolvido.

| Diagrama | Requisitos | Imagem | Fonte |
| --- | --- | --- | --- |
| seq-requisicao-protegida | Todas as rotas privadas | [SVG](${img('seq-requisicao-protegida')}) | [PlantUML](${fonte('seq-requisicao-protegida')}) |
`;
for (const s of SEQUENCIAS) md += `| ${s} | ${REQUISITOS.filter(r => r.seq === s).map(r => `[${r.id}](#${ancora(r.id)})`).join(', ')} | [SVG](${img(s)}) | [PlantUML](${fonte(s)}) |\n`;
md += `
Todas as imagens, com as demais categorias de diagramas, estão no [catálogo de diagramas](Diagramas/README.md).

## 8. Modelos de classes e relacional

- Diagramas de classes: [cadastro](${img('classes-cadastro')}), [reuniões](${img('classes-reunioes')}), [incremento 3](${img('classes-incremento-3')}) e [módulos e serviços](${img('classes-servicos')}). Descrição de cada classe, atributo e operação: [dicionário de classes](dicionario-classes.md).
- Modelo relacional: [cadastro](${img('relacional-cadastro')}), [reuniões](${img('relacional-reunioes')}), [incremento 3](${img('relacional-incremento-3')}) e [segurança](${img('relacional-seguranca')}). Todas as tabelas, colunas, restrições e índices extraídos do DDL atual: [dicionário de dados](dicionario-banco-dados.md).

## 9. Matriz de rastreabilidade

| RF | Ator principal | Caso de uso (diagrama) | Contrato HTTP | Sequência |
| --- | --- | --- | --- | --- |
`;
for (const r of REQUISITOS) md += `| [${r.id}](#${ancora(r.id)}) | ${r.atores[0]} | ${GRUPOS[r.grupo].arquivo} | ${esc(r.api)} | [${r.seq}](${img(r.seq)}) |\n`;
md += `
Testes automatizados: \`Synple/backend/test\` (security, meetings, voting, migrate, backend, demo-seed, meetingMinutesPdf) e \`Synple/mobile/test\` (validation, cacheSafety, session, meetings, meetingResults, meetingMinutesPdf, participationReport, userManual). Execute \`npm test\` em \`Synple/\` com o PostgreSQL do Docker ativo.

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
`;
fs.writeFileSync(path.join(docs, 'ESPECIFICACAO.md'), md);
fs.writeFileSync(path.join(docs, 'requisitos.snapshot.json'), JSON.stringify(REQUISITOS.map(r => ({
  id: r.id, name: r.nome, actor: r.atores[0], actors: r.atores, useCaseDiagram: GRUPOS[r.grupo].arquivo,
  requirement: r.declarativo, trigger: r.gatilho, pre: r.pre, steps: r.fluxo, exceptions: r.alternativas,
  data: r.pos, api: r.api, sequence: r.seq,
})), null, 2) + '\n');
console.log(`${REQUISITOS.length} requisitos; ${ATORES.length} atores; ${gerados.length} diagramas de casos de uso; ${SEQUENCIAS.length} sequências referenciadas.`);
