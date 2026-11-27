const PDFDocument = require('pdfkit');
const path = require('node:path');

const dateFormat = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo',
});
const formatDate = value => dateFormat.format(new Date(value));

function generateMeetingVotesPdf({ meeting, generatedAt, meetingVotes, meetingVoteOptions, meetingVoteTallies, meetingVotePublicBallots }) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 48, info: { Title: 'Resultados das votações', Author: 'Synple' } });
    const chunks = [];
    doc.on('data', chunk => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    try {
      doc.registerFont('Regular', path.join(__dirname, '../assets/fonts/NotoSans-Regular.ttf'));
      doc.registerFont('Bold', path.join(__dirname, '../assets/fonts/NotoSans-Bold.ttf'));
      doc.font('Bold').fontSize(21).text('Resultados das votações');
      doc.moveDown(0.45).fontSize(13).text(meeting.title);
      doc.font('Regular').fontSize(10).text(`${meeting.organizationName} · ${meeting.commissionName}`);
      doc.text(`Reunião: ${formatDate(meeting.startsAt)} a ${formatDate(meeting.endsAt)}`);
      doc.text(`Emitido em ${formatDate(generatedAt)} · Horário de Brasília`);
      doc.moveDown();

      const tallies = new Map(meetingVoteTallies.map(tally => [tally.optionId, tally.count]));
      if (meetingVotes.length === 0) doc.text('Nenhuma votação registrada.');
      for (const vote of meetingVotes) {
        if (doc.y > doc.page.height - doc.page.margins.bottom - 100) doc.addPage();
        const identified = vote.visibility === 'PUBLIC';
        doc.font('Bold').fontSize(12).text(vote.question);
        doc.font('Regular').fontSize(10).text(`${identified ? 'Voto aberto (identificado)' : 'Voto fechado (sigiloso)'} · ${vote.status === 'CLOSED' ? 'Encerrada' : 'Em andamento'}`);
        if (vote.resultsVisible !== true) {
          doc.text('Resultados disponíveis somente após o encerramento.').moveDown();
          continue;
        }
        if (vote.status !== 'CLOSED') doc.text('Apuração parcial.');
        doc.moveDown(0.35);

        const options = meetingVoteOptions.filter(option => option.voteId === vote.id);
        const counts = { OPTION: 0, BLANK: 0, NULL: 0 };
        for (const option of options) {
          const count = tallies.get(option.id) || 0;
          counts[option.kind || 'OPTION'] += count;
          doc.text(`${option.label}: ${count} voto(s)`, { indent: 10 });
        }
        const total = counts.OPTION + counts.BLANK + counts.NULL;
        doc.moveDown(0.35).font('Bold').text(`Total: ${total} · Em opções: ${counts.OPTION} · Brancos: ${counts.BLANK} · Nulos: ${counts.NULL}`);

        const ballots = identified ? meetingVotePublicBallots.filter(ballot => ballot.voteId === vote.id) : [];
        if (ballots.length) {
          doc.moveDown(0.35).text('Escolhas identificadas');
          doc.font('Regular');
          for (const ballot of ballots) {
            const option = options.find(option => option.id === ballot.optionId);
            if (option) doc.text(`${ballot.name}: ${option.label}`, { indent: 10 });
          }
        }
        doc.moveDown();
      }
      doc.end();
    } catch (error) { doc.destroy(); reject(error); }
  });
}

module.exports = { generateMeetingVotesPdf };
