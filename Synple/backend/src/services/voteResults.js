// A apuração e a identificação são filtradas no servidor, inclusive em relatórios.
async function loadVoteResults(db, meetingId = null) {
  const votes = await db.query(`SELECT id, meeting_id AS "meetingId", question, status,
    visibility, hide_results AS "hideResults", (NOT hide_results OR status = 'CLOSED') AS "resultsVisible",
    created_by AS "createdBy", created_at AS "createdAt", closed_at AS "closedAt"
    FROM meeting_votes WHERE ($1::uuid IS NULL OR meeting_id = $1) ORDER BY created_at`, [meetingId]);
  const options = await db.query(`SELECT o.id, o.vote_id AS "voteId", v.meeting_id AS "meetingId", o.label, o.position, o.kind
    FROM meeting_vote_options o JOIN meeting_votes v ON v.id = o.vote_id
    WHERE ($1::uuid IS NULL OR v.meeting_id = $1) ORDER BY o.vote_id, o.position`, [meetingId]);
  const tallies = await db.query(`SELECT v.meeting_id AS "meetingId", b.vote_id AS "voteId", b.option_id AS "optionId", COUNT(*)::int AS count
    FROM meeting_vote_ballots b JOIN meeting_votes v ON v.id = b.vote_id
    WHERE ($1::uuid IS NULL OR v.meeting_id = $1) AND (NOT v.hide_results OR v.status = 'CLOSED')
    GROUP BY v.meeting_id, b.vote_id, b.option_id`, [meetingId]);
  const publicBallots = await db.query(`SELECT b.vote_id AS "voteId", v.meeting_id AS "meetingId", b.option_id AS "optionId", b.user_id AS "userId", u.name
    FROM meeting_vote_ballots b JOIN meeting_votes v ON v.id = b.vote_id JOIN users u ON u.id = b.user_id
    WHERE ($1::uuid IS NULL OR v.meeting_id = $1) AND v.visibility = 'PUBLIC' AND (NOT v.hide_results OR v.status = 'CLOSED')
    ORDER BY b.cast_at`, [meetingId]);
  return { meetingVotes: votes.rows, meetingVoteOptions: options.rows, meetingVoteTallies: tallies.rows, meetingVotePublicBallots: publicBallots.rows };
}
module.exports = { loadVoteResults };
