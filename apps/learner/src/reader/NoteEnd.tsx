import { font, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { readerButtons, useReaderTheme } from './theme';
import type { FinishState } from './useFinish';

/**
 * The end of the note: Finish tells Rx the topic is done (then the first win, or Today). A failed send says so and
 * offers Try again; the doctor's place and answers are already saved. The action is the column's full width.
 */
export function NoteEnd({ finish, finishedBefore, onFinish }: { finish: FinishState; finishedBefore: boolean; onFinish: () => void }) {
  const t = useReaderTheme();
  const failed = finish.state === 'failed';
  return (
    <View style={[styles.end, { borderTopColor: t.border }]}>
      <Text style={[styles.text, { color: t.muted }]}>
        {failed
          ? finish.offline
            ? "Couldn't reach SkillRx to mark this topic done. Check your connection and try again. Nothing you've done is lost."
            : "Couldn't mark this topic done. Your place and answers are saved."
          : "That's the note. Your place and answers are saved on every device you use."}
      </Text>
      <Button
        label={failed ? 'Try again' : finishedBefore ? 'Back to Today' : 'Finish topic'}
        busy={finish.state === 'sending'}
        onPress={onFinish}
        colors={readerButtons(t)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  end: { marginTop: space.xl, paddingTop: space.xl, borderTopWidth: 1, gap: space.md },
  text: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
});
