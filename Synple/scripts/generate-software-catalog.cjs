// Gera docs/SOFTWARES_E_LICENCAS.md: catálogo de todo software usado pelo Synple e suas licenças.
// Dependências npm são lidas dos package.json/package-lock.json versionados (diretas e transitivas);
// quando o lockfile não declara a licença, usa o package.json instalado em node_modules.
// Ferramentas e infraestrutura fora do npm estão na tabela FERRAMENTAS (conferir ao mudar a stack).
// Uso (na raiz do repositório): node Synple/scripts/generate-software-catalog.cjs
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');

const USO = {
  '@react-native-async-storage/async-storage': 'Cache local sanitizado dos dados sincronizados',
  '@react-native-community/datetimepicker': 'Seleção de data e hora das reuniões',
  '@react-native-google-signin/google-signin': 'Login com Google no Android e iOS',
  expo: 'Plataforma e SDK do aplicativo (SDK 58)',
  'expo-auth-session': 'Login com Google na versão web',
  'expo-build-properties': 'Versões mínimas de Android/iOS no build',
  'expo-dev-client': 'Build de desenvolvimento com módulos nativos',
  'expo-document-picker': 'Seleção de anexos da reunião',
  'expo-file-system': 'Leitura dos anexos em base64',
  'expo-local-authentication': 'Confirmação biométrica (perfil e presença)',
  'expo-secure-store': 'Guarda protegida do token de sessão',
  'expo-splash-screen': 'Tela de abertura',
  'expo-status-bar': 'Barra de status',
  'expo-system-ui': 'Cor de fundo do sistema conforme o tema',
  'expo-web-browser': 'Abertura de PDFs e anexos e retorno do login web',
  react: 'Biblioteca de interface',
  'react-dom': 'Interface na versão web',
  'react-native': 'Framework do aplicativo móvel',
  'react-native-safe-area-context': 'Áreas seguras da tela',
  'react-native-web': 'Execução do aplicativo no navegador',
  '@expo/ngrok': 'Túnel do Metro em desenvolvimento (expo start --tunnel)',
  bcryptjs: 'Hash das senhas',
  cors: 'Cabeçalhos CORS da API',
  dotenv: 'Leitura do arquivo .env',
  express: 'Servidor HTTP da API',
  'google-auth-library': 'Validação do ID token do Google',
  nodemailer: 'Envio dos códigos por e-mail (SMTP)',
  pdfkit: 'Geração dos PDFs da ata e da lista de presença',
  pg: 'Cliente PostgreSQL (SQL parametrizado)',
  ci: 'Dependência declarada no package.json da raiz; não é usada pelo aplicativo nem pela API',
};

// Software fora do npm. Versão conforme configuração do repositório.
const FERRAMENTAS = [
  ['Node.js', '22.13 ou superior (imagem node:22-alpine)', 'MIT (e licenças de componentes incluídos)', 'Execução da API e das ferramentas', 'https://github.com/nodejs/node/blob/main/LICENSE'],
  ['npm', 'incluído no Node.js', 'Artistic-2.0', 'Instalação de dependências e scripts', 'https://github.com/npm/cli/blob/latest/LICENSE'],
  ['PostgreSQL', '16 (imagem postgres:16-alpine)', 'PostgreSQL License (permissiva, semelhante a MIT/BSD)', 'Banco de dados', 'https://www.postgresql.org/about/licence/'],
  ['Alpine Linux (imagens base)', 'tag flutuante das imagens node:22-alpine e postgres:16-alpine', 'Pacotes com licenças próprias (MIT, GPL-2.0 e outras)', 'Sistema operacional dos containers', 'https://alpinelinux.org/'],
  ['Docker Engine / Docker Compose', '2.24 ou superior', 'Apache-2.0', 'Execução dos containers da API e do banco', 'https://github.com/docker/compose/blob/main/LICENSE'],
  ['Docker Desktop (Windows/macOS)', 'versão instalada pela equipe', 'Proprietária (Docker Subscription Service Agreement; gratuita para uso pessoal, educacional e pequenas empresas)', 'Ambiente Docker no computador de desenvolvimento', 'https://www.docker.com/legal/docker-subscription-service-agreement/'],
  ['Cloudflare Tunnel (cloudflared)', 'última versão baixada pelo iniciar.ps1', 'Apache-2.0', 'Túnel público temporário da API em desenvolvimento', 'https://github.com/cloudflare/cloudflared/blob/master/LICENSE'],
  ['Expo CLI', 'incluída no pacote expo', 'MIT', 'Metro, execução e túnel do app', 'https://github.com/expo/expo/blob/main/LICENSE'],
  ['EAS CLI', 'latest (executada via npx)', 'MIT', 'Builds Android/iOS', 'https://github.com/expo/eas-cli/blob/main/LICENSE'],
  ['ngrok (binário, via @expo/ngrok)', '2.3.41/2.3.42', 'Proprietária (termos de serviço do ngrok)', 'Túnel do Metro em desenvolvimento (expo start --tunnel)', 'https://ngrok.com/tos'],
  ['Expo Go / EAS Build (serviço)', 'serviço Expo', 'Termos de serviço da Expo (gratuito com limites)', 'Teste no aparelho e build na nuvem', 'https://expo.dev/terms'],
  ['Google Sign-In / Google Identity (serviço)', 'OAuth 2.0 / OpenID Connect', 'Termos de serviço das APIs Google', 'Login com Google', 'https://developers.google.com/terms'],
  ['Servidor SMTP (ex.: Gmail)', 'configurado no .env', 'Termos do provedor escolhido', 'Entrega dos códigos de ativação e recuperação', ''],
  ['Fonte Noto Sans', 'arquivos em Synple/backend/src/assets/fonts', 'SIL Open Font License 1.1 (texto em OFL.txt)', 'Fonte dos PDFs gerados', 'https://openfontlicense.org/'],
  ['Python 3', '3.10 ou superior', 'PSF License (Python-2.0)', 'Renderização local dos diagramas (scripts/diagramas-locais)', 'https://docs.python.org/3/license.html'],
  ['PlantUML (opcional)', 'qualquer versão recente', 'GPL-3.0 (há variantes MIT/Apache/LGPL/EPL)', 'Leitura alternativa das fontes .puml', 'https://plantuml.com/download'],
  ['Git', 'versão instalada', 'GPL-2.0', 'Controle de versão', 'https://git-scm.com/about/free-and-open-source'],
  ['GitHub (serviço)', 'repositório e wiki', 'Termos de serviço do GitHub', 'Hospedagem do código e da wiki', 'https://docs.github.com/site-policy/github-terms/github-terms-of-service'],
  ['Android (API 24+) e iOS (16.4+)', 'sistemas dos aparelhos', 'Android: Apache-2.0 (AOSP) e componentes Google proprietários; iOS: proprietária (Apple)', 'Plataformas de execução do app', ''],
];

