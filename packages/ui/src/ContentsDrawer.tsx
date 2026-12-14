import { createContext, useContext, type ComponentRef, type ReactNode, type RefObject } from 'react';
import type { View } from 'react-native';
import { SideDrawer } from './SideDrawer';

/**
 * The top bar's one Contents button (board ReaderLayout, rule 4), given by `ReaderScreen` on a tablet and the web: what
 * a press does, whether the list is on screen, and a ref for the button (focus returns there when the drawer closes).
 */
export interface ReaderContentsValue {
  /** `toggle`: the button shows and hides the list beside the note; `drawer`: it opens the list as a drawer over the note. */
  kind: 'toggle' | 'drawer';
  /** Presses the button: shows or hides the list, or opens the drawer. */
  open: () => void;
  /** The list is on screen (beside the note, or in the open drawer): the button is lit. */
  expanded: boolean;
  anchor: RefObject<ComponentRef<typeof View> | null>;
}
export const ReaderContents = createContext<ReaderContentsValue | null>(null);
/** For the top bar's Contents button; null where there is none (a phone, or a note with no sections). */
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
  /** The edge it opens from: left while a panel is open beside the note (the list lives on the left), else right. */
  side?: 'left' | 'right';
}

/** The note's contents over the note (board ReaderPortraitContents, ADR-0013): the one side drawer, titled "Contents". */
export function ContentsDrawer(props: ContentsDrawerProps) {
  return <SideDrawer {...props} label="Contents" title="Contents" closeLabel="Close contents" width={CONTENTS_DRAWER_WIDTH} />;
}
