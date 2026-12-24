import type { Block, Question, RxAnchor } from '@skillrx/contracts';
import { readerTheme } from '@skillrx/tokens';
import { ReaderScreen, useReaderLayout, type ReaderScroll } from '@skillrx/ui';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { useCallback, useLayoutEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { View } from 'react-native';
import type { BesideBlock } from './beside';
import { BlockView } from './BlockView';
import { LessonRuns } from './blocks/lesson/LessonRuns';
import { doorCount } from './marks/inkRows';
import { useMyMarks } from './marks/useMyMarks';
import { InkMarksContext, useInkMarks } from './marks/useInkMarks';
import { Explanation } from './Explanation';
import { ExplanationSheet } from './ExplanationSheet';
import { askingBlock, blockNoun, missedAt, openBlocks, pageLabel, placeName, plain, questionIndex, reachedShown, sectionsOf, topicMinutes, visibleBlocks } from './model';
import { useSelectionActions } from './pill/useSelectionActions';
import { NOTE_MARK } from './rx/select';
import { useHighlights } from './rx/useHighlights';
import { useNoteSelection } from './rx/useNoteSelection';
import { useReaderRx } from './rx/useReaderRx';
import type { CheckData } from './rx/useRxChecks';
import { ThemePicker } from './ThemePicker';
import { ReaderEnd } from './ReaderEnd';
import { NoteContexts } from './NoteContexts';
import { useConceptPeek } from './concepts/useConceptPeek';
import { useNoteToasts } from './noteToasts';
import { NoteTop } from './NoteTop';
import { openingHidden, useOpeningCover } from './OpeningCover';
import { ReaderStrip } from './ReaderStrip';
import { ReportSheet } from './report/ReportSheet';
import { useReport } from './report/useReport';
import { useTextSize } from './textSize';
import { useReaderTheme, type ThemePref } from './theme';
import { answerKey, useAnswers, type Answer } from './useAnswers';
import { useNoteEnd } from './useNoteEnd';
import { useListHidden } from './useListHidden';
import { useReaderInk } from './ink/useReaderInk';
import { logCode } from './ink/log';
import { stackFoot, useReaderPen } from './ink/pen/useReaderPen';
import { noteQuestion } from './noteQuestion';
import { useListenInReader } from './listen/useListenInReader';
import { useHeldPage } from './listen/useHeldPage';
import { usePosition } from './usePosition';
import { useBeside } from './useBeside';
import { useSheetToMargin } from './useSheetToMargin';
import { useOpening } from './useOpening';
import { useReaderActions } from './useReaderActions';
import { useReaderHead } from './useReaderHead';
import { StoppedHere } from './StoppedHere';
import type { TopicData } from './useTopicData';
import { useVideoLinkState, VideoLinksProvider } from './blocks/media/video/VideoLinks';
import { PlansSheet } from '../meter/PlansSheet';
import { backAtLabel } from '../meter/limitView';
import { SubscribedBanner } from '../checkout/SubscribedBanner';
import { useMeterInReader } from '../meter/useMeterInReader';
import { useOnline, useWhenBackOnline } from '../network/useOnline';
import { readerBanner } from '../states/model';

interface Props {
  slug: string;
  /** A recall card's source to open the note at ("Open in note", R1-07), instead of the saved place. */
  openAt?: string;
  /** Opened from Today's "Resume listening" at the listen place: `play` starts Listen there, `read` does not (R1-163). */ listenNow?: 'play' | 'read';
  data: TopicData;
  pref: ThemePref;
  onPref: (p: ThemePref) => void;
  onClose: () => void;
  /** Loads the note again (Ask Rx's "Ask again on the new note"). */
  onReload: () => void;
}

/**
 * The note (canon 07): title and trust line, the optional warm-up, then every block in order at the doctor's depth,
 * with quick checks inside it. Answers go to the server, which grades them; its verdict and the
 * reason show under the options, with the rest beside them in the margin or behind a link (a sheet). The place is saved as the doctor reads.
 */
export function ReadingView({ slug, openAt, listenNow, data, pref, onPref, onClose, onReload }: Props) {
  const { topic, state, segment } = data;
  const t = useReaderTheme();
  // How a side panel opens in this window (the same open or closed); the frame as drawn is below.
  const wide = useReaderLayout(false);
  const blocks = useMemo(() => visibleBlocks(topic, segment), [topic, segment]);
  const ids = useMemo(() => blocks.map((b) => b.id), [blocks]);
  const sections = useMemo(() => sectionsOf(blocks), [blocks]);
  const questions = useMemo(() => questionIndex(topic), [topic]);
  // A 402 METER_LIMIT on a save or an answer is the limit: the meter is read again and the plans open.
  const limitRef = useRef(() => {});
  const onLimit = useCallback(() => limitRef.current(), []);
  const { answers, marks, misses, answer, retry, retryAll, waiting } = useAnswers(slug, state, onLimit);
  // Offline (board "States"): the note stays open, picks wait on the device and are sent by themselves once back.
  const online = useOnline();
  const offline = readerBanner(online, waiting);
  useWhenBackOnline(retryAll, waiting > 0);
  const opening = useOpening(topic, state, blocks, ids, openAt, listenNow);
  const pos = usePosition(slug, ids, opening.saved, opening.furthest, onLimit, opening.own, opening.headOf);
  const ink = useReaderInk(slug, topic.version.number, blocks, topic.blocks, pos);
  const cover = useOpeningCover(ink.shown, t.track);
  // Every save answers with the furthest block the server holds, which her depth may hide: always one she sees, or the
  // limit would find it nowhere and close the whole note.
  const furthest = useMemo(() => reachedShown(topic.blocks, ids, pos.furthest), [topic, ids, pos.furthest]);
  const m = useMeterInReader(slug, data.meter, ids, pos.current, furthest, pos.saveHere);
  limitRef.current = m.reachedLimit;
  /** Any touch in the note or the explanation counts as reading (answers, algorithm steps, tabs), as a scroll does. */
  const { moved } = m;
  const touched = useCallback(() => {
    moved();
    return false;
  }, [moved]);
  const total = topicMinutes(topic, segment);
  const ending = useNoteEnd({ slug, ids, state, opening, pos, minutes: total, answers });
  const { scrollTo } = pos;
  const keepReading = useCallback(
    (id: string) => {
      const next = ids[ids.indexOf(id) + 1];
      if (next) scrollTo(next);
    },
    [ids, scrollTo],
  );
  const { setStop } = useTextSize();
  const [explaining, setExplaining] = useState<string | null>(null);
  const [themeOpen, setThemeOpen] = useState(false);
  const [listHidden, setListHidden] = useListHidden();

  const markOf = useMemo(() => new Map(marks.map((m) => [m.blockId, m.mark] as const)), [marks]);
  const missed = useMemo(() => missedAt(blocks, ending.checked), [blocks, ending.checked]);
  const at = Math.max(0, ids.indexOf(pos.current ?? ''));
  const head = useReaderHead({ topic, ids, sections, total, at, reading: pos.reading, missed });

  const onScroll = (to: ReaderScroll) => {
    const hers = pos.onScroll(to);
    m.moved();
    listen.onScroll(to);
    if (hers && !listen.on && !cut) ending.scrolled();
    selection.reread();
    return hers;
  };

  // Opening or closing the side panel moves the column, and what stood in the margin comes into the text: the block she
  // is at is held where it is on screen through that, so her line does not jump (review M4).
  const { keepInView, columnWidth, nearView } = pos;
  const heldFor = useRef<string | null>(null);
  const holdFor = useCallback((id: string) => keepInView((heldFor.current = id)), [keepInView]);
  const videoLinks = useVideoLinkState(pos.showPlayer);
  const actions = useReaderActions({ slug, blocks, ids, readable: m.readable, current: pos.current, questions, scrollTo, scrollToY: pos.scrollToY, showWhole: pos.showWhole, video: videoLinks });
  // "Check me" in Ask Rx: the note's own questions, answered by the same route as in the note.
  const fromRx = useRef(new Set<string>()).current;
  const checks = useMemo<CheckData>(
    () => ({ question: (id) => questions.get(id), answerOf: (id) => answers[answerKey('note', id)], answer: (id, chosen, c, attemptId) => void (fromRx.add(attemptId), answer('note', id, chosen, c, attemptId)), retry: (id) => void retry('note', id) }),
    [questions, answers, answer, retry, fromRx],
  );
  const mine = useHighlights(slug, topic.version.number, blocks, ink.source?.hidden);
  const { dispatcher } = actions;
  const { current } = pos;
  const openPlace = useCallback((anchor: RxAnchor) => void dispatcher.dispatch({ name: 'reader.open', input: { anchor } }, { by: 'doctor' }), [dispatcher]);
  // My marks and Ask Rx share the side panel: opening My marks takes it, and Ask Rx, kept meanwhile, has it back after.
  const toasts = useNoteToasts();
  const myMarks = useMyMarks({ rx: wide.rx, mine, blocks, every: topic.blocks, sections, toasts, go: openPlace, onReload, note: { slug, version: topic.version.number, title: topic.topic.title, at }, onOpen: (beside) => void (beside && current && holdFor(current)) });
  const { close: closeMarks } = myMarks;
  const onRxOpen = useCallback(
    (block: string, beside: boolean) => {
      if (!beside) return;
      holdFor(block);
      closeMarks();
    },
    [holdFor, closeMarks],
  );
  const selection = useNoteSelection();
  const rx = useReaderRx({ slug, version: topic.version.number, blocks, ids, actions, checks, onOpen: onRxOpen, onReload, covered: myMarks.isOpen, kept: mine.kept, highlights: mine.list, freed: mine.freed, toasts, onMarks: myMarks.open, selection });
  const picked = useSelectionActions({ selection, asking: rx.asking, float: rx.float, topic: topic.topic, version: topic.version.number, blocks, all: mine.all, list: mine.list, toasts, onReload, onMarks: myMarks.open });
  const report = useReport({ slug, version: topic.version.number, reported: state.reported ?? [], say: picked.say });
  const reportOf = (q: Question) => report.ofQuestion(q.id, `This question: ${plain(q.stem)}`);
  const reportHere = () => ids[at] && report.start({ kind: 'block', id: ids[at] }, placeName(sections, at, topic.topic.title));
  const pen = useReaderPen({ slug, version: topic.version.number, blocks, ink: ink.source, say: picked.say, lasso: { ask: rx.asking.onAsk, selection: selection.store, all: mine.all, list: mine.list } });
  const listen = useListenInReader({ slug, version: topic.version.number, blocks, ids, current, firstInView: pos.firstInView, online, scrollTo, ask: rx.asking.onAsk, checks, meter: m, resume: state.listening, finish: { onFinish: () => void ending.finishAndLeave(), state: ending.finish, before: !!state.completedAt }, covered: !!rx.foot, minutesLeft: head.left, listenNow: listenNow === 'play' });
  // At the limit the note ends after the block the doctor was in (or the furthest reached), never mid-block; while
  // Listen holds the page, it stays as it was when Listen began, never before what the voice said (R1-162 U2, U2b).
  const upTo = useHeldPage(m.readable, listen.holds, listen.shownTo);
  const shown = openBlocks(blocks, upTo, current);
  const cut = upTo !== null && upTo < ids.length - 1;
  // Her ink in My marks (R1-170): a row per block she wrote on; the doors count them with her other marks.
  const concepts = useConceptPeek({ topic, state, pos, meter: m, ids, sections, selection, say: picked.say, toasts });
  const inkMarks = useInkMarks(pen.source, blocks, sections, topic.blocks, { book: topic.trust.book.shortLabel, look: concepts.links.look });
  const marksCount = doorCount(myMarks, inkMarks?.rows.length ?? 0);
  const { onTouch: rxTouch } = rx;
  const touchedNote = useCallback(() => {
    rxTouch();
    return touched();
  }, [rxTouch, touched]);
  const taughtAt = (q: Question) => q.teaches.find((id) => ids.includes(id));
  // The frame as ReaderScreen will draw it, panel open or not: the trust line and what stands in the margin follow it (M3).
  const panel = myMarks.panel ?? rx.panel;
  const layout = useReaderLayout(!!panel, listHidden);
  const { beside, inMargin, inked } = useBeside({ shown, blocks, source: pen.source, room: layout.asideWidth > 0, answered: (qid) => answers[answerKey('note', qid)]?.status === 'done' });
  const question = noteQuestion({
    questions, answers, misses, revealed: listen.revealed, fromRx,
    onAnswer: (qid, chosen, c) => void answer('note', qid, chosen, c),
    onRetry: (qid) => void retry('note', qid),
    onExplain: setExplaining,
    onTaught: (q) => { const id = taughtAt(q); return id ? () => scrollTo(id) : null; },
    onAsk: (q) => { const block = askingBlock(blocks, q.id); if (block) rx.asking.onAsk({ anchor: { block }, quote: plain(q.stem) }); },
    reportOf,
    inked: (qid) => inked.has(askingBlock(blocks, qid) ?? ''),
  });

  useSheetToMargin(explaining, layout.asideWidth > 0, blocks, inked, setExplaining);
  const explained = explaining ? questions.get(explaining) : undefined;
  const explainedAnswer = explaining ? answers[answerKey('note', explaining)] : undefined;
  const teaches = explained && taughtAt(explained);
  const explanation =
    explained && explainedAnswer?.status === 'done' ? (
      <Explanation
        key={explained.id}
        question={explained}
        answer={explainedAnswer as Answer & { status: 'done' }}
        showBlock={teaches ? { noun: blockNoun(blocks.find((b) => b.id === teaches)), go: () => { setExplaining(null); pos.scrollTo(teaches); } } : undefined}
        report={reportOf(explained)}
      />
    ) : null;
  useLayoutEffect(() => columnWidth(layout.contentWidth), [columnWidth, layout.contentWidth]);
  // A panel closed: the margin is back, and what stood in the text goes to it. Taken before any block says its new height;
  // held by the block the panel opened on while that is on screen, so opening and closing leave the page as it was.
  const [paneled, setPaneled] = useState(!!panel);
  useLayoutEffect(() => {
    if (paneled === !!panel) return;
    const from = heldFor.current && nearView(heldFor.current, 0) ? heldFor.current : null;
    if (!panel && (from ?? current)) keepInView((from ?? current)!, !!from);
    setPaneled(!!panel);
  }, [paneled, panel, current, keepInView, nearView]);

  const inText = shown.filter((b) => !inMargin.has(b.id));
  const draw = (b: Block, next?: Block['type'], by?: BesideBlock): ReactElement => (
    <BlockView key={b.id} block={b} pageRef={pageLabel(topic.trust.book.shortLabel, b.page)} mark={markOf.get(b.id)} question={question} onLayout={pos.onBlockLayout} inMargin={inMargin.has(b.id)} next={next} aside={by && { view: draw(by.block), id: by.block.id, holds: by.holds }} />
  );
  const warmup = topic.warmup.flatMap((id) => questions.get(id) ?? []);
  const warmAnswers = Object.fromEntries(warmup.map((q) => [q.id, answers[answerKey('warmup', q.id)]]));

  return (
    <VideoLinksProvider topic={slug} links={videoLinks}>
    <InkMarksContext.Provider value={inkMarks}>
    <ReaderScreen
      background={t.page}
      edge={t.bar}
      scrollRef={pos.scrollRef}
      onScroll={onScroll}
      onViewHeight={pos.onViewHeight}
      {...head.draw({ backAt: m.limit ? backAtLabel(m.meter?.resetsAt ?? null) : null, listen: listen.bar, pen: pen.bar, onClose: () => void ending.out(onClose), onTheme: () => setThemeOpen(true), goTo: scrollTo, marks: { count: marksCount, onOpen: () => myMarks.open() }, onReport: reportHere })}
      keepBar={m.limit || !!pen.bar?.tools}
      sheetColors={{ surface: t.sheet, scrim: t.scrim, handle: t.control, close: t.secondary }}
      strip={<>{m.subscribed ? <SubscribedBanner entitlement={m.subscribed} onDone={m.seenSubscribed} /> : null}<ReaderStrip meterSeconds={m.pill && m.meter ? m.meter.remainingSeconds : null} place={{ blocks, reading: current, listening: listen.on, wholeSection: m.meter?.listenStop === 'section' }} offline={offline} /></>}
      log={logCode}
      scrim={t.scrim}
      ink={t.ink}
      listHidden={listHidden} onListHidden={(hidden) => { if (current) keepInView(current); setListHidden(hidden); }}
      panel={panel}
      dock={rx.dock}
      foot={stackFoot(pen.foot, rx.foot ?? listen.foot)}
      pill={<>{picked.pill}{concepts.pill}{listen.pill}{pen.pill}</>}
      cover={cover}
      surface={pen.surface}
      overlay={
        <>
          <StatusBar style={t === readerTheme.night ? 'light' : 'dark'} />
          <ExplanationSheet open={!!explanation} onClose={() => setExplaining(null)} report={report}>
            {explanation ? <View onStartShouldSetResponderCapture={touched}>{explanation}</View> : null}
          </ExplanationSheet>
          <ReportSheet report={report} shut={!!explanation} />
          <ThemePicker open={themeOpen} pref={pref} onPick={onPref} onClose={() => setThemeOpen(false)} onSize={(stop) => { if (current) keepInView(current); setStop(stop); }} pen={pen.aa} />
          {rx.overlay}
          {picked.overlay}
          {concepts.overlay}
          {myMarks.overlay}
          {pen.overlay}
          <PlansSheet open={m.plansOpen && m.day !== null} reason="limit" meter={m.meter} due={m.day?.due ?? null} onClose={m.closePlans} onLeave={() => router.replace('/today')} subscribe={m.subscribe} />
        </>
      }
    >
      <View {...openingHidden(ink.shown)}><NoteContexts door={myMarks.door} select={rx.select} links={concepts.links} notes={myMarks.places} done={myMarks.mediaDone} ink={pen.source}>
      <View ref={actions.noteRef} onStartShouldSetResponderCapture={touchedNote} {...NOTE_MARK}>
      <NoteTop
        title={topic.topic.title}
        trust={topic.trust}
        listBeside={layout.listBeside}
        warmup={m.readable !== null && m.readable < 0 ? null : { questions: warmup, answers: warmAnswers, onAnswer: (qid, chosen, c) => void answer('warmup', qid, chosen, c), onRetry: (qid) => void retry('warmup', qid) }}
        onHeight={pos.onTopLayout}
        resume={listen.top}
      />
      <LessonRuns slug={slug} runs={state.lessons} onLimit={onLimit} keepReading={keepReading} scrollTo={scrollTo} revealEnd={pos.revealEnd}>
        {inText.map((b, i) => draw(b, inText[i + 1]?.type, beside.get(b.id)))}
      </LessonRuns>
      {opening.stopped ? <StoppedHere at={pos.stoppedAt} heading={opening.onHeading} /> : null}
      <ReaderEnd cut={cut} upTo={upTo} resetsAt={m.meter?.resetsAt ?? null} due={m.day?.due ?? null} onPlans={m.openPlans} ending={ending} onMissed={missed[0] ? () => scrollTo(missed[0]!) : null} note={{ slug, title: topic.topic.title, closed: m.readable !== null }} away={listen.endShown} />
      </View>
      </NoteContexts></View>
    </ReaderScreen>
    </InkMarksContext.Provider>
    </VideoLinksProvider>
  );
}
