import { useCallback, useEffect, useState } from 'react';
import { Pressable } from '../components/ActionPressable';
import { Alert, Platform, Share, Text, View } from 'react-native';
import { fetchMeetingParticipationReportWithApi } from '../services/api';
import { ThemeContext } from '../styles/theme';
import { useContext } from 'react';
import { buildParticipationReportText, COMMISSION_ROLES, MINUTES_STATUS, ORGANIZATION_ROLES } from '../services/participationReport';

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('pt-BR');
}

export function MeetingParticipationScreen({ userName = '' }) {
  const { styles } = useContext(ThemeContext);
  const [organizations, setOrganizations] = useState([]);
  const [commissions, setCommissions] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    const result = await fetchMeetingParticipationReportWithApi();
    setError(result.success ? '' : result.error);
    if (result.success) {
      setOrganizations(result.organizations);
      setCommissions(result.commissions);
      setMeetings(result.meetings);
    }
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  async function shareReport() {
    const text = buildParticipationReportText({ userName, organizations, commissions, meetings });
    try {
      if (Platform.OS !== 'web') await Share.share({ title: 'Relatório individual', message: text });
      else if (typeof navigator !== 'undefined' && navigator.share) await navigator.share({ title: 'Relatório individual', text });
      else if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); Alert.alert('Relatório copiado', 'O texto foi copiado para a área de transferência.'); }
    } catch (shareError) {
      if (shareError?.name !== 'AbortError') Alert.alert('Relatório não compartilhado', 'Tente novamente.');
    }
  }

  return (
    <>
      <Text style={styles.sectionTitle}>Relatório individual</Text>
      <Text style={styles.hint}>Suas organizações, as comissões de que você participa (e seu papel em cada uma) e as reuniões em que sua entrada foi registrada. Os horários são exibidos no fuso local do aparelho.</Text>
      <Pressable disabled={loading} style={styles.secondaryButton} onPress={refresh}>
        <Text style={styles.secondaryButtonText}>{loading ? 'Atualizando…' : 'Atualizar relatório'}</Text>
      </Pressable>
      {!loading && !error && <Pressable style={styles.secondaryButton} onPress={shareReport}>
        <Text style={styles.secondaryButtonText}>Compartilhar relatório</Text>
      </Pressable>}
      {!!error && <Text accessibilityRole="alert" style={styles.hint}>{error}</Text>}
      {!loading && !error && <>
        <Text style={styles.label}>Minhas organizações ({organizations.length})</Text>
        {organizations.length === 0
          ? <Text style={styles.empty}>Você não participa de organizações.</Text>
          : organizations.map((organization) => (
            <View key={organization.organizationId} style={styles.card}>
              <Text style={styles.cardTitle}>{organization.name}</Text>
              <Text style={styles.memberDetail}>{ORGANIZATION_ROLES[organization.role] || organization.role}</Text>
            </View>
          ))}
        <Text style={styles.label}>Minhas comissões ({commissions.length})</Text>
        {commissions.length === 0
          ? <Text style={styles.empty}>Você não participa de comissões.</Text>
          : commissions.map((commission) => (
            <View key={commission.commissionId} style={styles.card}>
              <Text style={styles.cardTitle}>{commission.commissionName}</Text>
              <Text style={styles.memberDetail}>{commission.organizationName}</Text>
              <Text style={styles.memberDetail}>{COMMISSION_ROLES[commission.role] || commission.role}</Text>
            </View>
          ))}
      </>}
      <Text style={styles.label}>Reuniões com presença registrada ({meetings.length})</Text>
      {!loading && !error && meetings.length === 0 && <Text style={styles.empty}>Ainda não há reuniões com sua presença registrada.</Text>}
      {meetings.map((meeting) => (
        <View key={meeting.meetingId} style={styles.card}>
          <Text style={styles.cardTitle}>{meeting.title}</Text>
          <Text style={styles.memberDetail}>{meeting.organizationName} · {meeting.commissionName}</Text>
          <Text style={styles.memberDetail}>Início agendado: {formatDate(meeting.startsAt)}</Text>
          <Text style={styles.memberDetail}>Término agendado: {formatDate(meeting.endsAt)}</Text>
          <Text style={styles.memberDetail}>Sua entrada: {formatDate(meeting.enteredAt)}</Text>
          <Text style={styles.memberDetail}>Sua saída: {meeting.leftAt ? formatDate(meeting.leftAt) : 'não registrada'}</Text>
          {!!meeting.minutesStatus && <Text style={styles.memberDetail}>Ata: {MINUTES_STATUS[meeting.minutesStatus] || meeting.minutesStatus}</Text>}
        </View>
      ))}
    </>
  );
}
