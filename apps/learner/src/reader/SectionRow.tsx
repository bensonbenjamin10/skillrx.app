import { font, radius, touchTarget, type } from '@skillrx/tokens';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import type { Section } from './model';
import { SectionMark, type SectionState } from './SectionMark';
import { useReaderTheme } from './theme';

interface Props {
  section: Section;
  state: SectionState;
  /** How many quick checks the doctor missed in this section. */
  misses: number;
  /** Where the row stands on the rail: the line starts at the first mark and ends at the last. */
  rail: 'first' | 'middle' | 'last' | 'only';
  onGo: (blockId: string) => void;
  /** The row's top in the list, so the list can keep the doctor's row in view. */
  onTop: (y: number) => void;
}

const WEB = Platform.OS === 'web';
/** A row's padding, and the mark's column: the rail runs through the centre of every mark. */
const PAD = { v: 9, h: 8 } as const;
const MARK = 18;
const missed = (n: number): string => (n === 1 ? '1 check missed' : `${n} checks missed`);
type Focusable = { matches?: (selector: string) => boolean };

/**
 * One section on the list's rail (board ReaderLayout, rule 4): its mark, its title in one weight (wrapped, never
 * cut), and under it one line: "Read", "You are here" or its minutes, with a missed check in amber. The row she is in stands on
 * the teal tint; a row under the pointer on the bar's ground; a row the keyboard is on takes a teal ring.
 */
export function SectionRow({ section, state, misses, rail, onGo, onTop }: Props) {
  const t = useReaderTheme();
  const [ring, setRing] = useState(false);
  const on = state === 'here';
  const meta = state === 'read' ? 'Read' : on ? 'You are here' : section.minutes ? `${section.minutes} min` : '';
  const said = state === 'read' ? 'read' : on ? 'you are here' : section.minutes ? `${section.minutes} minutes` : '';
  return (
    <Pressable
      accessibilityRole="button"
      {...(on ? (WEB ? { 'aria-current': 'location' as const } : { accessibilityState: { selected: true } }) : null)}
      accessibilityLabel={[section.title, said, misses ? missed(misses) : ''].filter(Boolean).join(', ')}
      onPress={() => onGo(section.blockId)}
      onLayout={(e) => onTop(e.nativeEvent.layout.y)}
      onFocus={(e) => setRing(WEB && !!(e.target as unknown as Focusable).matches?.(':focus-visible'))}
      onBlur={() => setRing(false)}
      style={(at) => [
        styles.row,
        on ? { backgroundColor: t.tealTint } : (at as { hovered?: boolean }).hovered || at.pressed ? { backgroundColor: t.bar } : null,
        ring && styles.ring,
        ring && ({ outlineColor: t.teal } as ViewStyle),
      ]}
    >
      <View style={styles.rail}>
        {rail === 'only' ? null : <View style={[styles.line, { backgroundColor: t.track }, rail === 'first' ? styles.fromMark : rail === 'last' ? styles.toMark : styles.through]} />}
        <SectionMark state={state} ground={on ? t.tealTint : t.page} />
      </View>
      <View style={styles.words}>
        <Text style={[styles.title, { color: t.secondary }]}>{section.title}</Text>
        {meta || misses ? (
          // Always one line, and the amber count is never broken: where the state and the count do not fit together
          // (a 220 list, "You are here"), the state wraps out of sight and the count stands alone. The row's name
          // still says both. (The space after the dot is a no-break one: a plain space at a text's end is dropped.)
          <View style={styles.under}>
            {misses ? <Text numberOfLines={1} style={[styles.meta, styles.miss, { color: t.amberText }]}>{missed(misses)}</Text> : null}
            {meta ? <Text numberOfLines={1} style={[styles.meta, { color: t.muted }]}>{misses ? `${meta} ·\u00A0` : meta}</Text> : null}
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: touchTarget, flexDirection: 'row', gap: 10, paddingHorizontal: PAD.h, paddingVertical: PAD.v, borderRadius: radius.sm },
  ring: { outlineStyle: 'solid', outlineWidth: 2, outlineOffset: -2 } as ViewStyle,
  // The mark's column runs the row's whole height, so the rail is one line from the first mark to the last.
  rail: { width: MARK, marginVertical: -PAD.v, paddingTop: PAD.v + (type.label.line - MARK) / 2, alignItems: 'center' },
  line: { position: 'absolute', width: 1 },
  through: { top: 0, bottom: 0 },
  fromMark: { top: PAD.v + type.label.line / 2, bottom: 0 },
  toMark: { top: 0, height: PAD.v + type.label.line / 2 },
  words: { flexGrow: 1, flexShrink: 1, minWidth: 0, gap: 2 },
  title: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  // Laid from the right end backwards and wrapped: the count is the first on the line, the state before it only if it fits.
  under: { flexDirection: 'row-reverse', flexWrap: 'wrap', justifyContent: 'flex-end', height: type.small.line, overflow: 'hidden' },
  meta: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line },
  miss: { fontFamily: font.uiSemibold },
});
