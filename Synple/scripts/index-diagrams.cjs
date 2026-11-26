// Gera o catálogo dos diagramas (docs/Diagramas/README.md), o índice do pacote vigente
// (ENTREGA_DEFINITIVA/README.md), o manifesto de integridade e o índice das versões anteriores.
// Uso (na raiz do repositório): node Synple/scripts/index-diagrams.cjs
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '../..');
const base = path.join(root, 'docs/Diagramas');
const delivery = path.join(base, 'ENTREGA_DEFINITIVA');
const previous = path.join(base, 'VERSOES_ANTERIORES');
const requisitos = require('./especificacao/requisitos.cjs');
const names = fs.readdirSync(path.join(delivery, 'fontes')).filter(n => n.endsWith('.puml')).sort();
const titleOf = name => (fs.readFileSync(path.join(delivery, 'fontes', name), 'utf8').match(/^title (.+)$/m) || [])[1] || name;
const rfsOf = stem => {
  const ids = requisitos.filter(r => r.seq === stem || ('uc-' + { contas: 'contas', organizacoes: 'organizacoes', reunioes: 'reunioes', atas: 'atas-votacoes', consultas: 'consultas' }[r.grupo]) === stem).map(r => r.id);
  return ids.length ? ids.join(', ') : '—';
};
const categories = [
  ['Casos de uso', n => n.startsWith('uc-'), 'Gerados por `generate-specification.cjs` a partir da fonte única de atores e requisitos; renderizados com `diagramas-locais/ucsvg.py`.'],
  ['Sequência', n => n.startsWith('seq-'), 'Participantes são arquivos reais do código e mensagens são funções, rotas HTTP ou SQL existentes. Fontes mantidas à mão; renderizadas com `diagramas-locais/seqsvg.py`.'],
  ['Classes e módulos', n => n.startsWith('classes-'), 'Descrição completa no [dicionário de classes](../dicionario-classes.md).'],
  ['Modelo relacional', n => n.startsWith('relacional-'), 'Descrição completa no [dicionário de dados](../dicionario-banco-dados.md).'],
  ['Implantação', n => n === 'implantacao.puml', ''],
];
const manifest = [];
for (const name of names) for (const [folder, file] of [['fontes', name], ['renderizados', name.replace('.puml', '.svg')]]) {
  const full = path.join(delivery, folder, file);
  if (!fs.existsSync(full)) throw new Error('Par fonte/imagem incompleto: ' + folder + '/' + file);
  manifest.push({ file: folder + '/' + file, sha256: crypto.createHash('sha256').update(fs.readFileSync(full)).digest('hex') });
}
const hoje = '2026-11-26';
let catalogo = `# Diagramas do Synple

Revisão de 26/11/2026: **${names.length} diagramas** vigentes. Fontes editáveis em \`ENTREGA_DEFINITIVA/fontes\` (PlantUML) e imagens em \`ENTREGA_DEFINITIVA/renderizados\` (SVG). Os requisitos de cada diagrama estão na [especificação](../ESPECIFICACAO.md). Versões substituídas: [versões anteriores](VERSOES_ANTERIORES/README.md).

`;
let pacote = `# Diagramas vigentes — pacote para entrega

Revisão de 26/11/2026: **${names.length} diagramas**, cada um com fonte PlantUML e imagem SVG. O [catálogo](../README.md) mostra as imagens; o [manifesto](manifesto.json) registra o SHA-256 de cada arquivo.

`;
for (const [titulo, filtro, nota] of categories) {
  const grupo = names.filter(filtro);
  catalogo += `## ${titulo} (${grupo.length})\n\n${nota ? nota + '\n\n' : ''}`;
  pacote += `## ${titulo} (${grupo.length})\n\n| Diagrama | Requisitos | Visualizar | Editar |\n| --- | --- | --- | --- |\n`;
  for (const name of grupo) {
    const stem = name.slice(0, -5);
    catalogo += `### ${stem}\n\n${titleOf(name)}. Requisitos: ${rfsOf(stem)}.\n\n![${stem}](ENTREGA_DEFINITIVA/renderizados/${stem}.svg)\n\n[Fonte PlantUML](ENTREGA_DEFINITIVA/fontes/${name})\n\n`;
    pacote += `| ${stem} | ${rfsOf(stem)} | [SVG](renderizados/${stem}.svg) | [PlantUML](fontes/${name}) |\n`;
  }
  pacote += '\n';
}
const manutencao = `## Manutenção

1. Requisitos e casos de uso: edite \`Synple/scripts/especificacao/\` e execute \`node Synple/scripts/generate-specification.cjs\`.
2. Sequências: edite a fonte \`.puml\` conferindo o código.
3. Renderize (Python 3, sem dependências): \`python Synple/scripts/diagramas-locais/ucsvg.py fonte.puml saida.svg\` para casos de uso e \`python Synple/scripts/diagramas-locais/seqsvg.py fonte.puml saida.svg\` para sequências. As fontes também abrem no PlantUML oficial.
4. Atualize este índice e o manifesto com \`node Synple/scripts/index-diagrams.cjs\` e valide com \`node Synple/scripts/validate-documentation.cjs\`.
`;
catalogo += manutencao;
pacote += manutencao.replace('## Manutenção', '## Manutenção').replace('este índice', 'os índices');
fs.writeFileSync(path.join(base, 'README.md'), catalogo);
fs.writeFileSync(path.join(delivery, 'README.md'), pacote);
fs.writeFileSync(path.join(delivery, 'manifesto.json'), JSON.stringify({ selectionDate: hoje, diagrams: names.length, files: manifest }, null, 2) + '\n');
const old = fs.readdirSync(path.join(previous, 'fontes')).filter(n => n.endsWith('.puml')).sort();
fs.writeFileSync(path.join(previous, 'README.md'), '# Diagramas — versões anteriores\n\nFontes e imagens substituídas, preservadas apenas como histórico. **Não usar na entrega.** Os arquivos com sufixo `-2026-11-13` são os casos de uso e sequências genéricas substituídos na revisão de 26/11/2026 (atores inconsistentes com as fichas e participantes que não correspondiam ao código).\n\nUse os [diagramas vigentes](../README.md).\n\n' + old.map(n => {
  const svg = n.replace('.puml', '.svg');
  return `- [${n}](fontes/${n})` + (fs.existsSync(path.join(previous, 'renderizados', svg)) ? ` · [SVG](renderizados/${svg})` : '');
}).join('\n') + '\n');
console.log(`${names.length} diagramas vigentes; ${old.length} fontes anteriores; catálogo, índice e manifesto atualizados.`);
