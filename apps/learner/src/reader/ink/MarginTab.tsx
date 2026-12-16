import { useEffect, useRef, type ComponentRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { tabName } from './margin';
import type { Registry } from './registry';
import { PenGlyph } from './pen/PenGlyph';
import { useReaderTheme } from '../theme';

/** The tab as drawn (boards MarginPortrait, MarginPhone): 24 across, the pen at 14; its target reaches 44. */
export const MARGIN_TAB = 24;
const GLYPH = 14;
const REACH = (44 - MARGIN_TAB) / 2;

interface Props {
  /** How many margin notes it holds (for a screen reader). */
  count: number;
  /** Its note is open: drawn filled. */
  open: boolean;
  left: number;
  onOpen: (view: unknown) => void;
  /** Where the tab registers itself under `block` while it is shown (focus comes back to it; a pen tap finds it). */
  block: string;
  tabs?: Registry<unknown>;
}

/**
 * A block's folded margin notes (R1-174, board rules 4 and 5): a small teal tab at the paragraph's edge, beside its first
 * line, with a pen. A tap opens the note as written (`MarginNoteOpen`).
 */
export function MarginTab({ count, open, left, onOpen, block, tabs }: Props) {
  const t = useReaderTheme();
  const ref = useRef<ComponentRef<typeof Pressable>>(null);
  useEffect(() => {
    const view = ref.current;
    if (!tabs || !view) return;
    tabs.set(block, view);
    return () => tabs.drop(block, view);
  }, [tabs, block]);
  return (
    <Pressable
      ref={ref}
      accessibilityRole="button"
      accessibilityLabel={tabName(count)}
      accessibilityState={{ expanded: open }}
      hitSlop={REACH}
      onPress={() => onOpen(ref.current)}
      style={[styles.tab, { left, backgroundColor: open ? t.teal : t.tealTint, borderColor: open ? t.teal : t.tealLine }]}
    >
      <View style={styles.glyph}>
        <View style={styles.scaled}>
          <PenGlyph kind="pen" colour={open ? t.onAccent : t.tealText} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tab: { position: 'absolute', top: 2, width: MARGIN_TAB, height: MARGIN_TAB, borderRadius: 8, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  glyph: { width: GLYPH, height: GLYPH, alignItems: 'center', justifyContent: 'center' },
  scaled: { width: 20, height: 20, transform: [{ scale: GLYPH / 20 }] },
});