function readJson(file) { return JSON.parse(fs.readFileSync(path.join(root, file), 'utf8')); }
function licenseOf(component, name, entry) {
  let lic = entry?.license;
  if (!lic) {
    try { const pkg = readJson(path.join(component, 'node_modules', name, 'package.json')); lic = pkg.license || pkg.licenses?.map?.(l => l.type || l).join(' OR '); } catch { /* não instalado */ }
  }
  if (lic && typeof lic === 'object') lic = lic.type;
  if (!lic && /^@expo\/ngrok-bin/.test(name.split('/node_modules/').pop())) lic = 'Proprietária (binário do ngrok; termos de serviço ngrok)';
  if (!lic) {
    // Sem campo license: identifica pelo arquivo LICENSE distribuído no pacote.
    const pasta = path.join(root, component, 'node_modules', name);
    const arquivo = fs.existsSync(pasta) && fs.readdirSync(pasta).find(f => /^licen[cs]e/i.test(f));
    const texto = arquivo ? fs.readFileSync(path.join(pasta, arquivo), 'utf8').slice(0, 300) : '';
    if (/MIT License|Permission is hereby granted, free of charge/i.test(texto)) lic = 'MIT (arquivo LICENSE)';
  }
  return lic || 'Não declarada';
}

const componentes = [['Aplicativo móvel', 'Synple/mobile'], ['API', 'Synple/backend'], ['Raiz do repositório', '.']];
const diretas = [];
const transitivas = new Map(); // "nome@versão" -> {licenca, componentes:Set}
for (const [rotulo, dir] of componentes) {
  const pkg = readJson(path.join(dir, 'package.json'));
  const lockFile = path.join(root, dir, 'package-lock.json');
  const lock = fs.existsSync(lockFile) ? JSON.parse(fs.readFileSync(lockFile, 'utf8')) : { packages: {} };
  for (const [nome, faixa] of Object.entries({ ...pkg.dependencies, ...pkg.devDependencies })) {
    const entry = lock.packages['node_modules/' + nome];
    let versao = entry?.version;
    if (!versao) { try { versao = readJson(path.join(dir, 'node_modules', nome, 'package.json')).version; } catch { versao = '—'; } }
    diretas.push({ rotulo, nome, faixa, versao, licenca: licenseOf(dir, nome, entry), tipo: pkg.devDependencies?.[nome] ? 'Desenvolvimento' : 'Execução', uso: USO[nome] || '—' });
  }
  for (const [chave, entry] of Object.entries(lock.packages)) {
    if (!chave) continue;
    const nome = chave.slice(chave.lastIndexOf('node_modules/') + 13);
    const id = `${nome}@${entry.version}`;
    if (!transitivas.has(id)) transitivas.set(id, { nome, versao: entry.version, licenca: licenseOf(dir, chave.replace(/^node_modules\//, '').replaceAll('/node_modules/', '/node_modules/'), entry), componentes: new Set() });
    transitivas.get(id).componentes.add(rotulo);
  }
}

const porLicenca = new Map();
for (const t of transitivas.values()) {
  if (!porLicenca.has(t.licenca)) porLicenca.set(t.licenca, []);
  porLicenca.get(t.licenca).push(t);
}
const ordenadas = [...porLicenca.entries()].sort((a, b) => b[1].length - a[1].length);
const copyleft = ordenadas.filter(([l]) => /GPL|MPL|CC-BY|EPL|CDDL/i.test(l));
const semLicenca = porLicenca.get('Não declarada') || [];

let md = `# Softwares utilizados e licenças — Synple

Revisão: 26/11/2026. Catálogo de todo software usado para desenvolver, executar e documentar o Synple. As dependências npm (diretas e transitivas) foram extraídas dos \`package.json\` e \`package-lock.json\` versionados; quando o lockfile não registra a licença, foi lida do pacote instalado. Regenerar: \`node Synple/scripts/generate-software-catalog.cjs\`.

O código do próprio Synple não declara licença no repositório (os \`package.json\` são \`private\`). Para distribuição pública é preciso escolher uma licença e incluir um arquivo LICENSE.

## 1. Resumo

- **${diretas.length} dependências diretas** (aplicativo, API e raiz) e **${transitivas.size} pacotes npm** no total, incluindo transitivos.
- Todas as dependências diretas usam licenças permissivas (MIT, MIT-0, ISC, BSD ou Apache-2.0), que permitem uso, modificação e distribuição, inclusive comercial, mantendo os avisos de copyright e de licença.
- Licenças com obrigações adicionais entre os transitivos: ${copyleft.map(([l, v]) => `${l} (${v.length})`).join(', ') || 'nenhuma'}. Todas vêm das ferramentas de build e desenvolvimento do Expo (\`lightningcss\`, \`caniuse-lite\`, \`node-forge\`) e são usadas sem alteração: MPL-2.0 exige publicar alterações feitas nos próprios arquivos MPL, CC-BY-4.0 exige atribuição e \`node-forge\` é dupla licença, usada sob a opção BSD-3-Clause.
- O pacote de desenvolvimento \`@expo/ngrok\` (BSD-2-Clause) baixa o binário do ngrok (\`@expo/ngrok-bin*\`), que é software proprietário regido pelos termos do ngrok e usado só para o túnel do Metro em desenvolvimento; não faz parte do app distribuído.
- Pacotes sem licença identificada: ${semLicenca.map(t => `\`${t.nome}@${t.versao}\``).join(', ') || 'nenhum'}.
- Serviços externos (Expo, Google, GitHub, SMTP) e o Docker Desktop são regidos por termos de uso, não por licença de código aberto.

| Licença | Pacotes npm |
| --- | --- |
${ordenadas.map(([l, v]) => `| ${l} | ${v.length} |`).join('\n')}

## 2. Dependências diretas

| Componente | Pacote | Faixa declarada | Versão resolvida | Licença | Tipo | Uso no Synple |
| --- | --- | --- | --- | --- | --- | --- |
${diretas.map(d => `| ${d.rotulo} | \`${d.nome}\` | \`${d.faixa}\` | ${d.versao} | ${d.licenca} | ${d.tipo} | ${d.uso} |`).join('\n')}

## 3. Ferramentas, infraestrutura e serviços

| Software | Versão / configuração | Licença ou termos | Uso no Synple | Referência |
| --- | --- | --- | --- | --- |
${FERRAMENTAS.map(([n, v, l, u, r]) => `| ${n} | ${v} | ${l} | ${u} | ${r ? `[link](${r})` : '—'} |`).join('\n')}

## 4. Todos os pacotes npm por licença

Lista completa (nome@versão) para auditoria. "Componente" indica em qual lockfile o pacote aparece.

`;
for (const [licenca, lista] of ordenadas) {
  md += `### ${licenca} (${lista.length})\n\n`;
  md += lista.sort((a, b) => a.nome.localeCompare(b.nome)).map(t => `\`${t.nome}@${t.versao}\` (${[...t.componentes].join(', ')})`).join(' · ') + '\n\n';
}
md += `## 5. Obrigações práticas

1. Ao distribuir o APK, o IPA ou a imagem Docker, manter os avisos de licença dos pacotes (o build do Expo e o \`node_modules\` da imagem já incluem os arquivos LICENSE dos pacotes).
2. Manter \`OFL.txt\` junto com as fontes Noto Sans e não vender as fontes isoladamente.
3. Não alterar arquivos de pacotes MPL-2.0; se forem alterados, publicar as alterações desses arquivos.
4. Docker Desktop: conferir se o uso da organização se enquadra na faixa gratuita da assinatura Docker.
5. Revisar este catálogo sempre que uma dependência for incluída ou atualizada.
`;
fs.writeFileSync(path.join(root, 'docs/SOFTWARES_E_LICENCAS.md'), md);
console.log(`${diretas.length} diretas; ${transitivas.size} pacotes npm; ${ordenadas.length} licenças; ${FERRAMENTAS.length} ferramentas/serviços.`);
