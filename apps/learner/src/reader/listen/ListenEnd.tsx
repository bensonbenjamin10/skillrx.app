import type { WatchLaterItem } from '@skillrx/contracts';
import { font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { Button, ButtonRow, useReaderLayout } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { readerButtons, useReaderTheme } from '../theme';
import { finishFailedLine, type FinishState } from '../useFinish';
import { endLine, limitLine, type ListenEnding } from './endCopy';
import { RxSays } from './RxSays';
import { WatchLaterList } from './WatchLaterList';


interface Props {
  ending: ListenEnding;
  onToday: () => void;
  /** The end: Finish topic (listening to the end proves reading, R1-25 P5). The limit: See plans. */
  onPrimary: () => void;
  /** Puts the card away; the doctor reads on (review L8). */
  onClose: () => void;
  /** The end: Finish topic as it goes (a failure says so and offers Try again; review M6). */
  finish?: FinishState;
  /** The end: the topic was finished before, so the one way on is Back to Today (as the note's own end). */
  finishedBefore?: boolean;
  /** The end: what waits in Watch later in this note (R1-163); each opens its place. */
  watchLater?: readonly WatchLaterItem[];
  onOpen?: (block: string) => void;
}

/**
 * Where Listen ends (board ListenStates2 "End of the note", ListenCheckStates "Free reading used"): at the note's end,
 * "That's the note" with the minutes listened and the checks right, the note's Watch later, Back to Today | Finish topic; at today's limit,
 * Rx's line on a light card that the voice stopped, Back to Today | See plans. It stands where the player was, until
 * the doctor closes it.
 */
export function ListenEnd({ ending, onToday, onPrimary, onClose, finish, finishedBefore, watchLater = [], onOpen = () => {} }: Props) {
  const t = useReaderTheme();
  const { layoutClass, contentWidth, marginLeft } = useReaderLayout();
  const wide = layoutClass !== 'phone';
  const colors = readerButtons(t);
  const failed = finish?.state === 'failed';
  const end = ending.kind === 'end';
  const onlyToday = end && finishedBefore && !failed;
  return (
    <View style={[styles.slot, wide ? { alignItems: 'flex-start', paddingHorizontal: 0, marginLeft } : null]}>
      <View accessibilityRole="summary" style={[styles.card, { backgroundColor: t.surface, borderColor: t.border }, wide ? { width: contentWidth } : null]}>
        <View style={styles.head}>
          {end ? (
            <View style={styles.words}>
              <Text accessibilityRole="header" style={[styles.title, { color: t.ink }]}>That’s the note</Text>
              <Text style={[styles.line, { color: t.muted }]}>{endLine(ending)}</Text>
            </View>
          ) : (
            <View style={styles.words}>
              <RxSays line={limitLine(ending.word)} tone="light" />
            </View>
          )}
          <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} style={styles.close}>
            <Text style={[styles.x, { color: t.muted }]}>✕</Text>
          </Pressable>
        </View>
        {end ? <WatchLaterList items={watchLater} onOpen={onOpen} /> : null}
        {end && failed ? <Text style={[styles.line, { color: t.ink }]}>{finishFailedLine(finish.offline)}</Text> : null}
        <ButtonRow>
          {onlyToday ? null : <Button label="Back to Today" variant="secondary" colors={colors} onPress={onToday} />}
          <Button label={!end ? 'See plans' : failed ? 'Try again' : onlyToday ? 'Back to Today' : 'Finish topic'} busy={end && finish?.state === 'sending'} colors={colors} onPress={onPrimary} />
        </ButtonRow>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  slot: { padding: space.md },
  card: { padding: space.lg, gap: space.md, borderWidth: 1, borderRadius: radius.xl },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm },
  words: { flex: 1, minWidth: 0, gap: space.xs },
  close: { minWidth: touchTarget, minHeight: touchTarget, marginTop: -space.md, marginRight: -space.md, alignItems: 'center', justifyContent: 'center' },
  x: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line },
  line: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
});
