import { font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { useReaderLayout } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';
import { LISTEN_CHROME } from './chrome';
import { HeadphonesIcon } from './HeadphonesIcon';

interface Props {
  section: string;
  /** "6 min left" from the place to the note's end, once the note's recording is read (UX U11); null: not known. */
  left: string | null;
  onResume: () => void;
  onDismiss: () => void;
  /** In the reader's pill slot over the foot, where the doctor lands part way down the note (UX U3). */
  floating?: boolean;
}

/**
 * "Resume listening" (board ListenStates2, E1: "The work-up, step by step · 6 min left"): where listening stopped part
 * way, from the server's listen place (R1-25 P5), on any device. At the note's top, and floating over the foot when the
 * note opens further down, so she sees it where she lands (UX U3). A tap listens on from that sentence; ✕ puts it away
 * for this visit.
 */
export function ResumeListening({ section, left, onResume, onDismiss, floating = false }: Props) {
  const t = useReaderTheme();
  const { contentWidth } = useReaderLayout();
  return (
    <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.border }, floating ? [LISTEN_CHROME.shadow, { width: contentWidth, shadowColor: t.floatShadow }] : null]}>
      <Pressable accessibilityRole="button" accessibilityLabel={`Resume listening from ${section}`} onPress={onResume} style={styles.main}>
        <HeadphonesIcon color={t.tealText} />
        <View style={styles.words}>
          <Text style={[styles.title, { color: t.ink }]}>Resume listening</Text>
          <Text numberOfLines={1} style={[styles.sub, { color: t.muted }]}>{left ? `${section} · ${left}` : section}</Text>
        </View>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Not now" onPress={onDismiss} style={styles.close}>
        <Text style={[styles.title, { color: t.muted }]}>✕</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', paddingLeft: space.lg, borderWidth: 1, borderRadius: radius.md },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: touchTarget, paddingVertical: space.md },
  words: { flex: 1, minWidth: 0 },
  title: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
  sub: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
  close: { minWidth: touchTarget, minHeight: touchTarget, alignItems: 'center', justifyContent: 'center' },
});
