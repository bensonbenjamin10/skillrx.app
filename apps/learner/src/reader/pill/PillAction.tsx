import { font, radius, type } from '@skillrx/tokens';
import { RxMark } from '@skillrx/ui';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, type ViewStyle } from 'react-native';
import { useReaderTheme } from '../theme';
import { PILL_COPY, PILL_SAVED, type PillActionKind, type PillWords } from './pillFit';
import { PillIcon } from './PillIcon';

const WEB = Platform.OS === 'web';
/** Whether the focus came from the keyboard (the web): a mouse click focuses too, and needs no ring. */
const fromKeyboard = (e: { target?: unknown }): boolean => {
  const el = e.target as { matches?: (selector: string) => boolean } | null;
  return WEB && !!el?.matches?.(':focus-visible');
};

interface Props {
  kind: PillActionKind;
  words: PillWords;
  /** Save, on a section that is saved already: it reads "Saved", with the ribbon filled. */
  saved?: boolean;
  /** `byKeys`: pressed from the keyboard (the web). */
  onPress: (byKeys: boolean) => void;
}

/**
 * One action of the selection pill (rules 2 to 4 and 9): 44 tall and fully round inside the pill. Ask Rx is led by the
 * Rx mark and keeps its words; Highlight and Save section are an icon and a word, or the icon alone where the words
 * cannot fit. The pointer and the press lighten the action; the keyboard draws a white ring round it, inside the pill.
 */
export function PillAction({ kind, words, saved, onPress }: Props) {
  const t = useReaderTheme();
  const [hovered, setHovered] = useState(false);
  const [ring, setRing] = useState(false);
  const copy = saved ? PILL_SAVED : PILL_COPY[kind];
  const word = copy.words[words];
  const ask = kind === 'ask';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={copy.name}
      onPress={(e) => onPress(fromKeyboard(e))}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      onFocus={(e) => setRing(fromKeyboard(e))}
      onBlur={() => setRing(false)}
      style={({ pressed }) => [styles.action, ask ? styles.ask : word ? (saved ? styles.saved : styles.other) : styles.icon, pressed ? { backgroundColor: t.floatPressed } : hovered ? { backgroundColor: t.floatLit } : null, ring && styles.ring, ring && ({ outlineColor: t.onFloat } as ViewStyle)]}
    >
      {ask ? <RxMark size={28} tint={t.teal} onTint={t.onAccent} /> : <PillIcon kind={kind} tint={t.onFloat} filled={saved} />}
      {word ? <Text style={[ask ? styles.askText : styles.text, { color: t.onFloat }]}>{word}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  action: { height: 44, borderRadius: radius.pill, flexDirection: 'row', alignItems: 'center', gap: 8 },
  // The mark is a circle in a round end: 8 px inside the action, as far from the end as from the top.
  ask: { paddingLeft: 8, paddingRight: 14 },
  other: { paddingHorizontal: 12 },
  // "Saved" is a letter longer than "Save": 2 px less each side keeps the pill 15 px clear of a 360 px screen's edges.
  saved: { paddingHorizontal: 10 },
  icon: { width: 44, justifyContent: 'center' },
  askText: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
  text: { fontFamily: font.uiMedium, fontSize: type.label.size, lineHeight: type.label.line },
  // The keyboard's ring: 2 px, on the action's own edge.
  ring: { outlineStyle: 'solid', outlineWidth: 2, outlineOffset: -2 } as ViewStyle,
});
