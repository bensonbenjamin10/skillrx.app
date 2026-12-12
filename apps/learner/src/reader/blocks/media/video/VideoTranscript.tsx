import { font, touchTarget, type } from '@skillrx/tokens';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../../../theme';
import type { TranscriptState } from './useTranscript';

/**
 * "Read the transcript" under a video (boards "Reader with media: video", tablet and web; offline): opens the
 * transcript in place, in the note's column, and closes it again. A YouTube video opens the same panel from its meta
 * line, so it shows only the panel (`link` false).
 */
export function VideoTranscript({ state, toggle, inset, link = true }: { state: TranscriptState; toggle: () => void; inset: number; link?: boolean }) {
  const t = useReaderTheme();
  const open = state.status === 'open' || state.status === 'loading';
  // The button shows under our own videos always; under a YouTube video (opened from its meta line) once it is in use.
  return (
    <View style={{ paddingHorizontal: inset }}>
      {link || state.status !== 'closed' ? (
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={toggle} style={styles.link}>
          <Text style={[styles.linkText, { color: t.tealText }]}>{open ? 'Hide the transcript' : 'Read the transcript'}</Text>
        </Pressable>
      ) : null}
      {state.status === 'loading' ? <ActivityIndicator color={t.teal} style={styles.wait} accessibilityLabel="Opening the transcript" /> : null}
      {state.status === 'open' ? (
        <View style={[styles.panel, { backgroundColor: t.surface, borderColor: t.border }]}>
          <Text selectable style={[styles.text, { color: t.ink }]}>{state.text}</Text>
        </View>
      ) : null}
      {state.status === 'failed' ? (
        <Text accessibilityRole="alert" style={[styles.text, { color: t.muted }]}>
          {state.offline ? 'The transcript opens when you’re online.' : 'Couldn’t open the transcript. Tap Read the transcript to try again.'}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  link: { minHeight: touchTarget, justifyContent: 'center', alignSelf: 'flex-start' },
  linkText: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
  wait: { alignSelf: 'flex-start', marginVertical: 8 },
  panel: { borderWidth: 1, borderRadius: 12, padding: 14 },
  text: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: 22 },
});
