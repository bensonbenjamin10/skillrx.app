import { font, space, type } from '@skillrx/tokens';
import { Button, useReaderLayout } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { readerButtons, useReaderTheme } from './theme';
import { NoteBacklinks } from './concepts/NoteBacklinks';
import type { FinishState } from './useFinish';

/**
 * The end of the note: Finish tells Rx the topic is done (then the first win, or Today). A failed send says so and
 * offers Try again; the doctor's place and answers are already saved. The action is the column's full width. On a
 * phone the dividing line and the button run from margin to margin, into the mark lane; only the words start on the
 * note's line (board ReaderLayout, rule 1). Over it, the other notes that link here (`NoteBacklinks`).
 */
export function NoteEnd({ finish, finishedBefore, onFinish, note }: { finish: FinishState; finishedBefore: boolean; onFinish: () => void; note: { slug: string; title: string; closed: boolean } }) {
  const t = useReaderTheme();
  const failed = finish.state === 'failed';
  const lane = useReaderLayout().markLane;
  return (
    <View style={styles.wrap}>
      <NoteBacklinks topic={note.slug} title={note.title} closed={note.closed} />
      <View style={[styles.end, { borderTopColor: t.border, marginLeft: -lane }]}>
        <Text style={[styles.text, { color: t.muted, paddingLeft: lane }]}>
          {failed
            ? finish.offline
              ? "Couldn’t reach SkillRx to mark this topic done. Check your connection and try again. Nothing you’ve done is lost."
              : "Couldn’t mark this topic done. Your place and answers are saved."
            : "That’s the note. Your place and answers are saved on every device you use."}
        </Text>
        <Button
          label={failed ? 'Try again' : finishedBefore ? 'Back to Today' : 'Finish topic'}
          busy={finish.state === 'sending'}
          onPress={onFinish}
          colors={readerButtons(t)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Where else this note comes up stands over the end (boards LinkBack*), a step below the note's last words.
  wrap: { marginTop: space.xl, gap: space.xl },
  end: { paddingTop: space.xl, borderTopWidth: 1, gap: space.md },
  text: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
});
