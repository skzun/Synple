const { test } = require('node:test');
const assert = require('node:assert/strict');
const { buildParticipationReportText } = require('../src/services/participationReport');

test('relatório individual lista organizações, comissões e reuniões do usuário', () => {
  const text = buildParticipationReportText({
    userName: 'Ana',
    organizations: [{ name: 'Comunidade', role: 'OWNER' }],
    commissions: [{ commissionName: 'Obras', organizationName: 'Comunidade', role: 'COORDINATOR' }],
    meetings: [{ title: 'Assembleia', organizationName: 'Comunidade', commissionName: 'Obras', enteredAt: '2026-11-25T12:00:00Z', leftAt: null, minutesStatus: 'APPROVED' }],
  });
  assert.match(text, /RELATÓRIO INDIVIDUAL — Ana/);
  assert.match(text, /ORGANIZAÇÕES \(1\)\n- Comunidade · Proprietário/);
  assert.match(text, /COMISSÕES \(1\)\n- Obras \(Comunidade\) · Coordenador \(presidente\)/);
  assert.match(text, /Saída: não registrada · Ata: Aprovada/);
});

test('relatório individual vazio informa ausência de vínculos', () => {
  const text = buildParticipationReportText({});
  assert.equal((text.match(/- Nenhuma/g) || []).length, 3);
});
