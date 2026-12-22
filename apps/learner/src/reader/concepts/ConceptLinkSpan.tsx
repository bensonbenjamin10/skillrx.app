import { useContext, useEffect, useRef, useState } from 'react';
import { Platform, Text, type GestureResponderEvent, type StyleProp, type TextStyle } from 'react-native';
import { useGrown } from '../textSize';
import { useReaderTheme } from '../theme';
import { TermBlockContext, useConceptLinks } from './ConceptLinks';
import type { LinkPiece } from './linkPieces';
import { termRect } from './termRect';
import { MISSED_DOT, MISSED_DOT_FACE, MISSED_DOT_WEB } from '../blocks/runText';

const web = Platform.OS === 'web';
/** A click waits this long on the web, so a double-click selects the term for Ask Rx instead of opening its peek. */
const DOUBLE_MS = 240;

interface Props {
  text: string;
  slug: string;
  style: StyleProp<TextStyle>;
  /** Where a cut link's words fall in it (`linkPieces`). */
  piece?: LinkPiece | null;
  /** The link's own place in the note: only the link she opened is tinted. */
  at: string;
  /** The apps: the part's long press (select it for Ask Rx), which the link's touch would otherwise swallow. */
  onLongPress?: (e: GestureResponderEvent) => void;
}

/**
 * A concept's words in the note (board LinkStates, "The link in the note"): ink text over a dotted grey underline, never
 * teal (teal is Rx's marks and the reading line). Missed in two questions or more: a double underline and an amber dot
 * after the term. While its peek is up the term is tinted. A tap (a click, or Enter from the keys on the web) opens the
 * peek; there is no hover; a double-click selects the words, as anywhere in the note. On the web the focused link has
 * a teal ring. With no live home the words are plain text: a link that does nothing is worse than none. One link is
 * named, and reached by the keys, once, on its first piece, and dotted once, after its last; every piece opens it.
 */
export function ConceptLinkSpan({ text, slug, style, piece, at, onLongPress }: Props) {
  const t = useReaderTheme();
  const grow = useGrown();
  const links = useConceptLinks();
  const block = useContext(TermBlockContext);
  const [focused, setFocused] = useState(false);
  const wait = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => void (wait.current && clearTimeout(wait.current)), []);
  const look = links?.look(slug) ?? null;
  if (!links || !look) return <Text style={style}>{text}</Text>;
  const missed = look === 'missed';
  const open = links.openKey === at;
  const first = piece?.first ?? true;
  const whole = piece?.whole ?? text;
  const go = (e: { currentTarget?: unknown; nativeEvent?: unknown }) => links.open(slug, termRect(e as never), at, e.currentTarget, block);
  const press = (e: GestureResponderEvent) => {
    if (!web) return go(e);
    // A second or third click (the browser counts them) is a double- or triple-click: it selects words, and the peek stays shut.
    if (wait.current || ((e.nativeEvent as { detail?: number }).detail ?? 1) > 1) {
      if (wait.current) clearTimeout(wait.current);
      wait.current = null;
      return;
    }
    const was = { currentTarget: e.currentTarget, nativeEvent: { clientX: (e.nativeEvent as { clientX?: number }).clientX, clientY: (e.nativeEvent as { clientY?: number }).clientY } };
    wait.current = setTimeout(() => {
      wait.current = null;
      go(was);
    }, DOUBLE_MS);
  };
  const keys = !first
    ? HIDDEN
    : web
      ? ({
          focusable: true,
          // The ring is for the keyboard: a click that leaves the focus here (closing the peek) draws none.
          onFocus: (e: { target?: { matches?: (q: string) => boolean } }) => setFocused(!!e.target?.matches?.(':focus-visible')),
          onBlur: () => setFocused(false),
          onKeyDown: (e: { key: string; currentTarget: unknown; preventDefault: () => void }) => e.key === 'Enter' && (e.preventDefault(), go({ currentTarget: e.currentTarget })),
        } as object)
      : null;
  return (
    <>
      <Text
        accessibilityRole={first ? 'link' : undefined}
        accessibilityLabel={first ? (missed ? `${whole}, a concept you have missed in questions` : `${whole}, a concept`) : undefined}
        accessibilityHint={first ? 'Opens what it means' : undefined}
        onPress={press}
        onLongPress={onLongPress}
        suppressHighlighting
        style={[style, open ? { backgroundColor: t.track } : null, web ? CURSOR : null, focused ? { ...RING, outlineColor: t.teal } : null]}
        {...keys}
      >
        <Text style={missed ? { textDecorationLine: 'underline', textDecorationStyle: 'double', textDecorationColor: t.ink } : { textDecorationLine: 'underline', textDecorationStyle: 'dotted', textDecorationColor: t.ring }}>{text}</Text>
      </Text>
      {missed && (piece?.last ?? true) ? <Text aria-hidden style={grow([style, { color: t.amber }, web ? DOT_WEB : DOT])} {...NOT_TEXT}>{MISSED_DOT}</Text> : null}
    </>
  );
}

// The dot is not the note's text: a selection for Ask Rx reads nothing for it (`domSelection.ts`).
const NOT_TEXT = web ? ({ dataSet: { rxtext: '' } } as object) : null;
// A later piece of a cut link: heard and reached as part of the first.
const HIDDEN = (web ? { 'aria-hidden': true } : { accessible: false, importantForAccessibility: 'no' }) as object;
const CURSOR = { cursor: 'pointer' } as object;
// The focused link on the web (board LinkStates, "Web"): a teal rounded ring, not the browser's 1 px outline.
const RING = { outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 2, borderRadius: 4 } as object;
// The amber dot sits small and high after the term, as drawn; the apps cannot raise a run, so it is only smaller there.
const DOT = MISSED_DOT_FACE;
const DOT_WEB = MISSED_DOT_WEB;
