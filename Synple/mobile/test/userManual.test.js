const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { USER_MANUAL, buildUserManualMarkdown } = require('../src/constants/userManual');

test('manual cobre todos os recursos com passo a passo', () => {
  const ids = USER_MANUAL.chapters.map((chapter) => chapter.id);
  for (const id of ['acesso', 'perfil', 'organizacoes', 'comissoes', 'reunioes', 'presenca', 'votacoes', 'atas', 'relatorio', 'administracao']) assert.ok(ids.includes(id), id);
  assert.equal(new Set(ids).size, ids.length);
  for (const chapter of USER_MANUAL.chapters) {
    assert.ok(chapter.title && chapter.who && chapter.summary, chapter.id);
    assert.ok(chapter.steps.length >= 2, chapter.id);
  }
  assert.ok(USER_MANUAL.faq.length > 0 && USER_MANUAL.glossary.length > 0);
});

test('docs/guias/MANUAL_DO_USUARIO.md está sincronizado com o manual do app (rode npm run manual)', () => {
  const file = path.resolve(__dirname, '../../../docs/guias/MANUAL_DO_USUARIO.md');
  if (!fs.existsSync(file)) return;
  assert.equal(fs.readFileSync(file, 'utf8'), buildUserManualMarkdown());
});
