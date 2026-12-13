import type { Block, RxSource } from '@skillrx/contracts';
import { useReaderLayout } from '@skillrx/ui';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, Platform, StyleSheet, View } from 'react-native';
import { useOnline } from '../../network/useOnline';
import type { NoteToasts } from '../noteToasts';
import { useReaderTheme } from '../theme';
import { anchorKey, pickedKey, type Picked } from './anchor';
import { ASK_RX_ID, AskRx } from './AskRx';
import { KeepFloat } from './KeepFloat';
import type { KeptMarks } from './kept';
import { AskRxSheet } from './AskRxSheet';
import { blockCopy, clearSelection, focusIn, readSelection, tintSelection, watchEscape, watchSelection, watchWheel } from './domSelection';
import { RxBackBar, type Aside } from './RxBackBar';
import { CARD } from '../blocks/media/video/nowPlaying';
import { RxNoteContext } from './RxNote';
import { RxShowFoot } from './RxShowFoot';
import { RxStripWide } from './RxStripWide';
import type { RxClipCue, RxSelect } from './select';
import { SelectionBar } from './SelectionBar';
import { createSelectionStore } from './selectionStore';
import { litOf, RX_STRIP_ID, stripOf, wordsAt } from './showMe';
import { useAskAgain } from './useAskAgain';
import { useAskRx } from './useAskRx';
import type { HighlightList } from './useHighlights';
import { useKeep } from './useKeep';
import { useRxChecks, type CheckData } from './useRxChecks';
import { useShowMe } from './useShowMe';
import type { ReaderActions } from '../useReaderActions';

const WEB = Platform.OS === 'web';
const NONE: readonly never[] = [];

interface Args {
  slug: string;
  /** The version of the note on screen. */
  version: number;
  /** The blocks this doctor is shown, in order. */
  blocks: readonly Block[];
  ids: readonly string[];
  /** The note's actions (ADR-0009): every move of the screen and every mark of Rx's goes through its dispatcher. */
  actions: ReaderActions;
  /** The note's questions and the doctor's answers, for "Check me". */
  checks: CheckData;
  /** Ask Rx is about to open on this block (`beside`: as the side panel, which moves the column). */
  onOpen: (blockId: string, beside: boolean) => void;
  /** Loads the note again ("Ask again on the new note"). */
  onReload: () => void;
  /** Something else has Ask Rx's place beside the note for now (an explanation): the conversation is kept, unseen. */
  covered: boolean;
  /** The doctor's own highlights in this note, as the note draws them, and the list "Keep them" adds to. */
  kept: KeptMarks;
  highlights: HighlightList;
  /** `onMarks` opens My marks, where room is made when "Keep them" finds the note full; `freed` counts the removals there the server has taken; `toasts`: one toast at a time in the reader. */
  freed: number;
  toasts: NoteToasts;
  onMarks: () => void;
}

/**
 * Ask Rx in the reader (R1-21, slices "text Ask Rx" and "Show me"): the selection in the note, the bar above it, the
 * conversation in the frame the layout seam names (sheet, side panel, docked card), Rx's marks on the note and the
 * strip that walks the doctor through them. The reader places what this returns and tells it of scrolls and touches;
 * it keeps the reader's own render out of the selection's way. Whatever moves the note here is an action (ADR-0009).
 */
