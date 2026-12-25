import { font, type } from '@skillrx/tokens';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { FootBlock } from './FootBlock';
import { ThemedButton } from './ThemedButton';
import { ThemedLink } from './ThemedLink';
import { useReaderTheme } from './theme';
import type { NoteEnding } from './useNoteEnd';

/**
 * What comes after the note (board ReaderPhoneEnd): the next one by name with its minutes, "Read next" and "Done for
 * now". After a doctor's first note ever it leads to the first win instead (spine step 9). Until the finish is saved,
 * and when Today offers nothing more, only the way to Today.
 */
export function NextUp({ ending: { finish, first, next, leave } }: { ending: NoteEnding }) {
  const t = useReaderTheme();
  const done = finish.state === 'done';
  return (
    <FootBlock tint={t.panel} label="What’s next" minHeight={done && !first && !next ? undefined : 150}>
      {done && first ? (
        <>
          <Text style={[styles.line, { color: t.secondary }]}>Your first note</Text>
          <Text accessibilityRole="header" style={[styles.title, { color: t.ink }]}>See what you’ve done, and pick a time to read</Text>
          <View style={styles.row}><ThemedButton label="Continue" onPress={leave} /></View>
        </>
      ) : done && next ? (
        <>
          <Text style={[styles.line, { color: t.secondary }]}>{next.line}</Text>
          <Text accessibilityRole="header" style={[styles.title, { color: t.ink }]}>{next.topic.title}</Text>
          <View style={styles.row}>
            <ThemedButton label="Read next" onPress={() => router.replace({ pathname: '/topic/[slug]', params: { slug: next.topic.slug } })} />
            <Text style={[styles.minutes, { color: t.secondary }]}>{`${next.topic.minutes} min`}</Text>
            <ThemedLink label="Done for now" strong onPress={leave} />
          </View>
        </>
      ) : (
        <ThemedLink label="Back to Today" strong onPress={leave} />
      )}
    </FootBlock>
  );
}

const styles = StyleSheet.create({
  line: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  title: { marginTop: 2, marginBottom: 12, fontFamily: font.headingBold, fontSize: type.paneTitle.size, lineHeight: type.paneTitle.line, letterSpacing: -0.4 },
  row: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', columnGap: 16 },
  minutes: { flexGrow: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
});
