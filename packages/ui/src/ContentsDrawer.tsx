import { createContext, useContext, type ComponentRef, type ReactNode, type RefObject } from 'react';
import type { View } from 'react-native';
import { SideDrawer } from './SideDrawer';

/**
 * The note's contents as a drawer, given by `ReaderScreen` where the section list is not beside the column: how to open
 * it, whether it is open, and a ref for the button that opens it (focus returns there when it closes).
 */
export interface ReaderContentsValue {
  open: () => void;
  expanded: boolean;
  anchor: RefObject<ComponentRef<typeof View> | null>;
}
export const ReaderContents = createContext<ReaderContentsValue | null>(null);
/** For the top bar's Contents button; null where the section list is already on screen (or on a phone). */
export const useReaderContents = (): ReaderContentsValue | null => useContext(ReaderContents);

/** The drawer's width: the board's 360, never more than the window less a strip of the note. */
export const CONTENTS_DRAWER_WIDTH = 360;

export interface ContentsDrawerProps {
  open: boolean;
  onClose: () => void;
  /** The section list (it closes the drawer when a section is picked). */
  children: ReactNode;
  /** The page colour of the reading theme, the colours of its scrim, lines and the ✕. */
  background: string;
  scrim: string;
  edge?: string;
  ink?: string;
  /** The button that opened it: focus returns there on close. */
  anchor?: RefObject<ComponentRef<typeof View> | null>;
}

/** The note's contents over the note (board ReaderPortraitContents, ADR-0013): the one side drawer, titled "Contents". */
export function ContentsDrawer(props: ContentsDrawerProps) {
  return <SideDrawer {...props} label="Contents" title="Contents" closeLabel="Close contents" width={CONTENTS_DRAWER_WIDTH} />;
}
