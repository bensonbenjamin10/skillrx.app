import { color, radius } from '@skillrx/tokens';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReaderTheme } from '../theme';
import { CARD_WIDTH, DOCK_WIDTH, dockPlace, EDGE, floatPlace, POINTER, UNDER_BAR } from './floatPlace';
import { PeekRoomContext, wordsRoom } from './peekRoom';
import type { TermRect } from './termRect';

/** The reader's bar on tablet and web (ReaderTopBar's wide bar): the card keeps clear of it. */
const BAR = 64;
/** Lines of the definition the card must show for it to stay beside its term; with less room it docks. */
const LEAST_WORDS = 84;

/** On the web the card is a dialog by its role (its name is `label`). */
const DIALOG: object = Platform.OS === 'web' ? { role: 'dialog', 'aria-modal': true } : {};

/** The web's click on a plain View (not in the apps' View props, so typed loosely). */
const WEB_CLICK = (onClick: () => void): object => ({ onClick });

interface Props {
  open: boolean;
  at: TermRect | null;
  /** Names the dialog ("Concept: Culture-negative endocarditis"). */
  label: string;
  /** The note's pane in the window: a docked card centres on it, never over the Contents list. */
  pane: { x: number; width: number } | null;
  /** The card docks: the note moves its term up under the bar, so it stays in sight above the card. */
  onDock: () => void;
  onClose: () => void;
  onDismiss?: () => void;
  children: ReactNode;
}

/**
 * The peek on tablet and web (board LinkPeekTablet): a 400 card hung 2 under the term with a pointer to it, above it
 * near the window's foot. No scrim: the note stays as it was; a tap outside it, Esc or its ✕ closes it. A modal all
 * the same, so a screen reader and the keys stay in it while it is up. Drawn unseen until its height is known, so it
 * never jumps from under the term to above it; on a short window it takes the side with more room and its words scroll
 * there (`PeekWords`), the name, ✕ and buttons in sight; it keeps clear of the reader's bar. Where neither side has room
 * for a few lines (a short window, a phone held sideways) it docks at the window's foot, centred on the note's column,
 * and the note moves the term up into sight above it (design pass on PR 162, F2 and F3).
 */
export function ConceptPeekFloat({ open, at, label, pane, onDock, onClose, onDismiss, children }: Props) {
  const t = useReaderTheme();
  const insets = useSafeAreaInsets();
  const [win, setWin] = useState({ width: 0, height: 0 });
  // This opening's sizes (`at` is new on each): the card as drawn, and its words drawn and whole. The card's own height
  // (as it would be with room for all its words) is known once all three are; until then the card is unseen.
  // Each size is kept with the opening it was measured for, as either can come first.
  const [card, setCard] = useState<{ at: TermRect | null; h: number }>({ at: null, h: 0 });
  const [text, setText] = useState<{ at: TermRect | null; drawn: number; whole: number }>({ at: null, drawn: 0, whole: 0 });
  // Once docked for an opening it stays docked: its wider card is shorter, and must not hop back beside the term.
  const [docked, setDocked] = useState<TermRect | null>(null);
  const [tail, setTail] = useState(0);
  const known = card.at === at && text.at === at && card.h > 0 && text.whole > 0;
  const rest = known ? card.h - text.drawn : 0;
  const height = known ? rest + text.whole : 0;
  const top = insets.top + BAR;
  // The side it first took for this opening is kept as the card grows ("Also in" arriving): it never jumps over the term.
  const [side, setSide] = useState<{ at: TermRect | null; above: boolean } | null>(null);
  const kept = side && side.at === at ? side.above : undefined;
  const hung = win.width > 0 ? floatPlace(at ?? { x: win.width / 2, y: win.height / 3, width: 0, height: 0 }, { ...win, top }, height, rest + LEAST_WORDS, kept) : null;
  useEffect(() => {
    if (known && hung && kept === undefined && !hung.sheet) setSide({ at, above: hung.above });
  }, [known, hung, kept, at]);
  const dock = !!at && (docked === at || !!hung?.sheet);
  useEffect(() => {
    if (!dock || docked === at) return;
    setDocked(at);
    onDock();
  }, [dock, docked, at, onDock]);
  const centre = pane ? pane.x + pane.width / 2 : win.width / 2;
  const place = dock && at ? dockPlace(centre, win, { top: top + UNDER_BAR + at.height + UNDER_BAR, bottom: insets.bottom }) : hung;
  const width = dock ? Math.min(DOCK_WIDTH, (pane?.width ?? win.width) - 2 * EDGE) : Math.min(CARD_WIDTH, win.width - 2 * EDGE);
  const words = wordsRoom(place?.maxHeight !== undefined && height > place.maxHeight ? Math.max(0, place.maxHeight - rest) : undefined, tail);
  const room = useMemo(
    () => ({ maxHeight: words, onTail: setTail, onWords: (drawn: number, whole: number) => setText((s) => (s.at === at && s.drawn === drawn && s.whole === whole ? s : { at, drawn, whole })) }),
    [words, at],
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
              { left: dock ? centre - width / 2 : place.left, top: place.top, bottom: place.bottom, width, backgroundColor: t.sheet, borderColor: t.sheetBorder, opacity: height > 0 ? 1 : 0 },
            ]}
          >
            {dock ? null : <View style={[styles.pointer, place.above ? styles.pointerUnder : styles.pointerOver, { left: place.pointerX - POINTER, backgroundColor: t.sheet, borderColor: t.sheetBorder }]} />}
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
