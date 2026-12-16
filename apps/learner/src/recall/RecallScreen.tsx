import type { RecallCard } from '@skillrx/contracts';
import { space } from '@skillrx/tokens';
import { RECALL_NOTE, Screen, StatePanel, Toast, useFormTop, useRecallLayout } from '@skillrx/ui';
import { router, useNavigation } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useOnline } from '../network/useOnline';
import { leaveFlash } from '../states/flash';
import { OFFLINE_TITLE } from '../states/copy';
import { CardMenu } from './CardMenu';
import { closedLine, OFFLINE_RATING, waitingRatings } from './copy';
import { useKeyboardUsed } from './keyboard';
import { current, forgotNext, isDone, progress, ratedCards, summary } from './model';
import { RatingButtons } from './RatingButtons';
import { RecallCardView } from './RecallCardView';
import { RecallDone } from './RecallDone';
import { RecallDoneActions } from './RecallDoneActions';
import { RecallEmpty } from './RecallEmpty';
import { RecallSource } from './RecallSource';
import { RecallStates } from './RecallStates';
import { RecallTopBar } from './RecallTopBar';
import { RxAnswerField } from './RxAnswerField';
import { RxSlips } from './RxSlips';
import { hasVerdict, RxVerdict } from './RxVerdict';
import { RxWhy } from './RxWhy';
import { useCardMenu } from './useCardMenu';
import { useCardSource } from './useCardSource';
import { CardInk } from './CardInk';
import { useCardInk } from './useCardInk';
import { PEN_ON } from '../reader/ink/flag';
import { isToday, useRecall } from './useRecall';
import { useRecallKeys } from './useRecallKeys';
import { useRx } from './useRx';
import { useSessionRx } from './useSessionRx';
import { CONCEPT_AT } from '../reader/model';

/** Back to Today from wherever recall was opened (Today, or the limit sheet over a note). */
const toToday = () => router.dismissTo('/today');
/** The note at the block the card came from. Recall stays under it, so back returns to this card as it was left. */
/** A concept's card opens where its concept is taught (its source id is the concept's slug, which may equal another id). */
const openNote = (c: RecallCard) => router.push({ pathname: '/topic/[slug]', params: { slug: c.topicSlug, at: c.concept ? `${CONCEPT_AT}${c.concept}` : c.source.id } });
/** A block Rx says to re-read after recall (board RecallDone2). */
const openBlock = (r: { topicSlug: string; blockId: string }) => router.push({ pathname: '/topic/[slug]', params: { slug: r.topicSlug, at: r.blockId } });
/**
 * Today's topic after recall, in recall's place, so back from the note is Today. When recall was opened over that same
 * note (the limit sheet), it goes back to it instead: the note is never on the stack twice.
 */
type StackState = { index: number; routes: ReadonlyArray<{ name: string; params?: object }> } | undefined;
/** Recall closes back onto Today (Today's Start, or a fresh Today when nothing is below): only there is "3 rated" said. */
function closesOntoToday(state: StackState): boolean {
  if (!state || state.index === 0) return true;
  return state.routes[state.index - 1]?.name === 'today';
}
function openNext(state: StackState, slug: string) {
  const below = state && state.index > 0 ? state.routes[state.index - 1] : undefined;
  if (below?.name === 'topic/[slug]' && (below.params as { slug?: string } | undefined)?.slug === slug) router.back();
  else router.replace({ pathname: '/topic/[slug]', params: { slug } });
}

/**
 * Daily recall (spine step 10; boards "Recall", "Recall, tablet", "Recall, web", "Recall done", revision 2; canon 07
 * part 7): one card at a time, the question side first, the answer on a tap or "Show answer", then Forgot / Hard /
 * Got it. The bar counts the cards rated; a forgotten card comes back at the end and the count says so ("7 of 7 · 1
 * came back"). The ⋯ menu sets a card aside or reports it. Closing needs no confirm (every rating is already kept):
 * Today says how many were rated. Phones pin the buttons under the screen; a wide tablet puts the note's source block
 * beside the card; the web adds a note beside the card and, once a keyboard is used, the keys. Recall is free.
 */
