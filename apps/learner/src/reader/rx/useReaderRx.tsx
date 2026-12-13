import type { RxSource } from '@skillrx/contracts';
import { useReaderLayout } from '@skillrx/ui';
import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import { useOnline } from '../../network/useOnline';
import { useReaderTheme } from '../theme';
import { anchorKey, pickedKey, type Picked } from './anchor';
import { AskRx } from './AskRx';
import { AskRxSheet } from './AskRxSheet';
import { blockCopy, clearSelection, readSelection, watchSelection } from './domSelection';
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
}

/**
 * Ask Rx in the reader (R1-21, slice "text Ask Rx"): the selection in the note, the bar above it, and the conversation
 * in the frame the layout seam names (sheet, side panel, docked card). The reader places what this returns and tells it
 * of scrolls and touches; it keeps the reader's own render out of the selection's way.
 */
export function useReaderRx({ slug, version, ids, scrollTo, onOpen, onReload }: Args) {
  const t = useReaderTheme();
  const frame = useReaderLayout(false).rx;
  const online = useOnline();
  const [store] = useState(createSelectionStore);
  const rx = useAskRx(slug);
  const asked = rx.convo ? anchorKey(rx.convo.picked.anchor) : null;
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
      openRx(picked);
      if (frame === 'dock') scrollTo(picked.anchor.block);
    },
    [frame, onOpen, openRx, scrollTo],
  );
  const close = useCallback(() => {
    closeRx();
    store.set(null);
    clearSelection();
  }, [closeRx, store]);

  /** A source chip: its section in this note (a phone's sheet gets out of the way), or the other note it names. */
  const go = useCallback(
    (s: RxSource) => {
      if (s.topic.slug !== slug) return router.push({ pathname: '/topic/[slug]', params: { slug: s.topic.slug, at: s.block } });
      if (!ids.includes(s.block)) return;
      if (frame === 'sheet') close();
      scrollTo(s.block);
    },
    [slug, ids, frame, close, scrollTo],
  );

  const c = rx.convo;
  const surface = c ? (
    <AskRx frame={frame} convo={c} version={version} online={online} onDraft={rx.setDraft} onAsk={rx.ask} onStop={rx.stop} onRetry={rx.retry} onReport={rx.report} onSource={go} onReload={onReload} onClose={close} />
  ) : null;

  return {
    select,
    panel: frame === 'panel' ? surface : null,
    dock: frame === 'dock' ? surface : null,
    overlay: (
      <>
        {frame === 'sheet' ? (
          <AskRxSheet open={!!c} onClose={close}>
            {surface}
          </AskRxSheet>
        ) : null}
        <SelectionBar store={store} quiet={c ? pickedKey(c.picked.anchor) : null} onAsk={start} />
      </>
    ),
    close,
    /** The note scrolled: the web's bar follows its selection. */
    onScroll: useCallback(() => {
      if (WEB && store.get()) store.set(readSelection());
    }, [store]),
    /** A touch in the note: in the apps it lets go of the selected part (a long press then selects anew). */
    onTouch: useCallback(() => {
      if (!WEB && store.get()) store.set(null);
    }, [store]),
  };
}
