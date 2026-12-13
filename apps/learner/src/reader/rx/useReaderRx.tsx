import type { RxSource } from '@skillrx/contracts';
import { useReaderLayout } from '@skillrx/ui';
import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { BackHandler, Platform, StyleSheet, View } from 'react-native';
import type { OverlayMark } from '../../actions/surface';
import type { Dispatcher } from '../../actions/dispatcher';
import { useOnline } from '../../network/useOnline';
import { useReaderTheme } from '../theme';
import { anchorKey, pickedKey, type Picked } from './anchor';
import { ASK_RX_ID, AskRx } from './AskRx';
import { AskRxSheet } from './AskRxSheet';
import { carry } from './carry';
import { blockCopy, clearSelection, partText, readSelection, tintSelection, watchEscape, watchSelection, watchWheel } from './domSelection';
import { RxBackBar } from './RxBackBar';
import { RxShowFoot } from './RxShowFoot';
import { RxStripWide } from './RxStripWide';
import type { RxSelect } from './select';
import { SelectionBar } from './SelectionBar';
import { createSelectionStore } from './selectionStore';
import { litOf, markAt, stripOf } from './showMe';
import { useAskRx } from './useAskRx';
import { useShowMe } from './useShowMe';
import type { Measure } from '../useReaderActions';

const WEB = Platform.OS === 'web';

interface Args {
  slug: string;
  /** The version of the note on screen. */
  version: number;
  /** The blocks this doctor is shown, in order. */
  ids: readonly string[];
  /** The note's actions (ADR-0009): every move of the screen and every mark of Rx's goes through its dispatcher. */
  actions: { dispatcher: Dispatcher; marks: readonly OverlayMark[]; place: (key: string, measure: Measure | null) => void; noteRef: RefObject<unknown> };
  /** Ask Rx is about to open on this block (`beside`: as the side panel, which moves the column). */
  onOpen: (blockId: string, beside: boolean) => void;
  /** Loads the note again ("Ask again on the new note"). */
  onReload: () => void;
  /** Something else has Ask Rx's place beside the note for now (an explanation): the conversation is kept, unseen. */
  covered: boolean;
}

/**
 * Ask Rx in the reader (R1-21, slices "text Ask Rx" and "Show me"): the selection in the note, the bar above it, the
 * conversation in the frame the layout seam names (sheet, side panel, docked card), Rx's marks on the note and the
 * strip that walks the doctor through them. The reader places what this returns and tells it of scrolls and touches;
 * it keeps the reader's own render out of the selection's way. Whatever moves the note here is an action (ADR-0009).
 */
