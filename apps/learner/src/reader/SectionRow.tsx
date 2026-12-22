import { font, radius, touchTarget, type } from '@skillrx/tokens';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { Tick } from '../library/book/Tick';
import type { Section } from './model';
import { useReaderTheme } from './theme';

/** Where a section stands for the doctor: she is in it, has read it, or it is ahead. */
export type SectionState = 'here' | 'read' | 'ahead';

interface Props {
  section: Section;
  state: SectionState;
  /** Its time, at the row's end: what is left of the one she is in, the whole of one ahead. */
  minutes: number;
  misses: number;
  /** Beside the note (smaller, over many lines) rather than in the sheet or the drawer. */
  beside: boolean;
  onGo: (blockId: string) => void;
  onTop: (y: number) => void;
}

const WEB = Platform.OS === 'web';
type Focusable = { matches?: (selector: string) => boolean };
const missed = (n: number): string => `${n} check${n === 1 ? '' : 's'} missed`;

/**
 * A section in the contents (boards ReaderPhoneContents, ReaderWeb): its name, and at the row's end a tick once read,
 * what is left of the one she is in, or its minutes. A check she missed there is said under the name, in amber.
 */
export function SectionRow({ section, state, minutes, misses, beside, onGo, onTop }: Props) {
  const t = useReaderTheme();
  const [ring, setRing] = useState(false);
  const here = state === 'here';
  const time = here && minutes < 1 ? (beside ? '<1 min' : 'Under 1 min') : beside || !here ? `${minutes} min` : `${minutes} min left`;
  const said = state === 'read' ? 'read' : here ? `you are here, ${minutes < 1 ? 'under 1 min' : `${minutes} min`} left` : `${minutes} minutes`;
  return (
    <Pressable
      accessibilityRole="button"
      {...(here ? (WEB ? { 'aria-current': 'location' as const } : { accessibilityState: { selected: true } }) : null)}
      accessibilityLabel={[section.title, said, misses ? missed(misses) : ''].filter(Boolean).join(', ')}
      onPress={() => onGo(section.blockId)}
      onLayout={(e) => onTop(e.nativeEvent.layout.y)}
      onFocus={(e) => setRing(WEB && !!(e.target as unknown as Focusable).matches?.(':focus-visible'))}
      onBlur={() => setRing(false)}
      style={(at) => [
        styles.row,
        { minHeight: beside ? touchTarget + 2 : 52, borderTopColor: t.track },
        (at as { hovered?: boolean }).hovered || at.pressed ? { backgroundColor: t.bar } : null,
        ring && styles.ring,
        ring && ({ outlineColor: t.teal } as ViewStyle),
      ]}
    >
      <View style={styles.words}>
        <Text style={[beside ? styles.small : styles.title, { color: beside && state === 'read' ? t.muted : t.ink }, here && styles.here]}>{section.title}</Text>
        {misses ? <Text style={[styles.meta, { color: t.amberText }]}>{missed(misses)}</Text> : null}
      </View>
      {state === 'read' ? <Tick tint={t.teal} /> : <Text numberOfLines={1} style={[styles.meta, styles.time, { color: here ? t.tealText : t.muted }, here && styles.here]}>{time}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, borderTopWidth: 1, paddingVertical: 8 },
  ring: { outlineStyle: 'solid', outlineWidth: 2, outlineOffset: -2, borderRadius: radius.xs } as ViewStyle,
  // Its own width first, then the room left (no zero basis on a Text, R1-176): the time stays at the end.
  words: { flexGrow: 1, flexShrink: 1, minWidth: 0 },
  title: { fontFamily: font.ui, fontSize: type.lead.size, lineHeight: type.lead.line },
  small: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  here: { fontFamily: font.uiSemibold },
  meta: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line },
  time: { flexShrink: 0, fontVariant: ['tabular-nums'] },
});
