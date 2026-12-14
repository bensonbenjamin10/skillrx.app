import { font, type } from '@skillrx/tokens';
import { Platform, Text, type StyleProp, type TextStyle } from 'react-native';
import { useReaderTheme } from '../theme';
import { useConceptLinks } from './ConceptLinks';
import type { LinkPiece } from './linkPieces';
import { termRect } from './termRect';

const web = Platform.OS === 'web';

/**
 * A concept's words in the note (board LinkStates, "The link in the note"): ink text over a dotted grey underline, never
 * teal (teal is Rx's marks and the reading line). Missed in two questions or more: a double underline and an amber dot
 * after the term. While its peek is up the term is tinted. A tap (a click, or Enter from the keys on the web) opens the
 * peek; there is no hover. With no live home the words are plain text: a link that does nothing is worse than none.
 * `piece`: where a cut link's words fall in it (`linkPieces`): one link is named, and reached by the keys, once, on its
 * first piece, and dotted once, after its last; every piece opens it.
 */
export function ConceptLinkSpan({ text, slug, style, piece }: { text: string; slug: string; style: StyleProp<TextStyle>; piece?: LinkPiece | null }) {
  const t = useReaderTheme();
  const links = useConceptLinks();
  const look = links?.look(slug) ?? null;
  if (!links || !look) return <Text style={style}>{text}</Text>;
  const missed = look === 'missed';
  const open = links.openSlug === slug;
  const press = (e: unknown) => links.open(slug, termRect(e as never));
  const first = piece?.first ?? true;
  const whole = piece?.whole ?? text;
  const keys = !first ? HIDDEN : web ? ({ focusable: true, onKeyDown: (e: { key: string; currentTarget: unknown; preventDefault: () => void }) => e.key === 'Enter' && (e.preventDefault(), press({ currentTarget: e.currentTarget })) } as object) : null;
  return (
    <>
      <Text
        accessibilityRole={first ? 'link' : undefined}
        accessibilityLabel={first ? (missed ? `${whole}, a concept you have missed in questions` : `${whole}, a concept`) : undefined}
        accessibilityHint={first ? 'Opens what it means' : undefined}
        onPress={press}
        suppressHighlighting
        style={[style, open ? { backgroundColor: t.track } : null, web ? CURSOR : null]}
        {...keys}
      >
        <Text style={missed ? { textDecorationLine: 'underline', textDecorationStyle: 'double', textDecorationColor: t.ink } : { textDecorationLine: 'underline', textDecorationStyle: 'dotted', textDecorationColor: t.ring }}>{text}</Text>
      </Text>
      {missed && (piece?.last ?? true) ? <Text aria-hidden style={[style, { color: t.amber }, web ? DOT_WEB : DOT]} {...NOT_TEXT}>{'\u200A•'}</Text> : null}
    </>
  );
}

// The dot is not the note's text: a selection for Ask Rx reads nothing for it (`domSelection.ts`).
const NOT_TEXT = web ? ({ dataSet: { rxtext: '' } } as object) : null;
// A later piece of a cut link: heard and reached as part of the first.
const HIDDEN = (web ? { 'aria-hidden': true } : { accessible: false, importantForAccessibility: 'no' }) as object;
const CURSOR = { cursor: 'pointer' } as object;
// The amber dot sits small and high after the term, as drawn; the apps cannot raise a run, so it is only smaller there.
const DOT = { fontSize: type.small.size, fontFamily: font.uiSemibold };
const DOT_WEB = { ...DOT, verticalAlign: 'super', lineHeight: 0 } as object;
