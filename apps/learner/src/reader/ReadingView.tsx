import type { Confidence, OptionKey, RxAnchor } from '@skillrx/contracts';
import { font, readerTheme, type } from '@skillrx/tokens';
import { ReaderScreen, StatePanel, useReaderLayout } from '@skillrx/ui';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { BlockView } from './BlockView';
import { LessonRuns } from './blocks/lesson/LessonRuns';
import { doorLabel } from './marks/markRows';
import { useMyMarks } from './marks/useMyMarks';
import { Explanation } from './Explanation';
import { ExplanationPanel } from './ExplanationPanel';
import { ExplanationSheet } from './ExplanationSheet';
import { beginsAtStart, laterOf } from './position';
import { askingBlock, blockFor, blockNoun, minutesLeft, pageLabel, questionIndex, sectionIndexAt, sectionMisses, sectionsOf, topicMinutes, visibleBlocks } from './model';
import { QuestionCard } from './QuestionCard';
import { useSelectionActions } from './pill/useSelectionActions';
import { ReaderTopBar } from './ReaderTopBar';
import { NOTE_MARK } from './rx/select';
import { useHighlights } from './rx/useHighlights';
import { useNoteSelection } from './rx/useNoteSelection';
import { useReaderRx } from './rx/useReaderRx';
import type { CheckData } from './rx/useRxChecks';
import { SectionList } from './SectionList';
import { ThemePicker } from './ThemePicker';
import { NoteEnd } from './NoteEnd';
import { NoteContexts } from './NoteContexts';
import { useConceptPeek } from './concepts/useConceptPeek';
import { useNoteToasts } from './noteToasts';
import { readerPalette, useReaderTheme, type ThemePref } from './theme';
import { TrustLineView } from './TrustLineView';
import { answerKey, useAnswers, type Answer } from './useAnswers';
import { useFinish } from './useFinish';
import { useListHidden } from './useListHidden';
import { usePosition } from './usePosition';
import { useReaderActions } from './useReaderActions';
import type { TopicData } from './useTopicData';
import { WarmupStrip } from './WarmupStrip';
import { useVideoLinkState, VideoLinksProvider } from './blocks/media/video/VideoLinks';
import { LimitEnd } from '../meter/LimitEnd';
import { MeterPill } from '../meter/MeterPill';
import { PlansSheet } from '../meter/PlansSheet';
import { SubscribedBanner } from '../checkout/SubscribedBanner';
import { useMeterInReader } from '../meter/useMeterInReader';
import { useOnline, useWhenBackOnline } from '../network/useOnline';
import { readerBanner } from '../states/model';

interface Props {
  slug: string;
  /** A recall card's source to open the note at ("Open in note", R1-07), instead of the saved place. */
  openAt?: string;
  data: TopicData;
  pref: ThemePref;
  onPref: (p: ThemePref) => void;
  onClose: () => void;
  /** Loads the note again (Ask Rx's "Ask again on the new note"). */
  onReload: () => void;
}

/**
 * The note (canon 07): title and trust line, the optional warm-up, then every block in order at the doctor's depth,
 * with quick checks inside it. Answers go to the server, which grades them; its verdict opens the explanation as a
 * sheet on phones and in the side panel on tablet and web. The place is saved as the doctor reads.
 */
