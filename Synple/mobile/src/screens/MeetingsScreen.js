import { buildMeetingResultsText } from '../services/meetingResults';
import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Linking, Platform, Share, Text, View } from 'react-native';
import { Pressable } from '../components/ActionPressable';
import { Choice, DateTimeField, Field } from '../components/FormControls';
import { buildAttendanceText, buildMinutesShareText, canManageMeetingCommission, getAccessibleMeetingCommissions, getMeetingAttendanceRows, getMinutesVotingSummary } from '../services/meetings';
import { getApiBaseUrl } from '../services/api';
import { prepareMinutesPdf } from '../services/meetingMinutesPdf';
import { authenticatedFetch, authorizePdfDownload } from '../services/api';
import { ThemeContext } from '../styles/theme';
import { MeetingEditor } from '../components/MeetingEditor';
import { MeetingResources } from '../components/MeetingResources';
import { meetingRequest } from '../services/api';

const INVITATION_LABELS = { INVITED: 'Aguardando resposta', ACCEPTED: 'Aceito', DECLINED: 'Recusado' };
const MINUTES_LABELS = { DRAFT: 'Rascunho', IN_REVIEW: 'Em aprovação', APPROVED: 'Aprovada', REJECTED: 'Rejeitada · correção necessária' };

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('pt-BR');
}

// Reunião de dia todo termina à meia-noite do dia seguinte (término exclusivo): exibe só as datas.
function formatDay(value, exclusiveEnd = false) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  if (exclusiveEnd) date.setTime(date.getTime() - 1);
  return date.toLocaleDateString('pt-BR');
}

function notifyPdfError(message) {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.alert === 'function') {
    window.alert(`PDF não gerado\n\n${message}`);
  } else Alert.alert('PDF não gerado', message);
}

async function shareMeetingText(title, message) {
  if (Platform.OS !== 'web') return Share.share({ title, message });
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') return navigator.share({ title, text: message });
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(message);
    return;
  }
  // O texto selecionável permanece na tela nos navegadores sem compartilhamento/clipboard.
}

