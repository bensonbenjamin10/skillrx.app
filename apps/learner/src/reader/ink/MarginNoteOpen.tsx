import type { Block } from '@skillrx/contracts';
import { useReaderLayout } from '@skillrx/ui';
import { Platform } from 'react-native';
import type { InkLine } from './engine';
import { foldedBlocks, foldedLine, foldMargin, nextFolded, writtenAt, type FoldedWhere } from './margin';
import { MarginNoteCard } from './MarginNoteCard';
import { MarginNoteSheet } from './MarginNoteSheet';
import type { PenWiring } from './pen/wiring';

/** A block's folded margin notes, opened from its tab; `at`: the tab in the window (the card stands under it). */
export interface OpenedMargin {
  block: string;
  at: { x: number; y: number; width: number; height: number } | null;
}

interface Props {
  opened: OpenedMargin | null;
  margin: ReadonlyMap<string, readonly InkLine[]>;
  blocks: readonly Block[];
  pen?: PenWiring;
  onOpen: (next: OpenedMargin) => void;
  onClose: () => void;
}

/**
 * A folded margin note, opened (R1-174). On a tablet and the web, a card under its tab with the ink as written, why it
 * is folded, and Close, with "Edit with the pen" where the pen writes (board MarginPortrait; the web is read-only). On a
 * phone, the sheet with the paragraph's first words, the ink, Next note and Done (MarginPhoneOpen).
 */
export function MarginNoteOpen({ opened, margin, blocks, pen, onOpen, onClose }: Props) {
  const layout = useReaderLayout();
  const phone = layout.layoutClass === 'phone';
  const room = { left: layout.marginLeft, right: layout.marginRight };
  const lines = opened ? foldMargin(margin.get(opened.block) ?? [], room, layout.contentWidth, phone).folded : [];
  const where: FoldedWhere = phone ? 'phone' : Platform.OS === 'web' ? 'web' : layout.rx === 'dock' ? 'upright' : 'tablet';
  const line = foldedLine(where, writtenAt(lines));
  if (phone) {
    const next = opened ? nextFolded(foldedBlocks(margin, blocks, room, layout.contentWidth, true), opened.block) : null;
    return <MarginNoteSheet lines={lines} block={blocks.find((b) => b.id === opened?.block)} line={line} onNext={next ? () => onOpen({ block: next, at: null }) : undefined} onClose={onClose} />;
  }
  // The pen writes on a tablet only: "Edit with the pen" opens its tools (the margin note is written where it stands).
  const edit = pen && pen.device === 'tablet' ? () => (onClose(), pen.act({ kind: 'penTouched' })) : undefined;
  return <MarginNoteCard lines={lines} at={opened?.at ?? null} line={line} onEdit={edit} onClose={onClose} />;
}
