import { font, space, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { NoteBacklinks } from './concepts/NoteBacklinks';
import { endHeading, missedLine, missedLink } from './noteEnd';
import { NextUp } from './NextUp';
import { ThemedLink } from './ThemedLink';
import { useReaderTheme } from './theme';
import type { NoteEnding } from './useNoteEnd';

interface Props {
  ending: NoteEnding;
  /** Her way back to a check she missed; null when none is marked in the note. */
  onMissed: (() => void) | null;
  note: { slug: string; title: string; closed: boolean };
}

/**
 * The end of the note (boards ReaderPhoneEnd, StateFinishFailed; ADR-0035 §4). Reading to it finishes the note: it then
 * says how her checks went, when the missed ones come back and the way to them, over what comes next. A finish that
 * could not be sent says so with Try again. Reached without reading, it offers Mark as read. Over it, the other notes
 * that link here (`NoteBacklinks`).
 */
export function NoteEnd({ ending, onMissed, note }: Props) {
  const t = useReaderTheme();
  const { finish, asks, before, checked, record } = ending;
  const done = finish.state === 'done' ? finish.result.summary : null;
  const missed = done ? done.checksAnswered - done.checksRight : 0;
  const failed = finish.state === 'failed';
  const line = failed ? (finish.offline ? 'Your answers are kept on this device. Try again when you’re online.' : 'Your place and answers are safe.') : done ? missedLine(missed, checked) : null;
  return (
    <View style={styles.wrap}>
      <NoteBacklinks topic={note.slug} title={note.title} closed={note.closed} />
      <View>
        <View style={[styles.end, { borderTopColor: t.track }]} accessibilityLiveRegion="polite">
          <Text accessibilityRole="header" style={[styles.title, { color: t.ink }]}>{failed ? 'Couldn’t save that you finished' : done ? endHeading(done) : before ? 'Read' : 'That’s the note'}</Text>
          {line ? <Text style={[styles.line, { color: t.secondary }]}>{line}</Text> : null}
          {failed ? <ThemedLink label="Try again" onPress={() => void record()} /> : null}
          {finish.state === 'idle' && asks ? <ThemedLink label="Mark as read" onPress={() => void record()} /> : null}
          {done && missed > 0 && onMissed ? <ThemedLink label={missedLink(missed)} onPress={onMissed} /> : null}
        </View>
        <NextUp ending={ending} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Where else this note comes up stands over the end (boards LinkBack*), a step below the note's last words.
  wrap: { marginTop: space.md, gap: space.xl },
  // Its height is the finished end's, so what comes next does not move as the finish is saved.
  end: { minHeight: 104, paddingTop: space.lg, paddingBottom: space.md, borderTopWidth: 1 },
  title: { fontFamily: font.heading, fontSize: type.headline.size, lineHeight: type.headline.line },
  line: { marginTop: 3, fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line },
});
