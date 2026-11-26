// Gera docs/guias/MANUAL_DO_USUARIO.md e a página da wiki a partir do manual exibido no app.
const fs = require('node:fs');
const path = require('node:path');
const { buildUserManualMarkdown } = require('../src/constants/userManual');

// Gera também a página da wiki para as duas cópias não divergirem.
for (const target of [
  path.resolve(__dirname, '../../../docs/guias/MANUAL_DO_USUARIO.md'),
  path.resolve(__dirname, '../../scripts/wiki-pages/Manual-do-usuario.md'),
]) {
  fs.writeFileSync(target, buildUserManualMarkdown());
  console.log(`Manual atualizado em ${target}`);
}
