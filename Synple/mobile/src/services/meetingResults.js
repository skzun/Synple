function buildMeetingResultsText(report) {
  const format = value => new Date(value).toLocaleString('pt-BR');
  const lines = [
    `RELATÓRIO DE RESULTADOS — ${report.meeting.title}`,
    `${report.meeting.organizationName} · ${report.meeting.commissionName}`,
    `Início: ${format(report.meeting.startsAt)} · Término: ${format(report.meeting.endsAt)}`,
    `Pauta: ${report.meeting.agenda}`, `Presenças registradas: ${report.present}`,
    `Gerado em: ${format(report.generatedAt)}`, '',
  ];
  for (const vote of report.meetingVotes) {
    lines.push(vote.question, `${vote.visibility === 'PUBLIC' ? 'Voto aberto (identificado)' : 'Voto fechado (sigiloso)'} · ${vote.status === 'CLOSED' ? 'Encerrada' : 'Em andamento — resultado parcial'}`);
    if (!vote.resultsVisible) {
      lines.push('Resultados disponíveis somente após o encerramento.', '');
      continue;
    }
    const options = report.meetingVoteOptions.filter(o => o.voteId === vote.id);
    let valid = 0, blank = 0, invalid = 0;
    for (const option of options) {
      const count = report.meetingVoteTallies.find(t => t.voteId === vote.id && t.optionId === option.id)?.count || 0;
      if (option.kind === 'BLANK') blank += count;
      else if (option.kind === 'NULL') invalid += count;
      else valid += count;
      lines.push(`${option.label}: ${count} voto(s)`);
    }
    lines.push(`Total: ${valid + blank + invalid} · Em opções: ${valid} · Brancos: ${blank} · Nulos: ${invalid}`);
    if (vote.visibility === 'PUBLIC') {
      for (const ballot of report.meetingVotePublicBallots.filter(b => b.voteId === vote.id)) {
        lines.push(`${ballot.name}: ${options.find(o => o.id === ballot.optionId)?.label || 'Opção indisponível'}`);
      }
    }
    lines.push('');
  }
  if (!report.meetingVotes.length) lines.push('Nenhuma votação registrada.', '');
  const status = { DRAFT: 'Rascunho', IN_REVIEW: 'Em aprovação', APPROVED: 'Aprovada', REJECTED: 'Rejeitada' };
  lines.push(report.minutes ? `ATA — ${status[report.minutes.status] || report.minutes.status} · versão ${report.minutes.version}\n${report.minutes.content}` : 'Ata ainda não registrada.');
  return lines.join('\n');
}
module.exports = { buildMeetingResultsText };