export function ReadingView({ slug, openAt, data, pref, onPref, onClose, onReload }: Props) {
  const { topic, state, segment } = data;
  const t = useReaderTheme();
  // Whether the window has room for the side panel at all (the same open or closed); the frame as drawn is below.
  const wide = useReaderLayout(false);
  const panel = wide.panelWidth > 0;
  const blocks = useMemo(() => visibleBlocks(topic, segment), [topic, segment]);
  const ids = useMemo(() => blocks.map((b) => b.id), [blocks]);
  const sections = useMemo(() => sectionsOf(blocks), [blocks]);
  const questions = useMemo(() => questionIndex(topic), [topic]);
  // A 402 METER_LIMIT on a save or an answer is the limit: the meter is read again and the plans open.
  const limitRef = useRef(() => {});
  const onLimit = useCallback(() => limitRef.current(), []);
  const { answers, marks, misses, answer, retry, retryAll, waiting } = useAnswers(slug, state, onLimit);
  // Offline (board "States"): the note stays open, picks wait on the device and are sent by themselves once back.
  const offline = readerBanner(useOnline(), waiting);
  useWhenBackOnline(retryAll, waiting > 0);
  const [opened] = useState(() => (openAt ? blockFor(topic, openAt, ids) : null));
  // Opened at a recall card: the doctor's own place (the later of where they were and the furthest they reached) is
  // not moved back by reading around the card; saving starts only past it.
  const [own] = useState(() => (opened ? laterOf(ids, state.position?.blockId ?? null, state.furthestBlockId) : null));
  const pos = usePosition(slug, ids, opened ? { blockId: opened } : state.position, state.furthestBlockId, onLimit, own);
  const m = useMeterInReader(slug, data.meter, ids, pos.current, pos.furthest, pos.saveHere);
  limitRef.current = m.reachedLimit;
  /** Any touch in the note or the explanation counts as reading (answers, algorithm steps, tabs), as a scroll does. */
  const { moved } = m;
  const touched = useCallback(() => {
    moved();
    return false;
  }, [moved]);
  // At the limit the note ends after the block the doctor was in (or the furthest they had reached), never mid-block.
  const shown = m.readable === null ? blocks : blocks.slice(0, m.readable + 1);
  const cut = m.readable !== null && m.readable < ids.length - 1;
  const lastId = ids[ids.length - 1];
  const { saveAt } = pos;
  const saveEnd = useCallback(async () => (lastId ? saveAt(lastId) : undefined), [lastId, saveAt]);
  // Only a sitting that starts at the note's start times the note (not one opened at a card, or come back to part-way).
  const [timed] = useState(() => !opened && beginsAtStart(ids, state.furthestBlockId));
  const { finish, onFinish } = useFinish(slug, !!state.completedAt, saveEnd, timed);
  const { scrollTo } = pos;
  const keepReading = useCallback(
    (id: string) => {
      const next = ids[ids.indexOf(id) + 1];
      if (next) scrollTo(next);
    },
    [ids, scrollTo],
  );
  const [explaining, setExplaining] = useState<string | null>(null);
  const [themeOpen, setThemeOpen] = useState(false);
  const [listHidden, setListHidden] = useListHidden();

  const markOf = useMemo(() => new Map(marks.map((m) => [m.blockId, m.mark] as const)), [marks]);
  const at = Math.max(0, ids.indexOf(pos.current ?? ''));
  const progress = ids.length > 1 ? at / (ids.length - 1) : 0;
  const left = minutesLeft(sections, at, ids.length, topicMinutes(topic, segment));
  const sectionAt = sectionIndexAt(sections, at);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    pos.onScroll(e);
    m.moved();
    selection.reread();
  };

  // Opening or closing the side panel moves the column and re-wraps it: the question's block is held where it is on
  // screen through that, so the doctor's line does not jump (review M4). A sheet over the note moves nothing.
  const { keepInView } = pos;
  // An explanation takes the panel while it is open; Ask Rx, kept meanwhile, has it back when the explanation closes.
  const explains = panel && explaining !== null && questions.has(explaining) && answers[answerKey('note', explaining)]?.status === 'done';
  const videoLinks = useVideoLinkState(scrollTo);
  const actions = useReaderActions({ slug, blocks, ids, readable: m.readable, current: pos.current, questions, scrollTo, scrollToY: pos.scrollToY, showWhole: pos.showWhole, video: videoLinks });
  // "Check me" in Ask Rx: the note's own questions, answered by the same route as in the note.
  const checks = useMemo<CheckData>(
    () => ({ question: (id) => questions.get(id), answerOf: (id) => answers[answerKey('note', id)], answer: (id, chosen, c, attemptId) => void answer('note', id, chosen, c, attemptId), retry: (id) => void retry('note', id) }),
    [questions, answers, answer, retry],
  );
  const mine = useHighlights(slug, topic.version.number, blocks);
  const { dispatcher } = actions;
  const { current } = pos;
  const openPlace = useCallback((anchor: RxAnchor) => void dispatcher.dispatch({ name: 'reader.open', input: { anchor } }, { by: 'doctor' }), [dispatcher]);
  // My marks, Ask Rx and the explanation share the side panel: opening one takes it, and Ask Rx, kept meanwhile, has it back after.
  const toasts = useNoteToasts();
  const myMarks = useMyMarks({ rx: wide.rx, mine, blocks, every: topic.blocks, sections, toasts, go: openPlace, onReload, onOpen: (beside) => void (beside && (current && keepInView(current), setExplaining(null))) });
  const { close: closeMarks } = myMarks;
  const onRxOpen = useCallback(
    (block: string, beside: boolean) => {
      if (!beside) return;
      keepInView(block);
      setExplaining(null);
      closeMarks();
    },
    [keepInView, closeMarks],
  );
  const selection = useNoteSelection();
  const rx = useReaderRx({ slug, version: topic.version.number, blocks, ids, actions, checks, onOpen: onRxOpen, onReload, covered: explains || myMarks.isOpen, kept: mine.kept, highlights: mine.list, freed: mine.freed, toasts, onMarks: myMarks.open, selection });
  const picked = useSelectionActions({ selection, asking: rx.asking, float: rx.float, topic: topic.topic, version: topic.version.number, blocks, all: mine.all, list: mine.list, toasts, onReload, onMarks: myMarks.open });
  const marksDoor = { label: doorLabel(myMarks.count), onOpen: () => myMarks.open() };
  const concepts = useConceptPeek({ topic, state, pos, meter: m, ids, sections, selection, say: picked.say, toasts });
  const { onTouch: rxTouch } = rx;
  const touchedNote = useCallback(() => {
    rxTouch();
    return touched();
  }, [rxTouch, touched]);
  const explain = useCallback(
    (qid: string | null, about: string | null) => {
      const held = about ? askingBlock(blocks, about) : undefined;
      if (panel && held) keepInView(held);
      if (panel && qid) closeMarks();
      setExplaining(qid);
    },
    [blocks, keepInView, panel, closeMarks],
  );
  const answerInNote = useCallback(
    (qid: string, chosen: OptionKey, c: Confidence) => void answer('note', qid, chosen, c).then((ok) => ok && explain(qid, qid)),
    [answer, explain],
  );
  const retryInNote = useCallback((qid: string) => void retry('note', qid).then((ok) => ok && explain(qid, qid)), [retry, explain]);
  const closeExplanation = useCallback(() => explain(null, explaining), [explain, explaining]);

  const question = (qid: string) => {
    const q = questions.get(qid);
    if (!q) return null;
    const warm = answers[answerKey('warmup', qid)];
    return (
      <QuestionCard
        question={q}
        answer={answers[answerKey('note', qid)]}
        backFromWarmup={warm?.status === 'done' && warm.correct === false}
        seenInWarmup={warm?.status === 'done'}
        onAnswer={(chosen, c) => answerInNote(qid, chosen, c)}
        onRetry={() => retryInNote(qid)}
        onExplain={() => explain(qid, qid)}
      />
    );
  };

  const explained = explaining ? questions.get(explaining) : undefined;
  const explainedAnswer = explaining ? answers[answerKey('note', explaining)] : undefined;
  const teaches = explained?.teaches.find((id) => ids.includes(id));
  const explanation =
    explained && explainedAnswer?.status === 'done' ? (
      <Explanation
        key={explained.id}
        question={explained}
        answer={explainedAnswer as Answer & { status: 'done' }}
        misses={misses[explained.id] ?? 0}
        variant={panel ? 'panel' : 'sheet'}
        showBlock={teaches ? { noun: blockNoun(blocks.find((b) => b.id === teaches)), go: () => { if (!panel) setExplaining(null); pos.scrollTo(teaches); } } : undefined}
        onClose={closeExplanation}
      />
    ) : null;
  // The frame as ReaderScreen will draw it, panel open or not: the trust line and the offline strip follow it (M3).
  const rxBeside = myMarks.panel ?? (explains ? null : rx.panel);
  const layout = useReaderLayout(rxBeside ? 'rx' : panel && !!explanation, listHidden);

  const warmup = topic.warmup.flatMap((id) => questions.get(id) ?? []);
  const warmAnswers = Object.fromEntries(warmup.map((q) => [q.id, answers[answerKey('warmup', q.id)]]));

  return (
    <VideoLinksProvider topic={slug} links={videoLinks}>
    <ReaderScreen
      background={t.page}
      edge={t.bar}
      scrollRef={pos.scrollRef}
      onScroll={onScroll}
      onViewHeight={pos.onViewHeight}
      header={
        <>
          <ReaderTopBar title={topic.topic.title} minutesLeft={left} progress={progress} onClose={onClose} onTheme={() => setThemeOpen(true)} />
          {m.subscribed ? <SubscribedBanner entitlement={m.subscribed} onDone={m.seenSubscribed} /> : null}
        </>
      }
      strip={
        <>
          {m.pill && m.meter ? <MeterPill remainingSeconds={m.meter.remainingSeconds} /> : null}
          {offline ? (
            <View style={[styles.offline, { maxWidth: layout.contentWidth + 24 }]}>
              <StatePanel fill announce="status" title={offline.title} body={offline.body} chip={offline.chip} palette={readerPalette(t)} />
            </View>
          ) : null}
        </>
      }
      scrim={t.scrim}
      ink={t.ink}
      sections={(close) => <SectionList sections={sections} current={sectionAt} misses={sectionMisses(sections, ids, markOf)} trust={topic.trust} onGo={(id) => { close(); pos.scrollTo(id); }} door={{ count: myMarks.count, onOpen: () => { close(); myMarks.open(); } }} />}
      listHidden={listHidden} onListHidden={(hidden) => { if (current) keepInView(current); setListHidden(hidden); }}
      panel={rxBeside ?? (panel && explanation ? <ExplanationPanel>{explanation}</ExplanationPanel> : null)}
      panelKind={rxBeside ? 'rx' : undefined}
      dock={rx.dock}
      foot={rx.foot}
      pill={<>{picked.pill}{concepts.pill}</>}
      overlay={
        <>
          <StatusBar style={t === readerTheme.night ? 'light' : 'dark'} />
          {panel ? null : (
            <ExplanationSheet open={!!explanation} onClose={closeExplanation}>
              {explanation ? <View onStartShouldSetResponderCapture={touched}>{explanation}</View> : null}
            </ExplanationSheet>
          )}
          <ThemePicker open={themeOpen} pref={pref} onPick={onPref} onClose={() => setThemeOpen(false)} marks={marksDoor} />
          {rx.overlay}
          {picked.overlay}
          {concepts.overlay}
          {myMarks.overlay}
          <PlansSheet open={m.plansOpen} reason="limit" meter={m.meter} onClose={m.closePlans} onLeave={() => router.replace('/today')} subscribe={m.subscribe} />
        </>
      }
    >
      <NoteContexts door={myMarks.door} select={rx.select} links={concepts.links}>
      <View ref={actions.noteRef} onStartShouldSetResponderCapture={touchedNote} {...NOTE_MARK}>
      <View style={styles.top} onLayout={(e) => pos.onTopLayout(e.nativeEvent.layout.height)}>
        <Text accessibilityRole="header" style={[layout.layoutClass === 'phone' ? styles.title : styles.titleWide, { color: t.ink }]}>{topic.topic.title}</Text>
        {layout.listBeside ? null : <TrustLineView trust={topic.trust} />}
        {m.readable !== null && m.readable < 0 ? null : <WarmupStrip questions={warmup} answers={warmAnswers} onAnswer={(qid, chosen, c) => void answer('warmup', qid, chosen, c)} onRetry={(qid) => void retry('warmup', qid)} />}
      </View>
      <LessonRuns slug={slug} runs={state.lessons} onLimit={onLimit} keepReading={keepReading} scrollTo={scrollTo} revealEnd={pos.revealEnd}>
        {shown.map((b) => (
          <BlockView key={b.id} block={b} pageRef={pageLabel(topic.trust.book.shortLabel, b.page)} mark={markOf.get(b.id)} question={question} onLayout={pos.onBlockLayout} />
        ))}
      </LessonRuns>
      {cut ? <LimitEnd nothingOpen={m.readable! < 0} resetsAt={m.meter?.resetsAt ?? null} onPlans={m.openPlans} /> : <NoteEnd finish={finish} finishedBefore={!!state.completedAt} onFinish={() => void onFinish()} note={{ slug, title: topic.topic.title, closed: m.readable !== null }} />}
      </View>
      </NoteContexts>
    </ReaderScreen>
    </VideoLinksProvider>
  );
}

const styles = StyleSheet.create({
  // Padding, not margin: the column's start is measured as this view's height.
  offline: { width: '100%', alignSelf: 'center', paddingHorizontal: 12, paddingVertical: 8 },
  top: { paddingTop: 16, gap: 12, paddingBottom: 18 },
  title: { fontFamily: font.heading, fontSize: type.display.size, lineHeight: type.display.line, letterSpacing: -0.3 },
  titleWide: { fontFamily: font.heading, fontSize: type.display.size, lineHeight: type.display.line, letterSpacing: -0.3 },
});