export function useReaderRx({ slug, version, ids, actions, onOpen, onReload, covered }: Args) {
  const t = useReaderTheme();
  const frame = useReaderLayout(false).rx;
  const online = useOnline();
  const [store] = useState(createSelectionStore);
  const rx = useAskRx(slug);
  const asked = rx.convo ? anchorKey(rx.convo.picked.anchor) : null;
  // A phone's sheet steps aside while the doctor looks at a section an answer came from: its name, until they go back.
  const [aside, setAside] = useState<string | null>(null);
  const { dispatcher } = actions;
  const sm = useShowMe({ dispatcher, convo: rx.convo, version, beside: frame !== 'sheet' });
  const { show } = sm;
  const walking = !!show && show.step !== null;
  const { start: startShow } = sm;
  /** A number of Rx's in the note was tapped: that step, of the answer on show. */
  const onMark = useCallback((n: number) => void (show && startShow(show.turn, n)), [show, startShow]);
  const lit = litOf(show);
  const select = useMemo<RxSelect>(() => ({ store, asked, tint: t.tealTint, marks: actions.marks, lit, onMark, place: actions.place }), [store, asked, t.tealTint, actions.marks, lit, onMark, actions.place]);
  // A phone's sheet steps aside for the walk, under the step's own words; they stay on the bar when the walk is stopped.
  const stepLabel = show ? (markAt(show)?.label ?? null) : null;
  useEffect(() => {
    if (frame === 'sheet' && stepLabel) setAside(stepLabel);
  }, [frame, stepLabel]);

  // The web: the browser's selection is the selection, and a note's text is not copied.
  useEffect(() => {
    if (!WEB) return;
    const unwatch = watchSelection(() => store.set(readSelection()));
    const allow = blockCopy();
    return () => {
      unwatch();
      allow();
    };
  }, [store]);
  useEffect(() => (WEB ? tintSelection(t.selection) : undefined), [t.selection]);

  const { open: openRx, close: closeRx } = rx;
  const start = useCallback(
    (picked: Picked) => {
      onOpen(picked.anchor.block, frame === 'panel');
      setAside(null);
      openRx(picked);
      // Docked under the note, the card would cover the line asked about: the doctor's own move, to keep it in view.
      if (frame === 'dock') dispatcher.dispatch({ name: 'reader.open', input: { anchor: { block: picked.anchor.block } } }, { by: 'doctor' });
    },
    [frame, onOpen, openRx, dispatcher],
  );
  const { stop: stopShow, reveal, leave } = sm;
  const close = useCallback(() => {
    closeRx();
    stopShow();
    setAside(null);
    store.set(null);
    clearSelection();
  }, [closeRx, stopShow, store]);

  // "Ask again on the new note": the question and its part wait while the note loads again (opened at that block), then
  // open here with the question in the composer. The whole part: the words selected before may have moved.
  const asking = rx.convo;
  const reload = useCallback(() => {
    const last = asking?.turns[asking.turns.length - 1];
    if (asking && last) {
      const { block, part, cell } = asking.picked.anchor;
      carry.put({ slug, anchor: { block, part, cell }, question: last.question });
      router.setParams({ at: block });
    }
    close();
    onReload();
  }, [asking, slug, close, onReload]);
  const carried = useRef(false);
  useEffect(() => {
    if (carried.current) return;
    carried.current = true;
    const c = carry.take(slug);
    if (c && ids.includes(c.anchor.block)) openRx({ anchor: c.anchor, quote: partText(c.anchor) }, c.question);
  }, [slug, ids, openRx]);

  // The web: Esc closes Ask Rx beside the note while the keyboard is in it (the sheet closes itself).
  const beside = WEB && !!asking && frame !== 'sheet' && !covered;
  useEffect(() => (beside ? watchEscape(ASK_RX_ID, close) : undefined), [beside, close]);

  // "Aside" is the sheet's: beside the note the conversation is in view. Android's Back brings the answer back.
  useEffect(() => {
    if (frame !== 'sheet') setAside(null);
  }, [frame]);
  const steppedAside = frame === 'sheet' && !!asking && aside !== null;
  /** "Back to answer": a phone's sheet comes back over the note and Rx's marks go; under the note, the walk ends and the marks stay. */
  const backToAnswer = useCallback(() => {
    setAside(null);
    if (frame === 'sheet') stopShow();
    else leave();
  }, [frame, stopShow, leave]);
  useEffect(() => {
    if (!steppedAside || WEB) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      backToAnswer();
      return true;
    });
    return () => sub.remove();
  }, [steppedAside, backToAnswer]);

  /**
   * A source chip of the turn `askId`: Rx opens its section in this note (a phone's sheet steps aside, to come back,
   * and the answer's marks are drawn in the note), or the other note it names. A section this doctor is not shown is
   * refused by the dispatcher and nothing moves.
   */
  const go = useCallback(
    (s: RxSource, askId: string) => {
      const here = s.topic.slug === slug;
      const e = dispatcher.dispatch({ name: 'reader.open', input: { anchor: { block: s.block }, ...(here ? {} : { topic: s.topic.slug }) } }, { by: 'rx', turn: askId });
      if (e.result !== 'done' || frame !== 'sheet') return;
      // A phone's sheet would stay over whatever comes next (the section, or the other note pushed over this one).
      setAside(here ? s.label : s.topic.title);
      if (here) reveal(askId);
    },
    [slug, frame, dispatcher, reveal],
  );

  const { pause: pauseShow } = sm;
  // The web's wheel over the note is the doctor scrolling by hand: Rx, moving the screen, waits, as for a touch.
  const movesItself = walking && !!show?.moving && !show.paused;
  const { noteRef } = actions;
  useEffect(() => (WEB && movesItself ? watchWheel(noteRef.current, pauseShow) : undefined), [movesItself, noteRef, pauseShow]);
  const reread = useCallback(() => {
    if (WEB && store.get()) store.set(readSelection());
  }, [store]);

  const c = rx.convo;
  const surface = c ? (
    <AskRx frame={frame} convo={c} version={version} online={online} onDraft={rx.setDraft} onAsk={rx.ask} onStop={rx.stop} onRetry={rx.retry} onReport={rx.report} marksOf={sm.marksOf} onShow={startShow} onSource={go} onReload={reload} onClose={close} />
  ) : null;
  const strip = { onBack: frame === 'panel' ? sm.back : backToAnswer, onNext: sm.next, onStop: stopShow, onPause: sm.pause, onResume: sm.resume, onMoving: sm.setMoving };
  // Beside the note the strip is there while the marks are; over or under it, only for the walk (the answer steps aside).
  const showFoot = show && (frame === 'panel' || walking) ? <RxShowFoot show={show} frame={frame} {...strip} /> : null;

  return {
    select,
    panel: frame === 'panel' ? surface : null,
    /** Under the note on a tablet held upright: the card, with the strip above it while Rx's marks are shown; away for the walk. */
    dock:
      frame === 'dock' && surface && !walking ? (
        <View style={styles.dock}>
          {show ? <RxStripWide view={stripOf(show)} moving={show.moving} {...strip} /> : null}
          {surface}
        </View>
      ) : null,
    /** Docked under the note: Rx's strip, or the bar that brings a phone's answer back while its sheet is aside. */
    foot: showFoot ?? (steppedAside ? <RxBackBar label={aside} onBack={backToAnswer} /> : null),
    overlay: (
      <>
        {frame === 'sheet' ? (
          <AskRxSheet open={!!c && !aside && !walking} onClose={close}>
            {surface}
          </AskRxSheet>
        ) : null}
        <SelectionBar store={store} quiet={c ? pickedKey(c.picked.anchor) : null} onAsk={start} onResize={reread} />
      </>
    ),
    close,
    /** The note scrolled: the web's bar follows its selection. */
    onScroll: reread,
    /** A touch in the note: in the apps it lets go of the selected part (a long press then selects anew); Rx, moving the screen, waits. */
    onTouch: useCallback(() => {
      if (!WEB && store.get()) store.set(null);
      pauseShow();
    }, [store, pauseShow]),
  };
}

const styles = StyleSheet.create({ dock: { flexShrink: 1, minHeight: 0, gap: 12 } });
