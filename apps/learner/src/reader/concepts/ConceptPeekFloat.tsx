import { color, radius } from '@skillrx/tokens';
import { useState, type ReactNode } from 'react';
import { Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useReaderTheme } from '../theme';
import { CARD_WIDTH, EDGE, floatPlace, POINTER } from './floatPlace';
import type { TermRect } from './termRect';

/** The web's click on a plain View (not in the apps' View props, so typed loosely). */
const WEB_CLICK = (onClick: () => void): object => ({ onClick });

/**
 * The peek on tablet and web (board LinkPeekTablet): a 400 card hung 2 under the term with a pointer to it, above it
 * near the window's foot. No scrim: the note stays as it was; a tap outside it, Esc or its ✕ closes it. A modal all
 * the same, so a screen reader and the keys stay in it while it is up. Drawn unseen until its height is known, so it
 * never jumps from under the term to above it.
 */
export function ConceptPeekFloat({ open, at, onClose, onDismiss, children }: { open: boolean; at: TermRect | null; onClose: () => void; onDismiss?: () => void; children: ReactNode }) {
  const t = useReaderTheme();
  const [win, setWin] = useState({ width: 0, height: 0 });
  // The card's height, measured for this opening (`at` is new on each): 0 until then, and the card unseen.
  const [measured, setMeasured] = useState<{ at: TermRect | null; height: number }>({ at: null, height: 0 });
  const height = measured.at === at ? measured.height : 0;
  const place = win.width > 0 ? floatPlace(at ?? { x: win.width / 2, y: win.height / 3, width: 0, height: 0 }, win, height) : null;
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose} onDismiss={onDismiss}>
      <View style={styles.fill} onLayout={(e) => setWin({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}>
        {Platform.OS === 'web' ? (
          <View {...WEB_CLICK(onClose)} style={[StyleSheet.absoluteFill, styles.outside]} />
        ) : (
          <Pressable accessibilityLabel="Close" onPress={onClose} style={StyleSheet.absoluteFill} />
        )}
        {place ? (
          <View
            key={String(at?.x) + String(at?.y)}
            accessibilityViewIsModal
            accessibilityLabel="Concept"
            onLayout={(e) => setMeasured({ at, height: e.nativeEvent.layout.height })}
            style={[
              styles.card,
              { left: place.left, top: place.top, bottom: place.bottom, width: Math.min(CARD_WIDTH, win.width - 2 * EDGE), backgroundColor: t.sheet, borderColor: t.sheetBorder, opacity: height > 0 ? 1 : 0 },
            ]}
          >
            <View style={[styles.pointer, place.above ? styles.pointerUnder : styles.pointerOver, { left: place.pointerX - POINTER, backgroundColor: t.sheet, borderColor: t.sheetBorder }]} />
            {children}
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  outside: { cursor: 'pointer' } as object,
  card: { position: 'absolute', borderWidth: 1, borderRadius: radius.xl, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 20, shadowColor: color.ink, shadowOpacity: 0.18, shadowRadius: 24, shadowOffset: { width: 0, height: 10 }, elevation: 8 },
  // A square turned a quarter, half of it outside the card: the pointer. Its two inner edges are hidden by the card.
  pointer: { position: 'absolute', width: POINTER * 2, height: POINTER * 2, transform: [{ rotate: '45deg' }] },
  pointerOver: { top: -POINTER - 1, borderLeftWidth: 1, borderTopWidth: 1 },
  pointerUnder: { bottom: -POINTER - 1, borderRightWidth: 1, borderBottomWidth: 1 },
});
