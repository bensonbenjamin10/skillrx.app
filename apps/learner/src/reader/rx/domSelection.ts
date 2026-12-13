import { pickedFrom } from './anchor';
import type { SelectionAt } from './selectionStore';

/**
 * The browser's own text selection, read as a place in the note (web only; the apps use `domSelection.native.ts`).
 * Each part of the note that can be asked about is one element marked `data-rxb` (its block), `data-rxp` (row, item or
 * node) and `data-rxc` (table cell); its children are the part's runs in order, so a run's place in the stored text is
 * the length of the runs before it. A run drawn with other characters than it stores (a play link's chip) carries its
 * stored text in `data-rxtext` and is selected whole.
 */
const PART = '[data-rxb]';

const element = (n: Node | null): Element | null => (!n ? null : n.nodeType === 1 ? (n as Element) : n.parentElement);
const partOf = (n: Node | null): HTMLElement | null => element(n)?.closest<HTMLElement>(PART) ?? null;
const stored = (n: Node): string | undefined => (n.nodeType === 1 ? (n as HTMLElement).dataset.rxtext : undefined);
const textOf = (n: Node): string => stored(n) ?? n.textContent ?? '';

/** How many characters of the part's stored text come before a point of the selection inside it. */
function offsetIn(part: HTMLElement, node: Node, offset: number, end: boolean): number {
  const kids = Array.from(part.childNodes);
  if (node === part) return kids.slice(0, offset).reduce((n, k) => n + textOf(k).length, 0);
  let run: Node = node;
  while (run.parentNode && run.parentNode !== part) run = run.parentNode;
  const before = kids.slice(0, kids.indexOf(run as ChildNode)).reduce((n, k) => n + textOf(k).length, 0);
  const whole = stored(run);
  if (whole !== undefined) return before + (end ? whole.length : 0);
  const r = document.createRange();
  r.selectNodeContents(run);
  r.setEnd(node, offset);
  return before + r.toString().length;
}

/**
 * The selection as a part of the note and a range in it, and where it is in the window. A selection that runs over
 * several parts is taken in the part it starts in, to that part's end. Null: nothing selected, or nothing of a note.
 */
export function readSelection(): SelectionAt | null {
  const sel = typeof window === 'undefined' ? null : window.getSelection();
  if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return null;
  const range = sel.getRangeAt(0);
  const first = partOf(range.startContainer);
  const last = partOf(range.endContainer);
  const part = first ?? last;
  if (!part) return null;
  const text = Array.from(part.childNodes).map(textOf).join('');
  const start = first === part ? offsetIn(part, range.startContainer, range.startOffset, false) : 0;
  const end = last === part ? offsetIn(part, range.endContainer, range.endOffset, true) : text.length;
  const { rxb, rxp, rxc } = part.dataset;
  const picked = pickedFrom({ block: rxb ?? '', part: rxp || undefined, cell: rxc ? Number(rxc) : undefined }, text, start, end);
  const box = range.getBoundingClientRect();
  if (!picked || (box.width === 0 && box.height === 0)) return null;
  return { picked, at: { x: box.left + box.width / 2, top: box.top, bottom: box.bottom } };
}

export function watchSelection(onChange: () => void): () => void {
  document.addEventListener('selectionchange', onChange);
  return () => document.removeEventListener('selectionchange', onChange);
}

/**
 * No copying of a note's text in release 1 (the note is licensed textbook content; Benson, 13 Dec 2026): selecting is
 * for Ask Rx. A copy that holds any part of a note is stopped; everything else on the page copies as usual.
 */
export function blockCopy(): () => void {
  const stop = (e: ClipboardEvent) => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return;
    const range = sel.getRangeAt(0);
    const inside = partOf(range.startContainer) ?? partOf(range.endContainer);
    const around = element(range.commonAncestorContainer);
    if (inside || (around && Array.from(around.querySelectorAll(PART)).some((p) => range.intersectsNode(p)))) e.preventDefault();
  };
  document.addEventListener('copy', stop);
  document.addEventListener('cut', stop);
  return () => {
    document.removeEventListener('copy', stop);
    document.removeEventListener('cut', stop);
  };
}

export function clearSelection(): void {
  if (typeof window !== 'undefined') window.getSelection()?.removeAllRanges();
}
