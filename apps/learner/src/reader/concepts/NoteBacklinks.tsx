import { font, type } from '@skillrx/tokens';
import { StatusStrip, useReaderLayout } from '@skillrx/ui';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';
import { backHead, backRowHead, backRowLine } from './alsoIn';
import { useBacklinks } from './useBacklinks';
import { openNoteAt, useHere } from './wayTo';

/** The grey bars of a row on its way: its head and its line (board LinkStates, "still loading"). */
const SKELETON = [
  [62, 88],
  [54, 80],
  [70, 74],
] as const;
const LOADING_TITLE = 'This note comes up in other places';
/** The web: a row is a link, so Enter (and Space) open it; react-native-web does not for a link with no address. */
const enterKeys = (go: () => void) =>
  (Platform.OS === 'web' ? { onKeyDown: (e: { key: string; preventDefault: () => void }) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), go()) } : {}) as object;

/**
 * "This note comes up in N other places" (boards LinkBackPhone, LinkBackPortrait, LinkBackWeb), over the end of the
 * note: the notes named in a line, then one row per place, "Note › Section" over its words in quotes, with a chevron.
 * A row opens that note at its section, with the way back here. Nothing shows when nothing links here, or offline.
 * The list has no line under it: the end of the note's own line closes it.
 */
export function NoteBacklinks({ topic, title, closed }: { topic: string; title: string; closed: boolean }) {
  const t = useReaderTheme();
  const state = useBacklinks(topic);
  const here = useHere(title);
  // A phone's rows and strip run from margin to margin, into the mark lane; their words start on the note's line (rule 1).
  const lane = useReaderLayout().markLane;
  const edge = { marginLeft: -lane };
  const words = { paddingLeft: lane };
  const head = state.kind === 'ready' ? backHead(state.links) : null;
  // Once today's free reading is used another note would open on the limit: the list waits for tomorrow.
  if (closed || state.kind === 'none' || (state.kind === 'ready' && !head)) return null;
  const heading = <Text accessibilityRole="header" aria-level={2} style={[styles.title, { color: t.ink }]}>{head?.title ?? LOADING_TITLE}</Text>;
  if (state.kind === 'failed') {
    return (
      <View style={styles.section}>
        {heading}
        <View style={edge}>
          <StatusStrip text="Couldn’t load the other places." action={{ label: 'Try again', onPress: state.retry }} colors={{ tint: t.amberTint, dot: t.amber, text: t.amberText }} />
        </View>
      </View>
    );
  }
  return (
    <View style={styles.section} aria-busy={state.kind === 'loading'} aria-label="Where else this note comes up" role="region">
      <View style={styles.head}>
        {heading}
        {head ? <Text style={[styles.sub, { color: t.muted }]}>{head.sub}</Text> : null}
      </View>
      <View style={edge}>
        {state.kind === 'loading'
          ? SKELETON.map(([a, b]) => (
              <View key={a} aria-hidden style={[styles.row, styles.skel, words, { borderTopColor: t.border }]}>
                <View style={[styles.barA, { width: `${a}%`, backgroundColor: t.track }]} />
                <View style={[styles.barB, { width: `${b}%`, backgroundColor: t.track }]} />
              </View>
            ))
          : state.links.places.map((p) => (
              <Pressable
                key={`${p.topic}:${p.block}`}
                accessibilityRole="link"
                accessibilityLabel={`${backRowHead(p)}. ${p.line}`}
                accessibilityHint="Opens that note at its section"
                onPress={() => openNoteAt(p, here)}
                {...enterKeys(() => openNoteAt(p, here))}
                style={({ pressed }) => [styles.row, styles.link, words, { borderTopColor: t.border }, pressed && { backgroundColor: t.panel }]}
              >
                <View style={styles.words}>
                  <Text style={[styles.rowHead, { color: t.ink }]}>{backRowHead(p)}</Text>
                  <Text style={[styles.line, { color: t.secondary }]}>{backRowLine(p.line)}</Text>
                </View>
                <View aria-hidden style={[styles.chev, { borderColor: t.muted }]} />
              </Pressable>
            ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 8 },
  head: { gap: 2 },
  title: { fontFamily: font.heading, fontSize: type.lead.size, lineHeight: 22 },
  sub: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
  row: { borderTopWidth: 1, paddingVertical: 10 },
  link: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10 },
  skel: { gap: 8, paddingVertical: 14 },
  barA: { height: 14, borderRadius: 7 },
  barB: { height: 12, borderRadius: 6 },
  words: { flex: 1, minWidth: 0, gap: 2 },
  rowHead: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: 20 },
  line: { fontFamily: font.ui, fontSize: type.caption.size + 1, lineHeight: 20 },
  // A chevron drawn as a turned corner, in the reader's own grey (night too).
  chev: { width: 8, height: 8, marginRight: 6, borderTopWidth: 1.6, borderRightWidth: 1.6, transform: [{ rotate: '45deg' }] },
});
