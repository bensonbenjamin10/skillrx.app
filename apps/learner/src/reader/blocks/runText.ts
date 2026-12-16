import { font, type } from '@skillrx/tokens';

/**
 * The characters the reader draws for runs that are not the note's own text, and their faces (R1-178 M2: My marks' ink
 * crop lays a paragraph out with the very same runs, so its lines break where the reader's did). Pure.
 */

/**
 * A play link's chip (`PlayLinkSpan`): a play mark, the words with non-breaking spaces (one unbroken run) and, in the
 * apps, spaces standing in for the chip's padding. `playing`: the "Playing 0:12–0:40" label while its part plays.
 */
export function playChipText(text: string, web: boolean, playing: string | null = null): string {
  const mark = playing ? (web ? '\u275a\u275a ' : ' \u275a\u275a ') : web ? '\u25ba\u2009' : '\u2002\u25ba\u2009';
  return `${mark}${(playing ?? text).replace(/ /g, '\u00a0')}${web ? '' : '\u2002'}`;
}
/** The chip's face, in the UI font at the label size. */
export const PLAY_CHIP_FACE = { fontFamily: font.uiSemibold, fontSize: type.label.size } as const;
/** Web only (inline padding does not move the lines): the chip's own padding. */
export const PLAY_CHIP_WEB = { borderRadius: 8, paddingHorizontal: 9, paddingVertical: 3, whiteSpace: 'nowrap' } as object;

/** The amber dot after a concept missed in two questions or more (`ConceptLinkSpan`), and its face. */
export const MISSED_DOT = '\u200a\u2022';
export const MISSED_DOT_FACE = { fontSize: type.small.size, fontFamily: font.uiSemibold } as const;
/** The web raises the dot, as drawn (the apps cannot raise a run). */
export const MISSED_DOT_WEB = { ...MISSED_DOT_FACE, verticalAlign: 'super', lineHeight: 0 } as object;

/** A page ref after a block's last line (`PageRef`): "  H21 p.134", small, in the UI face. */
export const pageRefText = (label: string): string => `  ${label}`;
export const PAGE_REF_FACE = { fontFamily: font.ui, fontSize: type.small.size, letterSpacing: 0 } as const;
