import type { RxSource } from '@skillrx/contracts';
import { useReaderLayout } from '@skillrx/ui';
import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, Platform } from 'react-native';
import { useOnline } from '../../network/useOnline';
import { useReaderTheme } from '../theme';
import { anchorKey, pickedKey, type Picked } from './anchor';
import { ASK_RX_ID, AskRx } from './AskRx';
import { AskRxSheet } from './AskRxSheet';
import { carry } from './carry';
import { blockCopy, clearSelection, partText, readSelection, watchEscape, watchSelection } from './domSelection';
import { RxBackBar } from './RxBackBar';
import type { RxSelect } from './select';
import { SelectionBar } from './SelectionBar';
import { createSelectionStore } from './selectionStore';
import { useAskRx } from './useAskRx';

const WEB = Platform.OS === 'web';

interface Args {
  slug: string;
  /** The version of the note on screen. */
  version: number;
  /** The blocks this doctor is shown, in order. */
  ids: readonly string[];
  scrollTo: (blockId: string) => void;
  /** Ask Rx is about to open on this block (`beside`: as the side panel, which moves the column). */
  onOpen: (blockId: string, beside: boolean) => void;
  /** Loads the note again ("Ask again on the new note"). */
  onReload: () => void;
  /** Something else has Ask Rx's place beside the note for now (an explanation): the conversation is kept, unseen. */
  covered: boolean;
}

/**
 * Ask Rx in the reader (R1-21, slice "text Ask Rx"): the selection in the note, the bar above it, and the conversation
 * in the frame the layout seam names (sheet, side panel, docked card). The reader places what this returns and tells it
 * of scrolls and touches; it keeps the reader's own render out of the selection's way.
 */
export function useReaderRx({ slug, version, ids, scrollTo, onOpen, onReload, covered }: Args) {
  const t = useReaderTheme();
  const frame = useReaderLayout(false).rx;
  const online = useOnline();
  const [store] = useState(createSelectionStore);
  const rx = useAskRx(slug);
  const asked = rx.convo ? anchorKey(rx.convo.picked.anchor) : null;
  // A phone's sheet steps aside while the doctor looks at a section an answer came from: its name, until they go back.
  const [aside, setAside] = useState<string | null>(null);
  const select = useMemo<RxSelect>(() => ({ store, asked, tint: t.tealTint }), [store, asked, t.tealTint]);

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

  const { open: openRx, close: closeRx } = rx;
  const start = useCallback(
    (picked: Picked) => {
      onOpen(picked.anchor.block, frame === 'panel');
      setAside(null);
      openRx(picked);
      if (frame === 'dock') scrollTo(picked.anchor.block);
    },
    [frame, onOpen, openRx, scrollTo],
  );
  const close = useCallback(() => {
    closeRx();
    setAside(null);
    store.set(null);
    clearSelection();
  }, [closeRx, store]);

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
  useEffect(() => {
    if (!steppedAside || WEB) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setAside(null);
      return true;
    });
    return () => sub.remove();
  }, [steppedAside]);

  /** A source chip: its section in this note (a phone's sheet steps aside, to come back), or the other note it names. */
  const go = useCallback(
    (s: RxSource) => {
      const here = s.topic.slug === slug;
      if (here && !ids.includes(s.block)) return;
      // A phone's sheet would stay over whatever comes next (the section, or the other note pushed over this one).
      if (frame === 'sheet') setAside(here ? s.label : s.topic.title);
      if (here) scrollTo(s.block);
      else router.push({ pathname: '/topic/[slug]', params: { slug: s.topic.slug, at: s.block } });
    },
    [slug, ids, frame, scrollTo],
  );

  const reread = useCallback(() => {
    if (WEB && store.get()) store.set(readSelection());
  }, [store]);

  const c = rx.convo;
  const surface = c ? (
    <AskRx frame={frame} convo={c} version={version} online={online} onDraft={rx.setDraft} onAsk={rx.ask} onStop={rx.stop} onRetry={rx.retry} onReport={rx.report} onSource={go} onReload={reload} onClose={close} />
  ) : null;

  return {
    select,
    panel: frame === 'panel' ? surface : null,
    dock: frame === 'dock' ? surface : null,
    /** Docked under the note on a phone while the sheet is aside. */
    foot: steppedAside ? <RxBackBar label={aside} onBack={() => setAside(null)} /> : null,
    overlay: (
      <>
        {frame === 'sheet' ? (
          <AskRxSheet open={!!c && !aside} onClose={close}>
            {surface}
          </AskRxSheet>
        ) : null}
        <SelectionBar store={store} quiet={c ? pickedKey(c.picked.anchor) : null} onAsk={start} onResize={reread} />
      </>
    ),
    close,
    /** The note scrolled: the web's bar follows its selection. */
    onScroll: reread,
    /** A touch in the note: in the apps it lets go of the selected part (a long press then selects anew). */
    onTouch: useCallback(() => {
      if (!WEB && store.get()) store.set(null);
    }, [store]),
  };
}