export function RecallScreen() {
  const { load, waiting, after, reveal, rate, setAside, takeBack, retry, resend } = useRecall();
  const menu = useCardMenu(setAside, takeBack);
  const navigation = useNavigation();
  const onNext = useCallback((slug: string) => openNext(navigation.getState() as StackState, slug), [navigation]);
  const layout = useRecallLayout();
  const online = useOnline();
  const keys = useKeyboardUsed();
  const wide = layout.layoutClass !== 'phone';
  // A tablet has height to spare: the card starts lower (as a form does), with its buttons right under it, so the
  // screen is balanced without centring (a centred card would jump up as its answer opens).
  const formTop = useFormTop();
  const lower = layout.layoutClass === 'tablet' ? { paddingTop: formTop } : null;
  const split = layout.sourceWidth > 0;
  const run = load.state === 'ready' ? load.run : null;
  const card = run ? current(run) : null;
  const done = run ? isDone(run) : false;
  const at = run && card ? progress(run) : null;
  const finished = useMemo(() => (run && done ? summary(run) : null), [run, done]);
  // The note's source block beside the card: in the wide tablet's split, and in the web's side column.
  const side = layout.noteWidth > 0;
  // With the pen (R1-173) the source block is read at every size: the card's back shows her ink on it.
  const source = useCardSource(card, split || side || PEN_ON);
  const turnKey = run && card ? `${card.id}:${run.answered}:${run.aside.length}` : '';
  // Her ink on the card's source block (R1-173): read once per topic as the card shows, decided at the reveal (review M3).
  const ink = useCardInk(PEN_ON && card ? card.topicSlug : null, source, turnKey, run?.revealed ?? false);
  const rx = useRx(run, card, turnKey, reveal);
  // Rx's slips are read once every rating has reached the server (and again when the line empties after being offline).
  const slips = useSessionRx(run?.sessionId ?? null, done && waiting === 0);
  // Every way of showing the answer (the card, Space, the buttons) goes through Rx, so a check on its way is dropped.
  useRecallKeys(!!card, run?.revealed ?? false, rx.show, rate);
  const onOpen = useCallback(() => card && openNote(card), [card]);
  const rated = run ? ratedCards(run) : 0;
  const onClose = useCallback(() => {
    // Every rating is already sent or kept on the device: no prompt. Today says how many cards were rated, once; closed
    // back onto a note (recall opened from the limit sheet) nothing is said: the note is not where the rest wait.
    if (rated > 0 && !done && closesOntoToday(navigation.getState() as StackState)) leaveFlash(closedLine(rated));
    if (router.canGoBack()) router.back();
    else router.replace('/today');
  }, [rated, done, navigation]);
  // The rating buttons' height on a wide tablet, where they sit at the foot of the card's column: the toast sits above.
  const [actionsHeight, setActionsHeight] = useState(0);

  const header = <RecallTopBar at={at} done={done} layoutClass={layout.layoutClass} bar={layout.bar} keys={keys} onClose={onClose} onMenu={card ? () => menu.setOpen(true) : null} />;
  const overlay = <Toast text={menu.toast?.text ?? null} action={menu.toast?.action} onDone={menu.hideToast} />;
  const offline = !online && (card || done) ? <StatePanel announce="status" title={OFFLINE_TITLE} body={OFFLINE_RATING} chip={waiting ? waitingRatings(waiting) : undefined} /> : null;

  // Nothing due, or today's session already finished before this visit: a real empty state, not the done screen again.
  const revisit = !!run && done && run.given.length === 0;
  if (run && ((!card && !done) || revisit)) {
    const back = <RecallDoneActions next={null} onNext={onNext} onToday={toToday} />;
    return (
      <Screen kind="recall" header={<RecallTopBar at={null} done={false} noBar layoutClass={layout.layoutClass} bar={layout.bar} keys={false} onClose={onClose} onMenu={null} />} footer={layout.pinnedActions ? back : undefined}>
        <View style={lower}>
          <RecallEmpty ratedToday={revisit ? rated : 0} wide={wide} />
          {layout.pinnedActions ? null : <View style={styles.actionsWide}>{back}</View>}
        </View>
      </Screen>
    );
  }
  if (!run || (!card && !done))
    return (
      <Screen kind="recall" header={<RecallTopBar at={null} done={false} noBar layoutClass={layout.layoutClass} bar={layout.bar} keys={false} onClose={onClose} onMenu={null} />}>
        <RecallStates failure={load.state === 'failed' ? load.failure : null} onRetry={retry} onToday={toToday} />
      </Screen>
    );

  if (finished) {
    // At the limit today's topic would open on a used-up note (the taster is never metered): Back to Today leads.
    const next = after.next && (after.next.taster || !after.atLimit) ? after.next : null;
    const actions = <RecallDoneActions next={next} onNext={onNext} onToday={toToday} />;
    return (
      <Screen kind="recall" header={header} overlay={overlay} footer={layout.pinnedActions ? actions : undefined}>
        <View style={lower}>
          {offline}
          <RecallDone done={finished} cardsInAll={after.cardsInAll} waiting={online ? waiting : 0} wide={wide} focus={run.given.length > 0} onResend={resend} slips={slips ? <RxSlips rx={slips} onOpen={openBlock} /> : null} />
          {layout.pinnedActions ? null : <View style={styles.actionsWide}>{actions}</View>}
        </View>
      </Screen>
    );
  }

  const checking = rx.turn.phase === 'checking';
  const rxButtons = { draft: rx.turn.draft.trim().length > 0, checking, both: !!rx.angle, onCheck: () => void rx.check(), onShow: rx.show, suggested: rx.turn.check?.suggested ?? null };
  const buttons = <RatingButtons card={card!} revealed={run.revealed} forgot={forgotNext(run, isToday(run))} onReveal={rx.show} onRate={rate} rx={rxButtons} keys={keys} />;
  const onReportCheck = () => {
    const c = rx.turn.check;
    menu.report(card!, { reason: `Rx check${c ? ` (${c.verdict})` : ''} on "${rx.turn.sent ?? ''}"${c ? `: ${c.line}` : ''}`, onDone: rx.markReported });
  };
  const field = <RxAnswerField value={rx.turn.draft} onChange={rx.setDraft} onSubmit={() => void rx.check()} disabled={checking} oneLine={layout.layoutClass === 'desktop'} />;
  const checked = hasVerdict(rx.turn) ? <RxVerdict turn={rx.turn} online={online} onOpenNote={onOpen} onCheckAgain={() => void rx.check()} /> : null;
  const cardView = (
    <RecallCardView
      key={`${card!.id}:${run.answered}:${run.aside.length}`}
      card={card!}
      revealed={run.revealed}
      wide={wide}
      position={`Card ${at!.at} of ${at!.of}`}
      focus={run.given.length > 0 || menu.moved}
      onReveal={rx.show}
      onOpenNote={onOpen}
      withSource={!split && !side}
      angle={rx.angle}
      field={field}
      checked={checked}
      verdict={<RxWhy turn={rx.turn} onReport={onReportCheck} />}
      ink={ink ? <CardInk shown={ink} /> : null}
    />
  );
  const cardMenu = <CardMenu open={menu.open} place={layout.menu} onAside={() => menu.aside(card!)} onReport={() => menu.report(card!)} onClose={() => menu.setOpen(false)} />;

  if (split)
    return (
      <Screen kind={layout.screenKind} header={header} overlay={overlay} overlayClear={actionsHeight}>
        <View style={[styles.split, { gap: layout.sourceGap }]}>
          {/* Both columns top-aligned at the scroll's own padding (A51). */}
          <View style={[styles.cardColumn, { width: layout.contentWidth }]}>
            {offline}
            {cardView}
            <View onLayout={(e) => setActionsHeight(e.nativeEvent.layout.height)}>{buttons}</View>
          </View>
          <View style={{ width: layout.sourceWidth }}>
            <RecallSource source={source} revealed={run.revealed} topicTitle={card!.topicTitle} backTo={`You’ll come back to card ${at!.at}.`} onOpenNote={onOpen} />
          </View>
        </View>
        {cardMenu}
      </Screen>
    );

  return (
    <Screen kind="recall" header={header} overlay={overlay} footer={layout.pinnedActions ? buttons : undefined}>
      <View style={[styles.column, wide && styles.columnWide, lower]}>
        {offline}
        {cardView}
        {layout.pinnedActions ? null : buttons}
        {side && at ? (
          <View style={[styles.note, { left: layout.contentWidth + RECALL_NOTE.gap, width: layout.noteWidth }]}>
            <RecallSource source={source} revealed={run.revealed} topicTitle={card!.topicTitle} backTo={`You’ll come back to card ${at.at}.`} onOpenNote={onOpen} />
          </View>
        ) : null}
      </View>
      {cardMenu}
    </Screen>
  );
}

const styles = StyleSheet.create({
  column: { gap: 22 },
  columnWide: { gap: space.xl, paddingTop: space.xxl },
  split: { flexGrow: 1, flexDirection: 'row' },
  cardColumn: { gap: space.lg },
  note: { position: 'absolute', top: space.xxl },
  actionsWide: { marginTop: space.xxl },
});
