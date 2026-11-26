const { test } = require('node:test');
const assert = require('node:assert/strict');
const { buildMeetingResultsText } = require('../src/services/meetingResults');

function report(visibility = 'SECRET', resultsVisible = true) {
  return {
    meeting: { title: 'Assembleia', organizationName: 'Comunidade', commissionName: 'Comissão', agenda: 'Melhorias', startsAt: '2026-11-25T12:00:00Z', endsAt: '2026-11-25T13:00:00Z' },
    generatedAt: '2026-11-25T13:00:00Z', present: 3, minutes: null,
    meetingVotes: [{ id: 'v', question: 'Proposta?', visibility, resultsVisible, status: 'OPEN' }],
    meetingVoteOptions: [{ id: 'a', voteId: 'v', label: 'Sim', kind: 'OPTION' }, { id: 'b', voteId: 'v', label: 'Em branco', kind: 'BLANK' }, { id: 'n', voteId: 'v', label: 'Nulo', kind: 'NULL' }],
    meetingVoteTallies: [{ voteId: 'v', optionId: 'a', count: 1 }, { voteId: 'v', optionId: 'b', count: 1 }, { voteId: 'v', optionId: 'n', count: 1 }],
    meetingVotePublicBallots: [{ voteId: 'v', optionId: 'a', name: 'Ana' }],
  };
}

test('relatório soma opções, brancos e nulos e identifica resultados parciais', () => {
  const text = buildMeetingResultsText(report());
  assert.match(text, /Total: 3 · Em opções: 1 · Brancos: 1 · Nulos: 1/);
  assert.match(text, /resultado parcial/);
  assert.match(text, /Presenças registradas: 3/);
  assert.doesNotMatch(text, /Ana/);
});

test('relatório não revela contagens nem identidades quando o resultado está oculto', () => {
  const text = buildMeetingResultsText(report('PUBLIC', false));
  assert.match(text, /somente após o encerramento/);
  assert.doesNotMatch(text, /Ana|Sim:|Total:|Brancos:/);
});

test('relatório público mostra escolhas liberadas e preserva situação da ata', () => {
  const data = report('PUBLIC');
  data.meetingVotes[0].status = 'CLOSED';
  data.minutes = { status: 'DRAFT', version: 2, content: 'Texto em revisão' };
  const text = buildMeetingResultsText(data);
  assert.match(text, /Ana: Sim/);
  assert.match(text, /Encerrada/);
  assert.match(text, /ATA — Rascunho · versão 2/);
  assert.doesNotMatch(text, /resultado parcial/);
});