function MeetingCard({ data, meeting, activeUser, isManager, onRespond, onAttendance, onGenerateAttendance, onSaveMinutes, onSubmitMinutes, onApproveMinutes, onCreateVote, onCastVote, onCloseVote, onRefresh }) {
  const { styles } = useContext(ThemeContext);
  const minutes = (data.meetingMinutes || []).find((item) => item.meetingId === meeting.id);
  const [content, setContent] = useState(minutes?.content || '');
  const [dirty, setDirty] = useState(false);
  const [comment, setComment] = useState('');
  const [pending, setPending] = useState('');
  const [generatedRows, setGeneratedRows] = useState(null);
  const [sharePreview, setSharePreview] = useState('');
  const [voteQuestion, setVoteQuestion] = useState('');
  const [voteOptionsText, setVoteOptionsText] = useState('');
  const [voteVisibility, setVoteVisibility] = useState('SECRET');
  const [hideVoteResults, setHideVoteResults] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [section, setSection] = useState('presence');
  const [editing, setEditing] = useState(false);
  const [operationError, setOperationError] = useState('');
  const currentTime = Date.now();
  const ongoing = currentTime >= new Date(meeting.startsAt).getTime() && currentTime < new Date(meeting.endsAt).getTime();
  const ended = currentTime >= new Date(meeting.endsAt).getTime();
  const inFlight = useRef(false);
  const invitation = data.meetingInvitations.find((item) => item.meetingId === meeting.id && item.userId === activeUser.id);
  const canParticipate = invitation?.status === 'ACCEPTED' || isManager;
  const attendance = data.meetingAttendance.find((item) => item.meetingId === meeting.id && item.userId === activeUser.id);
  const rows = generatedRows || getMeetingAttendanceRows(data, meeting.id);
  const present = rows.filter((item) => item.enteredAt);
  const votes = getMinutesVotingSummary(minutes, rows, data.meetingMinutesApprovals || []);
  const ownVote = votes.voters.find((item) => item.userId === activeUser.id);
  const canEdit = isManager && minutes?.status !== 'APPROVED';
  const lockedAttendance = ['IN_REVIEW', 'APPROVED'].includes(minutes?.status);
  const meetingVotes = (data.meetingVotes || []).filter((item) => item.meetingId === meeting.id);

  useEffect(() => {
    if (!dirty) setContent(minutes?.content || '');
  }, [minutes?.content, minutes?.version, dirty]);

  useEffect(() => { setGeneratedRows(null); }, [data.meetingAttendance, data.meetingInvitations]);

  async function generateAttendance() {
    await perform('list', async () => {
      const updatedRows = await onGenerateAttendance(meeting.id);
      if (!updatedRows) return false;
      setGeneratedRows(updatedRows);
      const text = buildAttendanceText(meeting, updatedRows);
      setSharePreview(text);
      try { await shareMeetingText(`Lista de presença · ${meeting.title}`, text); } catch (error) {
        if (error?.name !== 'AbortError') Alert.alert('Lista gerada', 'A lista está disponível na tela para selecionar e copiar.');
      }
      return true;
    });
  }

  async function shareMinutes() {
    if (!minutes || dirty) return;
    const text = buildMinutesShareText(meeting, minutes, rows, data.users || [], votes);
    setSharePreview(text);
    try { await shareMeetingText(`Ata · ${meeting.title}`, text); } catch (error) {
      if (error?.name !== 'AbortError') Alert.alert('Ata disponível', 'O texto está disponível na tela para selecionar e copiar.');
    }
  }

  async function exportMinutesPdf() {
    if (!minutes || dirty) return;
    await exportPdf('pdf', () => prepareMinutesPdf({
      fetchImpl: authenticatedFetch,
      apiBaseUrl: getApiBaseUrl(), meetingId: meeting.id,
      userId: activeUser.id, version: minutes.version,
    }));
  }

  async function exportResultsPdf() {
    await exportPdf('resultsPdf', async () => {
      const url = `${getApiBaseUrl()}/meetings/${encodeURIComponent(meeting.id)}/results/pdf`;
      const response = await authenticatedFetch(url, { method: 'HEAD' });
      if (response.status === 401) throw new Error('Entre novamente para baixar o PDF.');
      if (response.status === 403) throw new Error('Você não tem acesso aos resultados desta reunião.');
      if (!response.ok || !response.headers.get('Content-Type')?.toLowerCase().startsWith('application/pdf')) {
        throw new Error('O servidor não conseguiu preparar o PDF dos resultados. Atualize a reunião e tente novamente.');
      }
      return url;
    });
  }

  async function exportPdf(action, prepareUrl) {
    if (inFlight.current) return;
    // Abre a janela durante o toque para navegadores que bloqueiam popups assíncronos.
    const browserWindow = Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.open('about:blank', '_blank') : null;
    if (Platform.OS === 'web' && !browserWindow) {
      notifyPdfError('Permita a abertura de uma nova aba para baixar o PDF.');
      return;
    }
    if (browserWindow) browserWindow.opener = null;
    await perform(action, async () => {
      try {
        const url = await authorizePdfDownload(await prepareUrl());
        if (browserWindow) browserWindow.location.replace(url);
        else await Linking.openURL(url);
        return true;
      } catch (error) {
        browserWindow?.close();
        notifyPdfError(error?.message || 'Não foi possível abrir o PDF. Tente novamente.');
        return false;
      }
    });
  }

  async function perform(action, callback) {
    if (inFlight.current) return false;
    inFlight.current = true;
    setPending(action);
    try {
      return await callback();
    } catch {
      Alert.alert('Operação não concluída', 'Confira sua conexão e tente novamente.');
      return false;
    } finally {
      inFlight.current = false;
      setPending('');
    }
  }

  async function saveMinutes() {
    if (!content.trim()) return Alert.alert('Ata vazia', 'Descreva os assuntos discutidos e as decisões da reunião.');
    const saved = await perform('save', () => onSaveMinutes(meeting.id, content.trim()));
    if (saved) setDirty(false);
  }

  async function generateResultsReport() {
    await perform('resultsReport', async () => {
      const result = await meetingRequest(`/${meeting.id}/results/report`);
      if (!result.success) { Alert.alert('Relatório não gerado', result.error); return false; }
      const text = buildMeetingResultsText(result.data);
      setSharePreview(text);
      try { await shareMeetingText(`Resultados · ${meeting.title}`, text); }
      catch (error) { if (error?.name !== 'AbortError') Alert.alert('Relatório gerado', 'O texto está disponível na tela para copiar.'); }
      return true;
    });
  }

  async function openVote() {
    const options = voteOptionsText.split('\n').map((option) => option.trim()).filter(Boolean);
    if (!voteQuestion.trim() || options.length < 2) return Alert.alert('Votação incompleta', 'Informe uma pergunta e pelo menos duas opções, uma por linha.');
    const saved = await perform('openVote', () => onCreateVote(meeting.id, voteQuestion.trim(), options, { visibility: voteVisibility, hideResults: hideVoteResults }));
    if (saved) { setVoteQuestion(''); setVoteOptionsText(''); }
  }

  function confirmSubmission() {
    Alert.alert('Enviar ata para aprovação', 'Todos os participantes com entrada registrada deverão aprovar esta versão, incluindo o presidente se estiver na lista. Novas entradas ficarão bloqueadas durante a aprovação.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Enviar', onPress: () => perform('submit', () => onSubmitMinutes(meeting.id)) },
    ]);
  }

  function confirmDecision(decision) {
    Alert.alert(decision === 'APPROVED' ? 'Aprovar ata' : 'Solicitar correção da ata', decision === 'APPROVED'
      ? `Confirmar a aprovação da versão ${minutes.version}?`
      : 'A ata ficará rejeitada até o presidente salvar uma correção e reenviar para todos aprovarem.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Confirmar', onPress: () => perform('vote', async () => {
        const saved = await onApproveMinutes(meeting.id, decision, comment.trim(), minutes.version);
        if (saved) setComment('');
        return saved;
      }) },
    ]);
  }

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{meeting.title}</Text>
      <Text style={styles.memberDetail}>Início: {meeting.allDay ? `${formatDay(meeting.startsAt)} (dia todo)` : formatDate(meeting.startsAt)}</Text>
      <Text style={styles.memberDetail}>Término: {meeting.allDay ? `${formatDay(meeting.endsAt, true)} (dia todo)` : formatDate(meeting.endsAt)}</Text>
      {!!invitation && <Text style={styles.memberDetail}>Seu convite: {INVITATION_LABELS[invitation.status] || invitation.status}</Text>}
      {invitation?.status === 'INVITED' && meeting.createdBy !== activeUser.id && !ended && !attendance?.enteredAt && !lockedAttendance && (
        <View style={styles.actionRow}>
          <Pressable disabled={!!pending} style={styles.approveButton} onPress={() => perform('invite', () => onRespond(meeting.id, 'ACCEPTED'))}><Text style={styles.actionText}>Aceitar convite</Text></Pressable>
          <Pressable disabled={!!pending} style={styles.rejectButton} onPress={() => perform('invite', () => onRespond(meeting.id, 'DECLINED'))}><Text style={styles.rejectText}>Recusar convite</Text></Pressable>
        </View>
      )}
      <Pressable style={styles.secondaryButton} onPress={() => setExpanded(!expanded)}><Text style={styles.secondaryButtonText}>{expanded ? 'Fechar detalhes' : 'Abrir reunião'}</Text></Pressable>
      {expanded && <>
      {!!meeting.allDay && <Text style={styles.hint}>Reunião de dia todo</Text>}
      {!!meeting.location && <Text style={styles.memberDetail}>Local: {meeting.location}</Text>}
      {!!meeting.details && <Text style={styles.memberDetail}>{meeting.details}</Text>}
      {isManager && currentTime < new Date(meeting.startsAt).getTime() && <Pressable style={styles.secondaryButton} onPress={()=>setEditing(!editing)}><Text style={styles.secondaryButtonText}>Editar agendamento</Text></Pressable>}
      {editing && <MeetingEditor meeting={meeting} commissionId={meeting.commissionId}
        inviteeIds={(data.meetingInvitations || []).filter((item) => item.meetingId === meeting.id && item.userId !== activeUser.id).map((item) => item.userId)}
        invitees={(data.commissionMembers || []).filter((member) => member.commissionId === meeting.commissionId && member.userId !== activeUser.id).map((member) => ({ id: member.userId, name: data.users.find((user) => user.id === member.userId)?.name || 'Integrante' }))}
        onCancel={()=>setEditing(false)} onSaved={async()=>{setEditing(false); await onRefresh();}} />}
      <Text style={styles.label}>Pauta</Text>
      <Text style={styles.muted}>{meeting.agenda}</Text>
      <View style={styles.actionRow}>{[['presence','Presença'],['resources','Arquivos'],['votes','Votações'],['minutes','Ata']].map(([id,label])=><Choice key={id} label={label} active={section===id} onPress={()=>setSection(id)} />)}</View>
      {section === 'resources' && <MeetingResources meeting={meeting} isManager={isManager} onRefresh={onRefresh} />}
      {section === 'presence' && <>
      {canParticipate && !ended && !attendance?.enteredAt && !lockedAttendance && (
        <View style={styles.actionRow}>
          <Pressable disabled={!!pending || !ongoing} style={styles.primaryButton} onPress={() => perform('attendance', () => onAttendance(meeting.id, 'ENTER'))}><Text style={styles.primaryButtonText}>Entrada com biometria</Text></Pressable>
        </View>
      )}
      {attendance?.enteredAt && !attendance.leftAt && (
        <Pressable disabled={!!pending || !ongoing} style={styles.secondaryButton} onPress={() => perform('attendance', () => onAttendance(meeting.id, 'EXIT'))}><Text style={styles.secondaryButtonText}>Saída com biometria</Text></Pressable>
      )}
      {!!attendance?.leftAt && <Text style={styles.memberDetail}>Sua saída foi registrada em {formatDate(attendance.leftAt)}.</Text>}
      {!!attendance?.leftAt && canParticipate && !ended && !lockedAttendance && (
        <Pressable disabled={!!pending || !ongoing} style={styles.primaryButton} onPress={() => perform('attendance', () => onAttendance(meeting.id, 'ENTER'))}><Text style={styles.primaryButtonText}>Voltar para a reunião (biometria)</Text></Pressable>
      )}
      {lockedAttendance && !attendance?.enteredAt && <Text style={styles.hint}>A lista de votantes desta ata já foi definida. Novas entradas estão bloqueadas.</Text>}

      <Text style={[styles.label, { marginTop: 14 }]}>Lista de presença · {present.length} participante(s) com entrada</Text>
      {rows.length === 0 && <Text style={styles.muted}>Não há participantes registrados.</Text>}
      {rows.map((row) => (
        <View key={row.userId} style={{ marginBottom: 10 }}>
          <Text style={styles.memberDetail}>{row.name}</Text>
          <Text style={styles.muted}>Convite: {INVITATION_LABELS[row.invitationStatus] || 'Organizador'}</Text>
          <Text style={styles.muted}>{row.enteredAt ? `Entrada: ${formatDate(row.enteredAt)}` : 'Entrada: não registrada'}</Text>
          {!!row.enteredAt && <Text style={styles.muted}>{row.leftAt ? `Saída: ${formatDate(row.leftAt)}` : 'Saída: ainda presente'}</Text>}
          {isManager && ongoing && row.invitationStatus === 'ACCEPTED' && (!row.leftAt || !lockedAttendance) && <Pressable disabled={!!pending} style={styles.smallButton} onPress={()=>perform('chair',async()=>{
            const r=await meetingRequest(`/${meeting.id}/attendance/${row.userId}`,'PATCH',{action:row.enteredAt && !row.leftAt ? 'EXIT':'ENTER'});
            setOperationError(r.success ? '' : r.error); if(r.success) await onRefresh();
          })}><Text style={styles.smallButtonText}>{row.enteredAt && !row.leftAt ? 'Registrar saída deste participante' : row.leftAt ? 'Registrar retorno deste participante' : 'Registrar entrada deste participante'}</Text></Pressable>}
        </View>
      ))}
      <Pressable disabled={!!pending} style={styles.secondaryButton} onPress={generateAttendance}><Text style={styles.secondaryButtonText}>{pending === 'list' ? 'Gerando…' : 'Gerar / compartilhar lista de presença'}</Text></Pressable>
      {!ongoing && <Text style={styles.hint}>Entrada e saída ficam disponíveis somente durante o horário da reunião. Atualize a lista ao iniciar.</Text>}
      {!!operationError && <Text accessibilityRole="alert" style={styles.hint}>{operationError}</Text>}
      </>}

      {section === 'votes' && <>
      <Text style={[styles.label, { marginTop: 14 }]}>Votações da reunião</Text>
      <Pressable disabled={!!pending} style={styles.secondaryButton} onPress={generateResultsReport}><Text style={styles.secondaryButtonText}>Gerar relatório de resultados</Text></Pressable>
      {meetingVotes.length > 0 && <Pressable disabled={!!pending} style={styles.secondaryButton} onPress={exportResultsPdf}><Text style={styles.secondaryButtonText}>{pending === 'resultsPdf' ? 'Preparando PDF…' : 'Baixar resultados em PDF'}</Text></Pressable>}
      {meetingVotes.map((vote) => {
        const options = (data.meetingVoteOptions || []).filter((option) => option.voteId === vote.id).sort((a, b) => a.position - b.position);
        const tallies = (data.meetingVoteTallies || []).filter((tally) => tally.voteId === vote.id);
        const myBallot = (data.meetingVoteOwnBallots || []).find((ballot) => ballot.voteId === vote.id && ballot.userId === activeUser.id);
        const totalBallots = tallies.reduce((sum, tally) => sum + tally.count, 0);
        return (
          <View key={vote.id} style={{ marginBottom: 12 }}>
            <Text style={styles.memberDetail}>{vote.question} · {vote.status === 'OPEN' ? 'Em andamento' : 'Encerrada'}</Text>
            <Text style={styles.hint}>{vote.visibility === 'PUBLIC' ? 'Voto aberto: as escolhas são identificadas.' : 'Voto fechado: a escolha de cada participante é sigilosa.'} Uma escolha por participante com entrada registrada; pode ser alterada até o encerramento.</Text>
            {!vote.resultsVisible && <Text style={styles.hint}>Resultados e escolhas de outras pessoas disponíveis somente após o encerramento.</Text>}
            {options.map((option) => {
              const count = tallies.find((tally) => tally.optionId === option.id)?.count || 0;
              return (
                <View key={option.id} style={{ marginTop: 5 }}>
                  {vote.status === 'OPEN' && !!attendance?.enteredAt
                    ? <Choice label={`${option.label}${myBallot?.optionId === option.id ? ' · Sua escolha' : ''}`} active={myBallot?.optionId === option.id} onPress={() => perform(`ballot-${vote.id}`, () => onCastVote(meeting.id, vote.id, option.id))} />
                    : <Text style={styles.memberDetail}>{option.label}</Text>}
                  <Text style={styles.muted}>{vote.resultsVisible ? `${count} voto(s)` : 'Resultado oculto'}</Text>
                </View>
              );
            })}
            {vote.resultsVisible && <Text style={styles.muted}>{totalBallots} voto(s) registrado(s), incluindo brancos e nulos</Text>}
            {vote.resultsVisible && vote.visibility === 'PUBLIC' && (data.meetingVotePublicBallots || []).filter(b => b.voteId === vote.id).map(b => <Text key={b.userId} style={styles.muted}>{b.name}: {options.find(o => o.id === b.optionId)?.label}</Text>)}
            {isManager && vote.status === 'OPEN' && <Pressable disabled={!!pending} style={styles.secondaryButton} onPress={() => Alert.alert('Encerrar votação', 'Depois de encerrada, ninguém poderá alterar o voto.', [{ text: 'Cancelar', style: 'cancel' }, { text: 'Encerrar', onPress: () => perform('closeVote', () => onCloseVote(meeting.id, vote.id)) }])}><Text style={styles.secondaryButtonText}>Encerrar votação</Text></Pressable>}
          </View>
        );
      })}
      {isManager && (
        <>
          <Field label="Pergunta da votação" value={voteQuestion} onChangeText={setVoteQuestion} placeholder="Ex.: Qual proposta devemos priorizar?" maxLength={500} />
          <Field label="Opções (uma por linha)" value={voteOptionsText} onChangeText={setVoteOptionsText} placeholder={'Proposta A\nProposta B'} multiline maxLength={1400} />
          <Text style={styles.label}>Identificação dos votos</Text>
          <View style={styles.actionRow}>
            <Choice label="Aberto (identificado)" active={voteVisibility === 'PUBLIC'} onPress={() => setVoteVisibility('PUBLIC')} />
            <Choice label="Fechado (sigiloso)" active={voteVisibility === 'SECRET'} onPress={() => setVoteVisibility('SECRET')} />
          </View>
          <Text style={styles.label}>Exibição dos resultados</Text>
          <View style={styles.actionRow}>
            <Choice label="Durante a votação" active={!hideVoteResults} onPress={() => setHideVoteResults(false)} />
            <Choice label="Somente ao encerrar" active={hideVoteResults} onPress={() => setHideVoteResults(true)} />
          </View>
          <Text style={styles.hint}>Em branco e Nulo são incluídos automaticamente. Estas configurações não podem ser alteradas após a abertura.</Text>
          <Pressable disabled={!!pending} style={styles.primaryButton} onPress={openVote}><Text style={styles.primaryButtonText}>{pending === 'openVote' ? 'Abrindo…' : 'Abrir votação'}</Text></Pressable>
        </>
      )}
      {!isManager && meetingVotes.length === 0 && <Text style={styles.muted}>O presidente ainda não abriu votações.</Text>}
      </>}

      {section === 'minutes' && <>
      <Text style={[styles.label, { marginTop: 14 }]}>Ata da reunião{minutes ? ` · versão ${minutes.version}` : ''}</Text>
      {minutes && <Text style={styles.memberDetail}>Situação: {MINUTES_LABELS[minutes.status] || minutes.status}</Text>}
      {!minutes && !canEdit && <Text style={styles.muted}>O presidente ainda não criou a ata.</Text>}
      {canEdit ? (
        <>
          <Field label="Discussões e decisões" value={content} onChangeText={(value) => { if (!pending) { setContent(value); setDirty(true); } }} placeholder="Registre os assuntos, as decisões e os encaminhamentos." multiline maxLength={50000} />
          {['IN_REVIEW', 'REJECTED'].includes(minutes?.status) && <Text style={styles.hint}>Salvar uma correção cria uma nova versão e exige nova aprovação de todos os presentes.</Text>}
          <Pressable disabled={!!pending || !content.trim()} style={styles.secondaryButton} onPress={saveMinutes}><Text style={styles.secondaryButtonText}>{pending === 'save' ? 'Salvando…' : ['IN_REVIEW', 'REJECTED'].includes(minutes?.status) ? 'Salvar correção da ata' : 'Salvar rascunho da ata'}</Text></Pressable>
          {minutes?.status === 'DRAFT' && (
            <>
              {(dirty || present.length === 0) && <Text style={styles.hint}>{dirty ? 'Salve as alterações antes de enviar para aprovação.' : 'É necessário pelo menos um participante com entrada registrada para enviar a ata.'}</Text>}
              <Pressable disabled={!!pending || dirty || present.length === 0} style={styles.primaryButton} onPress={confirmSubmission}><Text style={styles.primaryButtonText}>{pending === 'submit' ? 'Enviando…' : 'Enviar ata para aprovação'}</Text></Pressable>
            </>
          )}
        </>
      ) : !!minutes && <Text style={styles.muted}>{minutes.content}</Text>}

      {!!minutes && (
        <>
          <Pressable disabled={!!pending || dirty} style={styles.primaryButton} onPress={shareMinutes}>
            <Text style={styles.primaryButtonText}>Compartilhar ata</Text>
          </Pressable>
          <Pressable disabled={!!pending || dirty} style={styles.secondaryButton} onPress={exportMinutesPdf}>
            <Text style={styles.secondaryButtonText}>{pending === 'pdf' ? 'Preparando PDF…' : 'Baixar ata em PDF'}</Text>
          </Pressable>
          <Text style={styles.hint}>{dirty
            ? 'Salve as alterações da ata antes de compartilhar.'
            : 'Compartilhar abre o menu do celular (WhatsApp, e-mail etc.) com o texto da ata, a situação e as aprovações. O PDF é a versão formal para arquivar.'}</Text>
        </>
      )}

      {!!minutes && minutes.status !== 'DRAFT' && (
        <>
          <Text style={[styles.label, { marginTop: 14 }]}>Aprovações: {votes.approved} de {votes.required}</Text>
          <Text style={styles.hint}>A ata é aprovada quando todos os participantes com entrada registrada aprovam a mesma versão.</Text>
          {votes.voters.map(({ userId, approval }) => {
            const person = data.users.find((user) => user.id === userId);
            return (
              <View key={userId} style={{ marginBottom: 8 }}>
                <Text style={styles.memberDetail}>{person?.name || person?.email || 'Participante'} · {approval?.decision === 'APPROVED' ? 'Aprovou' : approval?.decision === 'REJECTED' ? 'Rejeitou' : 'Aguardando aprovação'}</Text>
                {!!approval?.comment && <Text style={styles.muted}>Comentário: {approval.comment}</Text>}
              </View>
            );
          })}
          {minutes.status === 'IN_REVIEW' && ownVote && !ownVote.approval && (
            <>
              {dirty && <Text style={styles.hint}>Há alterações no texto. Salve a correção e envie a nova versão antes de aprovar.</Text>}
              <Field label="Comentário (opcional)" value={comment} onChangeText={(value) => { if (!pending) setComment(value); }} placeholder="Explique uma correção, se necessário." multiline maxLength={2000} />
              <View style={styles.actionRow}>
                <Pressable disabled={!!pending || dirty} style={styles.approveButton} onPress={() => confirmDecision('APPROVED')}><Text style={styles.actionText}>Aprovar ata</Text></Pressable>
                <Pressable disabled={!!pending || dirty} style={styles.rejectButton} onPress={() => confirmDecision('REJECTED')}><Text style={styles.rejectText}>Rejeitar ata</Text></Pressable>
              </View>
            </>
          )}
          {minutes.status === 'IN_REVIEW' && !ownVote && <Text style={styles.hint}>Apenas os participantes com entrada registrada no momento do envio podem aprovar esta ata.</Text>}
          {!!minutes.approvedAt && <Text style={styles.memberDetail}>Aprovada em {formatDate(minutes.approvedAt)}.</Text>}
        </>
      )}
      </>}
      {!!sharePreview && <><Text style={[styles.label, { marginTop: 14 }]}>Texto para compartilhar</Text><Text selectable style={styles.muted}>{sharePreview}</Text><Pressable style={styles.secondaryButton} onPress={() => setSharePreview('')}><Text style={styles.secondaryButtonText}>Fechar texto</Text></Pressable></>}
      {!!pending && <Text style={styles.hint}>{pending === 'pdf' ? 'Aguarde, preparando o PDF…' : 'Aguarde, salvando no servidor…'}</Text>}
      </>}
    </View>
  );
}

