import type { RxSource } from '@skillrx/contracts';
import { font, type } from '@skillrx/tokens';
import { Button, RxMark } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { readerButtons, readerQuietButtons, useReaderTheme } from '../theme';
import { SAYS, ticked, type Turn, type TurnView } from './conversation';
import { RxActIcon } from './RxActIcon';
import { RxAnswerBody, type AnswerMedia } from './RxAnswerBody';
import { RxReadingList } from './RxReadingList';
import { RxSaid } from './RxSaid';
import { RxSources } from './RxSources';

interface Props {
  turn: Turn;
  view: TurnView;
  /** The newest turn: it alone offers "Try again" (its result is announced by the header's line). */
  last: boolean;
  now: number;
  /** "From your note:" where there is room for it; "From" on a phone. */
  wide: boolean;
  /** The numbers of this answer's marks that can be drawn in the note as it is shown. */
  marks: readonly number[];
  /** This answer's picture label or video part, and how it is shown here. */
  media: AnswerMedia;
  /** "Show me", or a tapped number (`n`): Rx shows its marks in the note. */
  onShow: (n?: number) => void;
  /** "Check me": the question of the note this answer offers; absent when there is none the doctor can be asked now. */
  onCheck?: () => void;
  onSource: (s: RxSource) => void;
  onRetry: () => void;
  onReload: () => void;
  onReport: () => void;
}

/**
 * One turn (boards Rx2ReadingPhone, Rx2AnswerPhone, Rx2States): the doctor's question, then Rx reading, its answer
 * with its sources, "Show me" (when it marked lines of the note, or points at its picture or video) and "Check me"
 * (when the note has a question on the line), or the one honest line for why there is none. Rx never guesses: what the note does not give is said.
 */
export function RxTurn({ turn, view, last, now, wide, marks, media, onShow, onCheck, onSource, onRetry, onReload, onReport }: Props) {
  const t = useReaderTheme();
  const from = wide ? 'From your note:' : 'From';
  const a = turn.ask;
  const say = (text: string) => <Text style={[styles.say, { color: t.secondary }]}>{text}</Text>;
  const quiet = (text: string) => <Text style={[styles.quiet, { color: t.muted }]}>{text}</Text>;
  const act = (label: string, onPress: () => void) => <Button variant="secondary" size="md" label={label} onPress={onPress} colors={readerQuietButtons(t)} style={styles.act} />;
  const quietColors = readerQuietButtons(t);
  const shows = marks.length > 0 || !!media.step;
  // Two actions share the line at equal width; one alone is as wide as its words.
  const both = shows && !!onCheck;
  let body: ReactNode;
  if (view === 'reading') body = <RxReadingList reading={a?.reading ?? []} done={ticked(a?.reading.length ?? 0, now - turn.startedAt)} />;
  else if (view === 'answer' && a?.answer)
    body = (
      <>
        <RxAnswerBody answer={a.answer} numbers onNumber={(n) => (marks.includes(n) ? () => onShow(n) : undefined)} media={media} />
        <RxSources label={from} sources={a.answer.sources} onGo={onSource} />
        {shows || onCheck ? (
          <View style={styles.acts}>
            {shows ? <Button variant="secondary" size="md" label="Show me" icon={<RxActIcon kind="eye" tint={t.ink} />} accessibilityHint="Rx shows where this is in your note, one place at a time." onPress={() => onShow()} colors={quietColors} style={both ? styles.half : styles.act} /> : null}
            {onCheck ? <Button variant="secondary" size="md" label="Check me" icon={<RxActIcon kind="question" tint={t.ink} />} accessibilityHint="A question from your note on this line." onPress={onCheck} colors={quietColors} style={both ? styles.half : styles.act} /> : null}
          </View>
        ) : null}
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
        {say(a?.answer ? SAYS.changed : SAYS.changedUnread)}
        {a?.answer ? <RxAnswerBody answer={a.answer} numbers={false} /> : null}
        {last ? act('Ask again on the new note', onReload) : null}
      </>
    );
  else if (view === 'limit')
    body = (
      <>
        {say(SAYS.limit)}
        {quiet('What you typed is kept.')}
      </>
    );
  else if (view === 'gone') body = say(SAYS.gone);
  else
    body = (
      <>
        {say(SAYS.busy)}
        {quiet('What you typed is kept.')}
        {last ? act('Try again', onRetry) : null}
      </>
    );
  return (
    <View style={styles.turn}>
      <RxSaid text={turn.question} />
      <View style={styles.rx}>
        <RxMark size={28} state={view === 'reading' ? 'reading' : 'idle'} tint={t.teal} onTint={t.onAccent} />
        <View style={styles.body}>{body}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  turn: { gap: 14 },
  rx: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  body: { flex: 1, minWidth: 0, gap: 10 },
  say: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: 22 },
  quiet: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: 19 },
  act: { alignSelf: 'flex-start' },
  acts: { flexDirection: 'row', gap: 8 },
  half: { flex: 1 },
  report: { alignSelf: 'flex-start', marginLeft: -8, marginTop: -6 },
});
