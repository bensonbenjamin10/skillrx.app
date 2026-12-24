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
/** The note itself (set on its column by the reader): none of its text is copied or dragged, anchored or not. */
const NOTE = '[data-rxnote]';

const element = (n: Node | null): Element | null => (!n ? null : n.nodeType === 1 ? (n as Element) : n.parentElement);
const partOf = (n: Node | null): HTMLElement | null => element(n)?.closest<HTMLElement>(PART) ?? null;
const stored = (n: Node): string | undefined => (n.nodeType === 1 ? (n as HTMLElement).dataset.rxtext : undefined);
/** A node's text as the note stores it: an element with stored text counts as that, at any depth (a link's dot). */
const textOf = (n: Node): string => {
  const own = stored(n);
  if (own !== undefined) return own;
  if (n.nodeType === 3) return n.textContent ?? '';
  return n.nodeType === 1 ? Array.from(n.childNodes).map(textOf).join('') : '';
};

/** The characters of `root`'s stored text before the point (`node`, `offset`), the DOM's way of naming a point. */
function charsBefore(root: Node, node: Node, offset: number): number {
  let n = 0;
  let done = false;
  const walk = (k: Node): void => {
    if (done) return;
    if (k === node) {
      n += k.nodeType === 3 ? offset : Array.from(k.childNodes).slice(0, offset).reduce((m, c) => m + textOf(c).length, 0);
      done = true;
    } else if (k.contains(node)) k.childNodes.forEach(walk);
    else n += textOf(k).length;
  };
  walk(root);
  return n;
}

/** How many characters of the part's stored text come before a point of the selection inside it. */
function offsetIn(part: HTMLElement, node: Node, offset: number, end: boolean): number {
  // A point inside an element with stored text is taken at its start or end: it is selected whole.
  const whole = element(node)?.closest<HTMLElement>('[data-rxtext]');
  if (whole && whole !== part && part.contains(whole)) return charsBefore(part, whole, 0) + (end ? (whole.dataset.rxtext ?? '').length : 0);
  return charsBefore(part, node, offset);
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
 * The web only, for the selection's pill (`id`). `dragging`: a pointer is down outside the pill (a selection may be
 * growing), then lifted. Only the main button counts; a touch that the browser takes over to scroll (`pointercancel`)
 * is still down until the finger lifts; a menu or another window taking the pointer ends it. `escape`: Esc pressed
 * while the keyboard is on the page, in the note or on the pill, which lets the selection go. Esc anywhere else (a
 * sheet, a menu, Ask Rx, the top bar) is that thing's own. Tab, from the same places while words are selected, goes to
 * the pill first: in page order the pill comes after the whole note, so Tab alone would walk away from the selection.
 */
export function watchSelecting(id: string, on: { dragging: (down: boolean) => void; escape: () => void }): () => void {
  const pill = () => document.getElementById(id);
  const down = (e: PointerEvent) => {
    if (e.button === 0 && !pill()?.contains(e.target as Node | null)) on.dragging(true);
  };
  const up = () => on.dragging(false);
  const cancelled = (e: PointerEvent) => {
    if (e.pointerType !== 'touch') up();
  };
  /** The keyboard is where a selection in the note is worked from: the page, the note, or the pill. */
  const here = (): boolean => {
    const at = document.activeElement;
    const note = document.querySelector(NOTE);
    return !at || at === document.body || !!pill()?.contains(at) || !!at.closest(NOTE) || (!!note && at.contains(note));
  };
  const key = (e: KeyboardEvent) => {
    if (e.defaultPrevented || !here()) return;
    if (e.key === 'Escape') return on.escape();
    const action = pill()?.querySelector<HTMLElement>('[role="button"]');
    if (e.key !== 'Tab' || e.shiftKey || e.altKey || e.ctrlKey || e.metaKey || !action || pill()?.contains(document.activeElement)) return;
    e.preventDefault();
    action.focus();
  };
  const doc: [string, EventListener, boolean][] = [
    ['pointerdown', down as EventListener, true],
    ['pointerup', up, true],
    ['pointercancel', cancelled as EventListener, true],
    ['touchend', up, true],
    ['touchcancel', up, true],
    ['contextmenu', up, true],
    ['keydown', key as EventListener, false],
  ];
  doc.forEach(([name, fn, capture]) => document.addEventListener(name, fn, capture));
  window.addEventListener('blur', up);
  return () => {
    doc.forEach(([name, fn, capture]) => document.removeEventListener(name, fn, capture));
    window.removeEventListener('blur', up);
  };
}

/**
 * No copying of a note's text in release 1 (the note is licensed textbook content; Benson, 13 Dec 2026): selecting is
 * for Ask Rx. A copy or a drag that holds any of the note is stopped; everything else on the page (the doctor's own
 * question, Rx's answer) copies as usual.
 */
export function blockCopy(): () => void {
  const inNote = (n: Node | null) => !!element(n)?.closest(NOTE);
  const stop = (e: Event) => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return;
    const range = sel.getRangeAt(0);
    const around = element(range.commonAncestorContainer);
    if (inNote(range.startContainer) || inNote(range.endContainer) || (around && Array.from(around.querySelectorAll(NOTE)).some((p) => range.intersectsNode(p)))) e.preventDefault();
  };
  const events = ['copy', 'cut', 'dragstart'] as const;
  events.forEach((name) => document.addEventListener(name, stop));
  return () => events.forEach((name) => document.removeEventListener(name, stop));
}

