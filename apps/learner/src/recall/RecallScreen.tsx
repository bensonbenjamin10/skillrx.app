import type { RecallCard } from '@skillrx/contracts';
import { space } from '@skillrx/tokens';
import { RECALL_NOTE, Screen, StatePanel, useRecallLayout } from '@skillrx/ui';
import { router, useNavigation } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useOnline } from '../network/useOnline';
import { OFFLINE_TITLE } from '../states/copy';
import { OFFLINE_RATING, waitingRatings } from './copy';
import { current, forgotNext, isDone, progress, summary } from './model';
import { RatingButtons } from './RatingButtons';
import { RecallCardView } from './RecallCardView';
import { RecallDone } from './RecallDone';
import { RecallDoneActions } from './RecallDoneActions';
import { RecallNote } from './RecallNote';
import { RecallStates } from './RecallStates';
import { RecallTopBar } from './RecallTopBar';
import { isToday, useRecall } from './useRecall';
import { useRecallKeys } from './useRecallKeys';

/** About 20 seconds a card (learning.md), for the note beside the card on the web. */
const minutesFor = (cards: number) => Math.max(1, Math.round((cards * 20) / 60));

/** Closing keeps every rating (each is sent, or kept on the device, as it is given), so no exit prompt is needed. */
const close = () => (router.canGoBack() ? router.back() : router.replace('/today'));
/** Back to Today from wherever recall was opened (Today, or the limit sheet over a note). */
const toToday = () => router.dismissTo('/today');
/** The note at the block the card came from; back returns to this card. */
const openNote = (c: RecallCard) => router.push({ pathname: '/topic/[slug]', params: { slug: c.topicSlug, at: c.source.id } });
/**
 * Today's topic after recall, in recall's place, so back from the note is Today. When recall was opened over that same
 * note (the limit sheet), it goes back to it instead: the note is never on the stack twice.
 */
type StackState = { index: number; routes: ReadonlyArray<{ name: string; params?: object }> } | undefined;
function openNext(state: StackState, slug: string) {
  const below = state && state.index > 0 ? state.routes[state.index - 1] : undefined;
  if (below?.name === 'topic/[slug]' && (below.params as { slug?: string } | undefined)?.slug === slug) router.back();
  else router.replace({ pathname: '/topic/[slug]', params: { slug } });
}

/**
 * Daily recall (spine step 10; boards "Recall", "Recall done", "Recall, web"; canon 07 part 7): one card at a time,
 * the answer on a tap, then Forgot / Hard / Got it, with where the doctor is in today's session. Forgotten cards come
 * back at the end, as the server says; the done screen counts what came back and leads to today's topic or Today.
 * Phones pin the buttons under the screen; tablet and web put them under a centred card, and the web adds the keys and
 * a note beside the card. Recall is free: nothing here touches the reading meter.
 */
export function RecallScreen() {
  const { load, waiting, after, reveal, rate, retry, resend } = useRecall();
  const navigation = useNavigation();
  const onNext = useCallback((slug: string) => openNext(navigation.getState() as StackState, slug), [navigation]);
  const layout = useRecallLayout();
  const online = useOnline();
  const wide = layout.layoutClass !== 'phone';
  const run = load.state === 'ready' ? load.run : null;
  const card = run ? current(run) : null;
  const done = run ? isDone(run) : false;
  const at = run && card ? progress(run) : null;
  const finished = useMemo(() => (run && done ? summary(run) : null), [run, done]);
  useRecallKeys(!!card, run?.revealed ?? false, reveal, rate);
  const onOpen = useCallback(() => card && openNote(card), [card]);

  const header = <RecallTopBar at={at} done={done} layoutClass={layout.layoutClass} onClose={close} />;
  const offline = !online && (card || done) ? <StatePanel announce="status" title={OFFLINE_TITLE} body={OFFLINE_RATING} chip={waiting ? waitingRatings(waiting) : undefined} /> : null;

  if (!run || (!card && !done))
    return (
      <Screen kind="recall" header={header}>
        <RecallStates failure={load.state === 'failed' ? load.failure : null} empty={!!run} onRetry={retry} onToday={toToday} />
      </Screen>
    );

  if (finished) {
    // At the limit today's topic would open on a used-up note (the taster is never metered): Back to Today leads.
    const next = after.next && (after.next.taster || !after.atLimit) ? after.next : null;
    const actions = <RecallDoneActions next={next} onNext={onNext} onToday={toToday} />;
    return (
      <Screen kind="recall" header={header} footer={layout.pinnedActions ? actions : undefined}>
        {offline}
        <RecallDone done={finished} cardsInAll={after.cardsInAll} waiting={online ? waiting : 0} wide={wide} focus={run.given.length > 0} onResend={resend} />
        {layout.pinnedActions ? null : <View style={styles.actionsWide}>{actions}</View>}
      </Screen>
    );
  }

  const buttons = <RatingButtons card={card!} revealed={run.revealed} forgot={forgotNext(run, isToday(run))} onReveal={reveal} onRate={rate} />;
  return (
    <Screen kind="recall" header={header} footer={layout.pinnedActions ? buttons : undefined}>
      <View style={[styles.column, wide && styles.columnWide]}>
        {offline}
        <RecallCardView
          key={`${card!.id}:${run.answered}`}
          card={card!}
          revealed={run.revealed}
          wide={wide}
          position={`Card ${at!.at} of ${at!.of}`}
          focus={run.given.length > 0}
          onReveal={reveal}
          onOpenNote={onOpen}
        />
        {layout.pinnedActions ? null : buttons}
        {layout.noteWidth > 0 && at ? (
          <View style={[styles.note, { left: layout.contentWidth + RECALL_NOTE.gap, width: layout.noteWidth }]}>
            <RecallNote cards={at.of} minutes={minutesFor(at.of)} />
          </View>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  column: { gap: 22 },
  columnWide: { gap: space.xl, paddingTop: space.xxl },
  note: { position: 'absolute', top: space.xxl },
  actionsWide: { marginTop: space.xxl },
});
