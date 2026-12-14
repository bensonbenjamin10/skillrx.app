import { color, radius } from '@skillrx/tokens';
import { useMemo, useState, type ReactNode } from 'react';
import { Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useReaderTheme } from '../theme';
import { CARD_WIDTH, EDGE, floatPlace, POINTER } from './floatPlace';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ConceptPeekSheet } from './ConceptPeekSheet';
import { PeekRoomContext } from './peekRoom';
import type { TermRect } from './termRect';

/** The reader's bar on tablet and web (ReaderTopBar's wide bar): the card keeps clear of it. */
const BAR = 64;
/** Lines of the definition the card must show for it to stay a card; with less room it becomes the sheet. */
const LEAST_WORDS = 84;

/** On the web the card is a dialog by its role (its name is `label`). */
const DIALOG: object = Platform.OS === 'web' ? { role: 'dialog', 'aria-modal': true } : {};

/** The web's click on a plain View (not in the apps' View props, so typed loosely). */
const WEB_CLICK = (onClick: () => void): object => ({ onClick });

/**
 * The peek on tablet and web (board LinkPeekTablet): a 400 card hung 2 under the term with a pointer to it, above it
 * near the window's foot. No scrim: the note stays as it was; a tap outside it, Esc or its ✕ closes it. A modal all
 * the same, so a screen reader and the keys stay in it while it is up. Drawn unseen until its height is known, so it
 * never jumps from under the term to above it; on a short window it takes the side with more room and its words scroll
 * there (`PeekWords`), the name, ✕ and buttons in sight; it keeps clear of the reader's bar, and where neither side has
 * room for a few lines it is the phone's sheet instead.
 * `label` names the dialog ("Concept: Culture-negative endocarditis").
 */
export function ConceptPeekFloat({ open, at, label, onClose, onDismiss, children }: { open: boolean; at: TermRect | null; label: string; onClose: () => void; onDismiss?: () => void; children: ReactNode }) {
  const t = useReaderTheme();
  const insets = useSafeAreaInsets();
  const [win, setWin] = useState({ width: 0, height: 0 });
  // This opening's sizes (`at` is new on each): the card as drawn, and its words drawn and whole. The card's own height
  // (as it would be with room for all its words) is known once all three are; until then the card is unseen.
  // Each size is kept with the opening it was measured for, as either can come first.
  const [card, setCard] = useState<{ at: TermRect | null; h: number }>({ at: null, h: 0 });
  const [text, setText] = useState<{ at: TermRect | null; drawn: number; whole: number }>({ at: null, drawn: 0, whole: 0 });
  const known = card.at === at && text.at === at && card.h > 0 && text.whole > 0;
  const rest = known ? card.h - text.drawn : 0;
  const height = known ? rest + text.whole : 0;
  const place = win.width > 0 ? floatPlace(at ?? { x: win.width / 2, y: win.height / 3, width: 0, height: 0 }, { ...win, top: insets.top + BAR }, height, rest + LEAST_WORDS) : null;
  const words = place?.maxHeight !== undefined && height > place.maxHeight ? Math.max(0, place.maxHeight - rest) : undefined;
  const room = useMemo(
    () => ({ maxHeight: words, onWords: (drawn: number, whole: number) => setText((s) => (s.at === at && s.drawn === drawn && s.whole === whole ? s : { at, drawn, whole })) }),
    [words, at],
  );
  if (place?.sheet)
    return (
      <ConceptPeekSheet open={open} onClose={onClose} onDismiss={onDismiss}>
        {children}
      </ConceptPeekSheet>
    );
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
            accessibilityLabel={label}
            {...DIALOG}
            onLayout={(e) => {
              const h = e.nativeEvent.layout.height;
              setCard((c) => (c.at === at && c.h === h ? c : { at, h }));
            }}
            style={[
              styles.card,
              { left: place.left, top: place.top, bottom: place.bottom, width: Math.min(CARD_WIDTH, win.width - 2 * EDGE), backgroundColor: t.sheet, borderColor: t.sheetBorder, opacity: height > 0 ? 1 : 0 },
            ]}
          >
            <View style={[styles.pointer, place.above ? styles.pointerUnder : styles.pointerOver, { left: place.pointerX - POINTER, backgroundColor: t.sheet, borderColor: t.sheetBorder }]} />
            <PeekRoomContext.Provider value={room}>{children}</PeekRoomContext.Provider>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  outside: { cursor: 'pointer' } as object,
  card: { position: 'absolute', borderWidth: 1, borderRadius: radius.xl, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 20, overflow: 'visible', shadowColor: color.ink, shadowOpacity: 0.18, shadowRadius: 24, shadowOffset: { width: 0, height: 10 }, elevation: 8 },
  // A square turned a quarter, half of it outside the card: the pointer. Its two inner edges are hidden by the card.
  pointer: { position: 'absolute', width: POINTER * 2, height: POINTER * 2, transform: [{ rotate: '45deg' }] },
  pointerOver: { top: -POINTER - 1, borderLeftWidth: 1, borderTopWidth: 1 },
  pointerUnder: { bottom: -POINTER - 1, borderRightWidth: 1, borderBottomWidth: 1 },
});