/**
 * Esc closes Ask Rx beside the note only while the keyboard is inside the element `id` (the panel or the docked card).
 * Esc anywhere else is that thing's own: a menu, an explanation, the contents, the note, another screen. (A text field
 * keeps its keys to itself on the web, so the composer closes on Esc by its own handler.)
 */
export function watchEscape(id: string, onEscape: () => void): () => void {
  const key = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && !e.defaultPrevented && !!document.getElementById(id)?.contains(document.activeElement)) onEscape();
  };
  document.addEventListener('keydown', key);
  return () => document.removeEventListener('keydown', key);
}

/** Puts the keyboard on the element `id` (Ask Rx while Rx reads and the field is away), unless it is already inside. */
export function focusIn(id: string): void {
  const el = document.getElementById(id);
  if (el && !el.contains(document.activeElement)) el.focus();
}

/**
 * The keyboard's place when the thing it was on has gone from the page (a row that was removed, a toast that left):
 * the element `id`, so its Esc and Tab still work. Does nothing while the keyboard is on something.
 */
export function focusIfLost(id: string): void {
  const at = document.activeElement;
  if (!at || at === document.body) document.getElementById(id)?.focus();
}

/**
 * The keyboard's place when what had it over the note has gone (a line whose action was taken from the keyboard, the
 * save sheet, Ask Rx beside the note): the part of the note at the top of the view, so Tab goes on from the reading
 * (from the note's start it would take the page back to its top) and the scroll keys still work. That part takes the
 * keyboard only for this: it is no stop for a click once the keyboard has moved on. Does nothing while the keyboard is
 * on something.
 */
export function focusNoteIfLost(): void {
  const at = document.activeElement;
  const note = document.querySelector<HTMLElement>(NOTE);
  if (!note || (at && at !== document.body)) return;
  const place = Array.from(note.querySelectorAll<HTMLElement>(PART)).find((e) => e.getBoundingClientRect().top >= 0) ?? note;
  if (!place.hasAttribute('tabindex')) {
    place.setAttribute('tabindex', '-1');
    place.style.outline = 'none';
    place.addEventListener('blur', () => place.removeAttribute('tabindex'), { once: true });
  }
  place.focus({ preventScroll: true });
}

/** The keyboard is on the page and not in an open sheet or card. */
export const keysOutsideDialog = (): boolean => !document.activeElement?.closest('[role="dialog"]');

/** What has the keyboard now, and a way to give it back later if it is still on the page and the keyboard is nowhere. */
export function rememberFocus(): () => void {
  const from = document.activeElement;
  return () => {
    const at = document.activeElement;
    if (from instanceof HTMLElement && from.isConnected && (!at || at === document.body)) from.focus();
  };
}

/** The words of a part as the page holds them (for the quote when Ask Rx reopens on a reloaded note); '' if it is not there. */
export function partText(a: { block: string; part?: string; cell?: number }): string {
  const all = Array.from(document.querySelectorAll<HTMLElement>(PART));
  const el = all.find((e) => e.dataset.rxb === a.block && (e.dataset.rxp ?? '') === (a.part ?? '') && (e.dataset.rxc ?? '') === (a.cell === undefined ? '' : String(a.cell)));
  return el ? Array.from(el.childNodes).map(textOf).join('').trim() : '';
}

export function clearSelection(): void {
  if (typeof window !== 'undefined') window.getSelection()?.removeAllRanges();
}

/** The doctor turning the wheel over `node` (the note): scrolling by hand, which no touch tells of on the web. */
export function watchWheel(node: unknown, onWheel: () => void): () => void {
  const el = node as HTMLElement | null;
  if (!el?.addEventListener) return () => undefined;
  el.addEventListener('wheel', onWheel, { passive: true });
  return () => el.removeEventListener('wheel', onWheel);
}

/** The name of the tint that stands in for a selection the browser has let go of (`holdSelectionTint`). */
const HELD = 'rx-held';
type Highlights = { set: (name: string, highlight: unknown) => void; delete: (name: string) => void };

/**
 * The colour of selected text in the note (the browser's own blue otherwise): Rx's tint, as the apps show a selected
 * part (design pass on PR 63, M1). The same tint for words that are held. The rules are on the page while the reader is open.
 */
export function tintSelection(tint: string): () => void {
  const style = document.createElement('style');
  style.textContent = `${NOTE} ::selection{background:${tint}} ::highlight(${HELD}){background-color:${tint}}`;
  document.head.appendChild(style);
  return () => style.remove();
}

/**
 * Keeps the selected words tinted while something over the note takes the browser's selection from them (the save
 * sheet: a tap or a field in it clears the page's selection). Returns what ends it. A browser without the CSS custom
 * highlight API keeps its selection for as long as it does, as before.
 */
export function holdSelectionTint(): () => void {
  const sel = window.getSelection();
  const css = (globalThis as unknown as { CSS?: { highlights?: Highlights } }).CSS?.highlights;
  const Make = (globalThis as unknown as { Highlight?: new (...ranges: Range[]) => unknown }).Highlight;
  if (!sel || sel.rangeCount === 0 || sel.isCollapsed || !css || !Make) return () => undefined;
  css.set(HELD, new Make(sel.getRangeAt(0).cloneRange()));
  return () => css.delete(HELD);
}
