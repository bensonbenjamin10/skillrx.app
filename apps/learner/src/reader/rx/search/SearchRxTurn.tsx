import type { RxSource } from '@skillrx/contracts';
import { font, type } from '@skillrx/tokens';
import { Button, RxMark } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { readerButtons, readerQuietButtons, useReaderTheme } from '../../theme';
import { SAYS, ticked, type Turn } from '../conversation';
import { RxAnswerBody } from '../RxAnswerBody';
import { RxReadingList } from '../RxReadingList';
import { RxSaid } from '../RxSaid';
import { SEARCH_RX, type SearchView } from './searchThread';
import { SourceGroups } from './SourceGroups';

interface Props {
  turn: Turn;
  view: SearchView;
  /** Search's short answer: it carries the label "From your search" (rule 7). */
  first: boolean;
  /** The newest turn: it alone offers "Try again". */
  last: boolean;
  now: number;
  onSource: (s: RxSource) => void;
  onRetry: () => void;
  onReport: () => void;
}

/**
 * One turn of Ask Rx opened from Search (boards AskSearchAnswer*, AskSearchStates): her words, then Rx reading her
 * notes, its answer with its sources grouped by note, or the one honest line for why there is none. With no note open
 * there is nothing to light: no numbers, no "Show me", no "Check me" (rule 12).
 */
export function SearchRxTurn({ turn, view, first, last, now, onSource, onRetry, onReport }: Props) {
  const t = useReaderTheme();
  const a = turn.ask;
  const say = (text: string) => <Text style={[styles.say, { color: t.secondary }]}>{text}</Text>;
  const quiet = (text: string) => <Text style={[styles.quiet, { color: t.muted }]}>{text}</Text>;
  let body: ReactNode;
  if (view === 'reading') body = <RxReadingList notes reading={a?.reading ?? []} done={ticked(a?.reading.length ?? 0, now - turn.startedAt)} />;
  else if (view === 'answer' && a?.answer)
    body = (
      <>
        <RxAnswerBody answer={a.answer} numbers={false} />
        <SourceGroups sources={a.answer.sources} onGo={onSource} />
        {a.reported ? quiet('Reported. Thank you.') : <Button variant="link" label="Report" accessibilityLabel="Report this answer" onPress={onReport} colors={readerButtons(t)} style={styles.report} />}
      </>
    );
  else if (view === 'notInNote' && a?.notInNote)
    body = (
      <>
        {say(a.notInNote.says ? `${a.notInNote.missing} ${a.notInNote.says}` : a.notInNote.missing)}
        <SourceGroups sources={a.notInNote.sources} onGo={onSource} />
      </>
    );
  else if (view === 'limit')
    body = (
      <>
        {say(SAYS.limit)}
        {quiet('What you typed is kept.')}
      </>
    );
  else
    body = (
      <>
        {say(SAYS.busy)}
        {quiet('What you typed is kept.')}
        {last ? <Button variant="secondary" size="md" label="Try again" onPress={onRetry} colors={readerQuietButtons(t)} style={styles.act} /> : null}
      </>
    );
  return (
    <View style={styles.turn}>
      <RxSaid text={turn.question} />
      <View style={styles.rx}>
        <RxMark size={28} state={view === 'reading' ? 'reading' : 'idle'} tint={t.teal} onTint={t.onAccent} />
        <View style={styles.body}>
          {first ? <Text style={[styles.from, { color: t.muted }]}>{SEARCH_RX.from}</Text> : null}
          {body}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  turn: { gap: 14 },
  rx: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  body: { flex: 1, minWidth: 0, gap: 10 },
  from: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: 17 },
  say: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: 22 },
  quiet: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: 19 },
  act: { alignSelf: 'flex-start' },
  // "Report" sits at least 16 below the last chips (rule 15): the body's 10 gap and 6 more.
  report: { alignSelf: 'flex-start', marginLeft: -8, marginTop: 0 },
});
