import type { Block } from '@skillrx/contracts';
import { useReaderLayout } from '@skillrx/ui';
import { Platform } from 'react-native';
import type { InkLine } from './engine';
import { foldedBlocks, foldedLine, foldedWhereOf, foldMargin, nextFolded, writtenAt, type FoldedWhere } from './margin';
import { MarginNoteCard } from './MarginNoteCard';
import { MarginNoteSheet } from './MarginNoteSheet';

/** A block's folded margin notes, opened from its tab; `at`: the tab in the window (the card stands under it). */
export interface OpenedMargin {
  block: string;
  at: { x: number; y: number; width: number; height: number } | null;
}

interface Props {
  opened: OpenedMargin | null;
  margin: ReadonlyMap<string, readonly InkLine[]>;
  blocks: readonly Block[];
  /** "Edit with the pen": where the pen writes (a tablet); it shows the note in place while the tools are out (M1). */
  onEdit?: () => void;
  /** Delete (R1-177, D-87): erases the note's strokes, as shown; absent where nothing can erase them. */
  onDelete?: (lines: readonly InkLine[], byKeys: boolean) => void;
  onOpen: (next: OpenedMargin) => void;
  onClose: () => void;
}

/**
 * A folded margin note, opened (R1-174). On a tablet and the web, a card under its tab with the ink as written, why it
 * is folded, Delete, and Close, with "Edit with the pen" where the pen writes (boards MarginPortrait, DeleteCard; the web
 * writes no ink, but its Delete erases). On a phone, the sheet with the paragraph's first words, Delete, the ink, Next
 * note and Done (MarginPhoneOpen, DeletePhone).
 */
export function MarginNoteOpen({ opened, margin, blocks, onEdit, onDelete, onOpen, onClose }: Props) {
  const layout = useReaderLayout();
  const phone = layout.layoutClass === 'phone';
  const room = { left: layout.marginLeft, right: layout.marginRight };
  const lines = opened ? foldMargin(margin.get(opened.block) ?? [], room, layout.contentWidth, phone).folded : [];
  const where: FoldedWhere = phone ? 'phone' : Platform.OS === 'web' ? 'web' : layout.rx === 'dock' ? 'upright' : 'tablet';
  const line = foldedLine(foldedWhereOf(where, lines, Platform.OS), writtenAt(lines));
  if (phone) {
    const next = opened ? nextFolded(foldedBlocks(margin, blocks, room, layout.contentWidth, true), opened.block) : null;
    return <MarginNoteSheet lines={lines} block={blocks.find((b) => b.id === opened?.block)} line={line} onDelete={onDelete && ((byKeys) => onDelete(lines, byKeys))} onNext={next ? () => onOpen({ block: next, at: null }) : undefined} onClose={onClose} />;
  }
  return <MarginNoteCard lines={lines} at={opened?.at ?? null} line={line} onEdit={onEdit} onDelete={onDelete && ((byKeys) => onDelete(lines, byKeys))} onClose={onClose} />;
}
