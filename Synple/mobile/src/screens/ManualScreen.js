import { Text, View } from 'react-native';
import { useContext, useState } from 'react';
import { Pressable } from '../components/ActionPressable';
import { USER_MANUAL } from '../constants/userManual';
import { ThemeContext } from '../styles/theme';

export function ManualScreen() {
  const { styles } = useContext(ThemeContext);
  const [open, setOpen] = useState(null);
  const toggle = (id) => setOpen(open === id ? null : id);

  return (
    <>
      <Text style={styles.sectionTitle}>{USER_MANUAL.title}</Text>
      <Text style={styles.hint}>Revisão {USER_MANUAL.revision}. Toque em um capítulo para ver o passo a passo.</Text>
      {USER_MANUAL.introduction.map((paragraph) => <Text key={paragraph} style={styles.memberDetail}>{paragraph}</Text>)}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Perfis de usuário</Text>
        {USER_MANUAL.roles.map(([role, text]) => (
          <View key={role} style={{ marginBottom: 8 }}>
            <Text style={styles.label}>{role}</Text>
            <Text style={styles.memberDetail}>{text}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.label}>Capítulos</Text>
      {USER_MANUAL.chapters.map((chapter, index) => (
        <View key={chapter.id} style={styles.card}>
          <Pressable accessibilityRole="button" accessibilityState={{ expanded: open === chapter.id }} onPress={() => toggle(chapter.id)}>
            <Text style={styles.cardTitle}>{index + 1}. {chapter.title}</Text>
            <Text style={styles.muted}>{chapter.summary}</Text>
          </Pressable>
          {open === chapter.id && <>
            <Text style={[styles.label, { marginTop: 10 }]}>Quem pode</Text>
            <Text style={styles.memberDetail}>{chapter.who}</Text>
            <Text style={[styles.label, { marginTop: 10 }]}>Passo a passo</Text>
            {chapter.steps.map((step, i) => <Text key={step} style={styles.memberDetail}>{i + 1}. {step}</Text>)}
            {chapter.notes.length > 0 && <>
              <Text style={[styles.label, { marginTop: 10 }]}>Importante</Text>
              {chapter.notes.map((note) => <Text key={note} style={styles.hint}>• {note}</Text>)}
            </>}
          </>}
        </View>
      ))}

      <View style={styles.card}>
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: open === 'faq' }} onPress={() => toggle('faq')}>
          <Text style={styles.cardTitle}>Perguntas frequentes</Text>
        </Pressable>
        {open === 'faq' && USER_MANUAL.faq.map(([question, answer]) => (
          <View key={question} style={{ marginTop: 8 }}>
            <Text style={styles.label}>{question}</Text>
            <Text style={styles.memberDetail}>{answer}</Text>
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: open === 'glossary' }} onPress={() => toggle('glossary')}>
          <Text style={styles.cardTitle}>Glossário</Text>
        </Pressable>
        {open === 'glossary' && USER_MANUAL.glossary.map(([term, definition]) => (
          <Text key={term} style={styles.memberDetail}><Text style={styles.label}>{term}: </Text>{definition}</Text>
        ))}
      </View>
    </>
  );
}