export function MeetingsScreen({ data, activeUser, meetings, onSchedule, onRespond, onAttendance, onGenerateAttendance, onSaveMinutes, onSubmitMinutes, onApproveMinutes, onCreateVote, onCastVote, onCloseVote, onRefresh, isRefreshing }) {
  const { styles } = useContext(ThemeContext);
  const [selectedCommissionId, setSelectedCommissionId] = useState('');
  const [creating, setCreating] = useState(false);
  const commissions = useMemo(() => getAccessibleMeetingCommissions(data, activeUser.id), [data.commissions, data.commissionMembers, data.organizations, data.accessRequests, data.meetings, data.meetingInvitations, activeUser.id]);
  const commissionId = commissions.some((item) => item.id === selectedCommissionId) ? selectedCommissionId : commissions[0]?.id;
  const commission = commissions.find((item) => item.id === commissionId);
  const isManager = canManageMeetingCommission(data, commissionId, activeUser.id);
  const isCommissionMember = data.commissionMembers.some((member) => member.commissionId === commissionId && member.userId === activeUser.id);
  const commissionMembers = data.commissionMembers.filter((member) => member.commissionId === commissionId && member.userId !== activeUser.id);
  const visibleMeetings = meetings.filter((meeting) => meeting.commissionId === commissionId && (
    isManager || isCommissionMember || data.meetingInvitations.some((invite) => invite.meetingId === meeting.id && invite.userId === activeUser.id)
  )).sort((a, b) => new Date(b.startsAt) - new Date(a.startsAt));

  if (!commission) return <Text style={styles.empty}>Você ainda não participa de uma comissão com reuniões disponíveis.</Text>;

  return (
    <>
      <Text style={styles.sectionTitle}>Reuniões</Text>
      <Pressable disabled={isRefreshing} style={styles.secondaryButton} onPress={onRefresh}><Text style={styles.secondaryButtonText}>{isRefreshing ? 'Atualizando…' : 'Atualizar reuniões e aprovações'}</Text></Pressable>
      {commissions.length > 1 && (
        <View style={styles.card}>
          <Text style={styles.label}>Comissão</Text>
          <View style={styles.userChoices}>
            {commissions.map((item) => <Choice key={item.id} label={item.name} active={commissionId === item.id} onPress={() => { setSelectedCommissionId(item.id); setCreating(false); }} />)}
          </View>
        </View>
      )}
      {isManager && <Pressable style={styles.primaryButton} onPress={()=>setCreating(!creating)}><Text style={styles.primaryButtonText}>{creating ? 'Fechar agendamento' : 'Nova reunião'}</Text></Pressable>}
      {creating && isManager && <MeetingEditor commissionId={commissionId} inviteeIds={commissionMembers.map(m=>m.userId)} invitees={commissionMembers.map(m=>({id:m.userId,name:data.users.find(u=>u.id===m.userId)?.name || 'Integrante'}))} onCancel={()=>setCreating(false)} onSaved={async()=>{setCreating(false); await onRefresh();}} />}
      {visibleMeetings.length === 0 && <Text style={styles.empty}>Não há reuniões para esta comissão.</Text>}
      {visibleMeetings.map((meeting) => <MeetingCard key={meeting.id} data={data} meeting={meeting} activeUser={activeUser} isManager={isManager} onRespond={onRespond} onAttendance={onAttendance} onGenerateAttendance={onGenerateAttendance} onSaveMinutes={onSaveMinutes} onSubmitMinutes={onSubmitMinutes} onApproveMinutes={onApproveMinutes} onCreateVote={onCreateVote} onCastVote={onCastVote} onCloseVote={onCloseVote} onRefresh={onRefresh} />)}
    </>
  );
}
