import { useEffect, useMemo, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Platform, type View } from 'react-native';
import { ContentsDrawer, type ContentsDrawerProps, type ReaderContentsValue } from './ContentsDrawer';
import { Sheet, type SheetColors } from './Sheet';
import { useReaderLayout } from './useLayout';

/** Closes the contents. `then`: what to open next, once a phone's sheet has gone (iOS drops a sheet opened over another). */
export type CloseContents = (then?: () => void) => void;

interface Args {
  sections?: ReactNode | ((close: CloseContents) => ReactNode);
  listHidden: boolean;
  onListHidden?: (hidden: boolean) => void;
}

type Over = Pick<ContentsDrawerProps, 'background' | 'scrim' | 'edge' | 'ink' | 'side'> & { sheetColors?: SheetColors };

/**
 * The bar's one Contents button (board ReaderLayout, rule 4; ADR-0035). Where the list can stand beside the column it
 * shows it and puts it away; elsewhere it opens it over the note: as a drawer on a tablet held upright (ADR-0013), or
 * from the left while an open panel has the list's room (rule 3), and as the bottom sheet on a phone. `list`: the list
 * itself; `over`: the drawer or the sheet, whichever this window uses.
 */
export function useContents({ sections, listHidden, onListHidden }: Args) {
  const button = useReaderLayout().contents;
  const [open, setOpen] = useState(false);
  const sheet = button === 'sheet';
  const covers = button !== 'toggle' && !!sections;
  const toggle = button === 'toggle' && !!sections && !!onListHidden;
  useEffect(() => {
    if (!covers) setOpen(false);
  }, [covers]);
  const anchor = useRef<ComponentRef<typeof View>>(null);
  const value = useMemo<ReaderContentsValue | null>(
    () => (covers ? { kind: 'drawer', open: () => setOpen(true), expanded: open, anchor } : toggle ? { kind: 'toggle', open: () => onListHidden?.(!listHidden), expanded: !listHidden, anchor } : null),
    [covers, open, toggle, listHidden, onListHidden],
  );
  const after = useRef<(() => void) | undefined>(undefined);
  const close: CloseContents = (then) => {
    // Android has no word of a sheet gone, and needs none: it opens one over another.
    const waits = sheet && open && Platform.OS !== 'android';
    after.current = waits ? then : undefined;
    setOpen(false);
    if (!waits) then?.();
  };
  const gone = () => {
    const next = after.current;
    after.current = undefined;
    if (next) setTimeout(next, 0);
  };
  const list = typeof sections === 'function' ? sections(close) : sections;
  const over = ({ sheetColors, ...drawer }: Over) => {
    if (!sections) return null;
    if (sheet)
      return (
        <Sheet open={open} onClose={() => setOpen(false)} closeLabel="Close contents" accessibilityLabel="Contents" colors={sheetColors} ownClose onDismiss={gone}>
          {list}
        </Sheet>
      );
    // Kept while the button's kind changes under an open drawer (a window widened): it closes and hands the keyboard back.
    return (
      <ContentsDrawer open={covers && open} onClose={() => setOpen(false)} anchor={anchor} {...drawer}>
        {list}
      </ContentsDrawer>
    );
  };
  return { value, list, open, over };
}