export function useReaderRx({ slug, version, blocks, ids, actions, checks: checkData, onOpen, onReload, covered, kept, highlights, freed, toasts, onMarks }: Args) {
  const t = useReaderTheme();
  const frame = useReaderLayout(false).rx;
  const online = useOnline();
  const [store] = useState(createSelectionStore);
  const rx = useAskRx(slug);
  // The part Ask Rx opened on stays tinted until the question is sent: after that the quote in the conversation says
  // it, and a tint left in the note would read as one of Rx's marks without a number. A check opened before any
  // question leaves it lit: it is the line the doctor is being checked on (board Rx2CheckTablet).
  const unasked = !!rx.convo && rx.convo.turns.length === 0;
  const asked = rx.convo && unasked ? anchorKey(rx.convo.picked.anchor) : null;
  // A phone's sheet steps aside while the doctor looks at a section an answer came from: its name, until they go back.
  const [aside, setAside] = useState<Aside | null>(null);
  const { dispatcher } = actions;
  const sm = useShowMe({ dispatcher, convo: rx.convo, version, blocks, beside: frame !== 'sheet' });
  const { show } = sm;
  const keep = useKeep({ slug, version, show, online, list: highlights, kept, freed, toasts, onMarks });
  const checks = useRxChecks({ actions, anchor: rx.convo?.picked.anchor ?? null, change: rx.change, data: checkData, open: rx.convo?.checks ?? NONE, onStart: sm.stop });
  const walking = !!show && show.step !== null;
  const { start: startShow } = sm;
  /** A number of Rx's in the note was tapped: that step, of the answer on show. */
  const onMark = useCallback((n: number) => void (show && startShow(show.turn, n)), [show, startShow]);
  const lit = litOf(show);
  // The part of the note's video Rx is showing: its player offers that part for as long as the show lasts.
  const media = show?.media ?? null;
  const { play: playClip } = sm;
  const shownTurn = show?.turn;
  const clip = useMemo<RxClipCue | null>(
    () => (media?.kind === 'clip' && shownTurn ? { block: media.block, chapter: media.chapter, from: media.from, to: media.to, onPlay: () => void playClip(shownTurn) } : null),
    [media, shownTurn, playClip],
  );
  const select = useMemo<RxSelect>(
    () => ({ store, asked, tint: t.tealTint, marks: actions.marks, rings: actions.rings, labels: actions.labels, kept, clip, lit, onMark, place: actions.place }),
    [store, asked, t.tealTint, actions.marks, actions.rings, actions.labels, kept, clip, lit, onMark, actions.place],
  );
  // A phone's sheet steps aside for the walk. When the walk has ended (Done, Stop) the bar that brings the answer back
  // names the question it answers; the marks, and so the step's words, are gone.
  const stepLabel = show ? wordsAt(show) : null;
  const walked = useRef<string | null>(null);
  const turns = rx.convo?.turns;
  useEffect(() => {
    if (frame !== 'sheet') return void (walked.current = null);
    if (show && stepLabel) {
      walked.current = show.turn;
      setAside({ kicker: 'From Rx’s answer', label: stepLabel });
    } else if (!show && walked.current) {
      const question = turns?.find((x) => x.askId === walked.current)?.question;
      walked.current = null;
      if (question) setAside((a) => (a ? { kicker: 'You asked', label: question } : a));
    }
  }, [frame, show, stepLabel, turns]);
  // The question is sent: the selection it was asked about is let go, in the browser and in the apps.
  useEffect(() => {
    if (unasked || !rx.convo) return;
    store.set(null);
    clearSelection();
  }, [unasked, rx.convo === null, store]);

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

  const asking = rx.convo;
  const reload = useAskAgain({ slug, ids, asking, open: openRx, close, onReload });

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
      setAside({ kicker: 'From Rx’s answer', label: here ? s.label : s.topic.title });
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
  /** Esc on the web: the selection is let go, and its pill with it. */
  const letGo = useCallback(() => {
    if (!store.get()) return;
    store.set(null);
    clearSelection();
  }, [store]);

  const c = rx.convo;
  const note = useMemo(() => ({ slug, blocks, playing: actions.playing }), [slug, blocks, actions.playing]);
  // A new question: a video card of an earlier answer stops (it is out of sight; the note's own player is the doctor's).
  const turnCount = c?.turns.length ?? 0;
  useEffect(() => actions.playing.halt(CARD), [turnCount, actions.playing]);
  const surface = c ? (
    <RxNoteContext.Provider value={note}>
      <AskRx
        frame={frame}
        convo={c}
        version={version}
        online={online}
        onDraft={rx.setDraft}
        onAsk={rx.ask}
        onStop={rx.stop}
        onRetry={rx.retry}
        onReport={rx.report}
        marksOf={sm.marksOf}
        mediaOf={sm.mediaOf}
        played={sm.played}
        onPlay={sm.play}
        onShow={startShow}
        onSource={go}
        checks={checks}
        onReload={reload}
        onClose={close}
      />
    </RxNoteContext.Provider>
  ) : null;
  /** Done or Stop on the strip: beside the note the strip goes, and the web's keyboard goes back to Ask Rx rather than nowhere. */
  const endShow = useCallback(() => {
    if (frame === 'panel') focusIn(ASK_RX_ID);
    stopShow();
  }, [frame, stopShow]);
  // On a phone the bar takes the strip's place after the walk: the web's keyboard goes to it.
  const barAfterWalk = steppedAside && !show && aside?.kicker === 'You asked';
  useEffect(() => {
    if (barAfterWalk) focusIn(RX_STRIP_ID);
  }, [barAfterWalk]);
  /** A phone's sheet has gone: the web's keyboard goes to what took its place under the note (the strip, or the bar), not nowhere. */
  const stripTakesKeys = useCallback(() => void setTimeout(() => focusIn(RX_STRIP_ID), 0), []);
  const strip = { onBack: frame === 'panel' ? sm.back : backToAnswer, onNext: sm.next, onStop: endShow, onPause: sm.pause, onResume: sm.resume, onMoving: sm.setMoving, keep: keep.row };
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
    foot: showFoot ?? (steppedAside ? <RxBackBar aside={aside} onBack={backToAnswer} /> : null),
    overlay:
      frame === 'sheet' ? (
        <AskRxSheet open={!!c && !aside && !walking} onClose={close} onGone={stripTakesKeys}>
          {surface}
        </AskRxSheet>
      ) : null,
    /** Over the foot of the note: what can be done with the selected words and, under it, what "Keep them" kept. */
    pill: (
      <>
        <SelectionBar store={store} quiet={c ? pickedKey(c.picked.anchor) : null} onAsk={start} onResize={reread} onClear={letGo} />
        <KeepFloat floating={keep.floating} onDone={keep.onFloatDone} onUndo={keep.onFloatUndo} column={frame !== 'sheet'} lift={frame !== 'sheet' && !!showFoot} />
      </>
    ),
    close,
    /** The note scrolled: the selection is read again, so its pill goes when the words leave the view and comes back with them. */
    onScroll: reread,
    /** A touch in the note: in the apps it lets go of the selected part (a long press then selects anew); Rx, moving the screen, waits. */
    onTouch: useCallback(() => {
      if (!WEB && store.get()) store.set(null);
      pauseShow();
    }, [store, pauseShow]),
  };
}

const styles = StyleSheet.create({ dock: { flexShrink: 1, minHeight: 0, gap: 12 } });
