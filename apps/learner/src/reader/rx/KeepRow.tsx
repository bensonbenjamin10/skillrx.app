import { font, touchTarget, type } from '@skillrx/tokens';
import { announceProps } from '@skillrx/ui';
import { useEffect, useRef, type ComponentRef } from 'react';
import { AccessibilityInfo, Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { useReaderTheme } from '../theme';
import { spokenLine } from './keep';
import type { KeepRow as Row } from './useKeep';

const WEB = Platform.OS === 'web';
const LINKS = { keep: 'Keep them', again: 'Try again', undo: 'Undo', marks: 'My marks' } as const;
/** The widest the line gets on the one-row strip, and the least it is squeezed to: it goes onto two lines, and gives way before the strip's title does. */
const ONE_LINE_MAX = 268;
const ONE_LINE_MIN = 150;
/** The line can hold the keyboard (the web), without a ring of its own: it is not a control. */
const HOLDS = WEB ? ({ tabIndex: -1 } as object) : null;
const NO_RING = WEB ? ({ outlineStyle: 'none' } as unknown as ViewStyle) : null;
type Focusable = { focus?: () => void; matches?: (selector: string) => boolean } | null;

interface Props {
  row: Row;
  /**
   * Where it stands: the stacked strip's last row (a phone, a tablet held upright), the end of the wide strip's second
   * row, or the one-row strip, left of Stop (Rx is not walking: a tablet on its side, the web).
   */
  shape: 'stacked' | 'wide' | 'one';
}

/**
 * The keep row of Rx's strip (boards Rx2ShowPhone, KeepSomePhone, KeepSomeTablet, KeepSomeWeb, KeepAllWeb): that the
 * marks go when Rx is done, with "Keep them"; then what became of them. What was not kept is said here, in amber,
 * starting "Not kept", with the way out where "Keep them" stood; what was kept is said by the toast. The row keeps its
 * height through every state, so nothing jumps. Each change is said once to a screen reader (after the toast's, not
 * over it). On the one-row strip the quiet lines are not drawn, only said: the link alone, a grey "Keeping…" in its
 * place while the call is out, then a quiet "Kept". On the web, a link pressed from the keyboard goes with the press:
 * the keyboard is then put on the link that takes its place, or on the line.
 */
export function KeepRow({ row: { line, onLink, keys }, shape }: Props) {
  const t = useReaderTheme();
  const spoken = spokenLine(line);
  const first = useRef(true);
  const wordsRef = useRef<ComponentRef<typeof View>>(null);
  const linkRef = useRef<ComponentRef<typeof View>>(null);
  useEffect(() => {
    if (first.current) return void (first.current = false);
    if (!WEB) return AccessibilityInfo.announceForAccessibilityWithOptions(spoken, { queue: true });
    const at: unknown = document.activeElement;
    // The pressed control is gone and took the keyboard's place with it (the page's body has it now), or the keyboard waits on the line and a link has come.
    if (!keys.current || (at && at !== document.body && at !== wordsRef.current)) return;
    ((linkRef.current ?? wordsRef.current) as Focusable)?.focus?.();
  }, [spoken, line.link, keys]);
  const one = shape === 'one';
  // The one-row strip has no room for a quiet line beside its title: it is said, not drawn. "Already your highlights" is drawn: nothing else would answer the tap.
  const unseen = one && !line.amber && line.at !== 'had';
  const words = (
    <View ref={wordsRef} {...HOLDS} style={[NO_RING, unseen ? styles.unseen : shape === 'stacked' ? styles.fill : shape === 'wide' ? styles.right : styles.one]}>
      <Text {...announceProps('status', WEB)} numberOfLines={one ? 2 : undefined} style={[styles.line, shape === 'wide' && styles.rightText, { color: line.amber ? t.amber : t.muted }]}>
        {line.lead ? <Text style={styles.lead}>{line.lead} </Text> : null}
        {line.text}
      </Text>
    </View>
  );
  const link = line.link ? (
    <Pressable ref={linkRef} accessibilityRole="button" onPress={() => onLink(WEB && !!(linkRef.current as Focusable)?.matches?.(':focus-visible'))} hitSlop={4} style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
      <Text style={[styles.linkText, { color: t.tealText }]}>{LINKS[line.link]}</Text>
    </Pressable>
  ) : one && line.at === 'keeping' ? (
    // The tap is answered at once where the link stood; the line itself ("Keeping your marks…") is said.
    <View style={styles.kept} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden>
      <Text style={[styles.linkText, { color: t.muted }]}>Keeping…</Text>
    </View>
  ) : one && line.done ? (
    <View style={styles.kept} accessible accessibilityLabel="Kept">
      <Text style={[styles.linkText, { color: t.muted }]}>✓</Text>
      <Text style={[styles.linkText, { color: t.muted }]}>Kept</Text>
    </View>
  ) : null;
  return (
    <View style={[styles.row, shape === 'stacked' ? [styles.stacked, { borderColor: t.sheetBorder }] : shape === 'wide' ? styles.wide : [styles.oneRow, !unseen && styles.oneDrawn]]}>
      {words}
      {link}
    </View>
  );
}

const styles = StyleSheet.create({
  // As tall as the link in every state: two lines of the amber line fit it.
  row: { minHeight: touchTarget, flexDirection: 'row', alignItems: 'center', gap: 8 },
  // The rule is outside the 44: the row is as tall with the link as without it.
  stacked: { borderTopWidth: 1, minHeight: touchTarget + 1 },
  wide: { flex: 1, justifyContent: 'flex-end', gap: 12 },
  line: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
  fill: { flex: 1, minWidth: 0 },
  right: { flexShrink: 1 },
  rightText: { textAlign: 'right' },
  one: { flexShrink: 1, minWidth: 0, maxWidth: ONE_LINE_MAX },
  // On the one-row strip the row gives way long before the title does (the title is never cut), down to a least width while it draws a line.
  oneRow: { flexShrink: 1000 },
  oneDrawn: { minWidth: ONE_LINE_MIN },
  lead: { fontFamily: font.uiSemibold },
  // Not seen, only said.
  unseen: { position: 'absolute', width: 1, height: 1, overflow: 'hidden' },
  link: { minHeight: touchTarget, justifyContent: 'center' },
  linkText: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
  kept: { minHeight: touchTarget, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 4 },
  pressed: { opacity: 0.7 },
});
