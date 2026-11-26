const ORGANIZATION_ROLES = { OWNER: 'Proprietário', MEMBER: 'Integrante', ADMIN: 'Administrador', COORDINATOR: 'Coordenador' };
const COMMISSION_ROLES = { MEMBER: 'Integrante', COORDINATOR: 'Coordenador (presidente)' };
const MINUTES_STATUS = { DRAFT: 'Rascunho', IN_REVIEW: 'Em aprovação', APPROVED: 'Aprovada', REJECTED: 'Rejeitada' };

// Relatório individual em texto para compartilhar: organizações, comissões e reuniões frequentadas.
function buildParticipationReportText({ userName, organizations = [], commissions = [], meetings = [], generatedAt = new Date() }) {
  const format = (value) => value ? new Date(value).toLocaleString('pt-BR') : 'não registrada';
  const lines = [
    `RELATÓRIO INDIVIDUAL${userName ? ` — ${userName}` : ''}`,
    `Gerado em: ${format(generatedAt)}`,
    '',
    `ORGANIZAÇÕES (${organizations.length})`,
    ...(organizations.length ? organizations.map((o) => `- ${o.name} · ${ORGANIZATION_ROLES[o.role] || o.role}`) : ['- Nenhuma']),
    '',
    `COMISSÕES (${commissions.length})`,
    ...(commissions.length ? commissions.map((c) => `- ${c.commissionName} (${c.organizationName}) · ${COMMISSION_ROLES[c.role] || c.role}`) : ['- Nenhuma']),
    '',
    `REUNIÕES COM PRESENÇA REGISTRADA (${meetings.length})`,
  ];
  if (!meetings.length) lines.push('- Nenhuma');
  for (const m of meetings) {
    lines.push(`- ${m.title} · ${m.organizationName} / ${m.commissionName}`,
      `  Entrada: ${format(m.enteredAt)} · Saída: ${format(m.leftAt)}${m.minutesStatus ? ` · Ata: ${MINUTES_STATUS[m.minutesStatus] || m.minutesStatus}` : ''}`);
  }
  return lines.join('\n');
}

module.exports = { buildParticipationReportText, ORGANIZATION_ROLES, COMMISSION_ROLES, MINUTES_STATUS };
