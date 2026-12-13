import type { RxSource } from '@skillrx/contracts';
import { font, radius, type } from '@skillrx/tokens';
import { Button, RxMark, announceProps } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { readerButtons, useReaderTheme } from '../theme';
import { ticked, type Turn, type TurnView } from './conversation';
import { RxAnswerBody } from './RxAnswerBody';
import { RxReadingList } from './RxReadingList';
import { RxSources } from './RxSources';

interface Props {
  turn: Turn;
  view: TurnView;
  /** The newest turn: its result is announced, and it alone offers "Try again". */
  last: boolean;
  now: number;
  /** "From your note:" where there is room for it; "From" on a phone. */
  wide: boolean;
  onSource: (s: RxSource) => void;
  onRetry: () => void;
  onReload: () => void;
  onReport: () => void;
}

/**
 * One turn (boards Rx2ReadingPhone, Rx2AnswerPhone, Rx2States): the doctor's question, then Rx reading, its answer
 * with its sources, or the one honest line for why there is none. Rx never guesses: what the note does not give is said.
 */
export function RxTurn({ turn, view, last, now, wide, onSource, onRetry, onReload, onReport }: Props) {
  const t = useReaderTheme();
  const from = wide ? 'From your note:' : 'From';
  const a = turn.ask;
  const say = (text: string) => <Text style={[styles.say, { color: t.secondary }]}>{text}</Text>;
  const quiet = (text: string) => <Text style={[styles.quiet, { color: t.muted }]}>{text}</Text>;
  const act = (label: string, onPress: () => void) => <Button variant="secondary" size="md" label={label} onPress={onPress} colors={readerButtons(t)} style={styles.act} />;
  let body: ReactNode;
  if (view === 'reading') body = <RxReadingList reading={a?.reading ?? []} done={ticked(a?.reading.length ?? 0, now - turn.startedAt)} />;
  else if (view === 'answer' && a?.answer)
    body = (
      <>
        <RxAnswerBody answer={a.answer} numbers />
        <RxSources label={from} sources={a.answer.sources} onGo={onSource} />
        {a.reported ? quiet('Reported. Thank you.') : <Button variant="link" label="Report" accessibilityLabel="Report this answer" onPress={onReport} colors={readerButtons(t)} style={styles.report} />}
      </>
    );
  else if (view === 'notInNote' && a?.notInNote)
    body = (
      <>
        {say(a.notInNote.says ? `${a.notInNote.missing} ${a.notInNote.says}` : a.notInNote.missing)}
        <RxSources label={from} sources={a.notInNote.sources} onGo={onSource} />
      </>
    );
  else if (view === 'changed')
    body = (
      <>
        {say(a?.answer ? 'This note was updated since I answered, so I can’t mark the lines any more.' : 'This note was updated while I was reading it.')}
        {a?.answer ? <RxAnswerBody answer={a.answer} numbers={false} /> : null}
        {last ? act('Ask again on the new note', onReload) : null}
      </>
    );
  else if (view === 'limit')
    body = (
      <>
        {say('That’s your 30 Rx answers for today. More tomorrow.')}
        {quiet('What you typed is kept.')}
      </>
    );
  else if (view === 'gone') body = say('That line isn’t in the note any more. Select a line and ask again.');
  else
    body = (
      <>
        {say('Rx is busy. Try again in a minute.')}
        {quiet('What you typed is kept.')}
        {last ? act('Try again', onRetry) : null}
      </>
    );
  return (
    <View style={styles.turn}>
      <View style={[styles.asked, { backgroundColor: t.ink }]}>
        <Text style={[styles.question, { color: t.page }]}>{turn.question}</Text>
      </View>
      <View style={styles.rx}>
        <RxMark size={28} state={view === 'reading' ? 'reading' : 'idle'} tint={t.teal} onTint={t.onAccent} />
        <View style={styles.body} {...(last ? announceProps('status', Platform.OS === 'web') : null)}>
          {body}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  turn: { gap: 14 },
  asked: { alignSelf: 'flex-end', maxWidth: '84%', paddingVertical: 10, paddingHorizontal: 14, borderRadius: radius.card, borderBottomRightRadius: 4 },
  question: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: 22 },
  rx: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  body: { flex: 1, minWidth: 0, gap: 10 },
  say: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: 22 },
  quiet: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: 19 },
  act: { alignSelf: 'flex-start' },
  report: { alignSelf: 'flex-start', marginLeft: -8, marginTop: -6 },
});
