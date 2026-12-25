import type { SelectionAt } from './selectionStore';

/** The apps have no document: a long press selects a part there (`useAnchorProps`). */
export const readSelection = (): SelectionAt | null => null;
export const watchSelection = (_onChange: () => void): (() => void) => () => {};
export const blockCopy = (): (() => void) => () => {};
export const clearSelection = (): void => {};
export const watchSelecting = (_id: string, _on: { dragging: (down: boolean) => void; escape: () => void }): (() => void) => () => {};
export const watchEscape = (_id: string, _onEscape: () => void): (() => void) => () => {};
export const focusIn = (_id: string): void => {};
export const partText = (_a: { block: string; part?: string; cell?: number }): string => '';
export const watchWheel = (_node: unknown, _onWheel: () => void): (() => void) => () => {};
export const tintSelection = (_tint: string): (() => void) => () => {};
export const holdSelectionTint = (): (() => void) => () => {};
export const focusNoteIfLost = (): void => {};
export const keysOutsideDialog = (): boolean => false;
