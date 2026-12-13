import { font, radius, type } from '@skillrx/tokens';
import { READER_PILL, RxMark } from '@skillrx/ui';
import { useEffect, useRef, useState, useSyncExternalStore, type ComponentRef } from 'react';
import { AccessibilityInfo, Animated, Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { useReaderTheme } from '../theme';
import { pickedKey, type Picked } from './anchor';
import { watchSelecting } from './domSelection';
import { selectionInSight, type Span } from './pillSight';
import type { SelectionStore } from './selectionStore';

const WEB = Platform.OS === 'web';
/** The pill: 52 tall with 4 px inside; it rises 8 px and fades in over 150 ms. */
const PILL = { height: 52, pad: 4, rise: 8, inMs: 150 } as const;
const PILL_ID = 'rx-selection-pill';
/** 0 6px 20px in the theme's own shade. Given with the colour, in one style: the web makes one shadow of the four. */
const SHADOW = { shadowOpacity: 1, shadowRadius: 20, shadowOffset: { width: 0, height: 6 } } as const;
/** Said to a screen reader when the pill comes: nothing else tells it the pill is there. */
const SAID = WEB ? 'Ask Rx is ready for the selected text. Press Tab to reach it.' : 'Ask Rx is ready for the selected text.';
/** A press on the pill must not take the browser's selection away before the press lands. */
const KEEPS_SELECTION = WEB ? { onMouseDown: (e: { preventDefault(): void }) => e.preventDefault() } : null;

/** Whether the focus came from the keyboard (the web): a mouse click focuses too, and needs no ring. */
const fromKeyboard = (e: { target?: unknown }): boolean => {
  const el = e.target as { matches?: (selector: string) => boolean } | null;
  return WEB && !!el?.matches?.(':focus-visible');
};

interface Props {
  store: SelectionStore;
  /** The selection Ask Rx is already open on: no pill for it. */
  quiet: string | null;
  onAsk: (picked: Picked) => void;
  /** The view the note scrolls in changed size: the selection has moved and is read again. */
  onResize: () => void;
  /** Esc: the selection is let go. */
  onClear: () => void;
}

/**
 * What can be done with the selected words (Decision Log D-63): one dark pill docked at the foot of the note, in the
 * reader's pill slot, the same place at every size, so it never lands on the lines round the selection and never
 * meets the system's own selection menu. Each action is a mark and a word; Ask Rx is led by the Rx mark. For now Ask
 * Rx alone (Highlight and Save section join the same pill when they exist; no Copy, the note is licensed text). It
 * waits while a selection is being dragged, rises when the doctor lets go, and goes at once when the selection does or
 * is scrolled out of sight. While it holds one action the whole pill is that action: the pointer and the press lighten
 * all of it, with no shape inside (a shape round a single action reads as a button in a frame). It alone draws again
 * as the selection moves.
 */
export function SelectionBar({ store, quiet, onAsk, onResize, onClear }: Props) {
  const t = useReaderTheme();
  const sel = useSyncExternalStore(store.subscribe, store.get, () => null);
  const layer = useRef<ComponentRef<typeof View>>(null);
  /** The note's view in the window, as last laid out. */
  const [view, setView] = useState<Span | null>(null);
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [ring, setRing] = useState(false);
  const [still, setStill] = useState(false);
  // No pill for a selection scrolled out of sight (under the top bar or past the foot): it would act on unseen words.
  const shown = sel && selectionInSight(sel.at, view, READER_PILL.rest) && !dragging && pickedKey(sel.picked.anchor) !== quiet ? sel : null;
  const up = !!shown;
  const rise = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let live = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((on) => live && setStill(on));
    const changed = AccessibilityInfo.addEventListener('reduceMotionChanged', setStill);
    return () => {
      live = false;
      changed.remove();
    };
  }, []);
  // Reduced motion keeps the fade and drops the rise (the transform below).
  useEffect(() => {
    if (!up) return void rise.setValue(0);
    const coming = Animated.timing(rise, { toValue: 1, duration: PILL.inMs, useNativeDriver: !WEB });
    coming.start();
    return () => coming.stop();
  }, [up, rise]);
  useEffect(() => (WEB ? watchSelecting(PILL_ID, { dragging: setDragging, escape: onClear }) : undefined), [onClear]);
  useEffect(() => {
    if (up && !WEB) AccessibilityInfo.announceForAccessibility(SAID);
    if (up) return;
    setRing(false);
    setHovered(false);
  }, [up]);
  return (
    <View
      ref={layer}
      collapsable={false}
      pointerEvents="box-none"
      style={styles.layer}
      onLayout={() => {
        layer.current?.measureInWindow((_x, y, _width, height) => setView({ top: y, bottom: y + height }));
        onResize();
      }}
    >
      {WEB ? (
        <Text aria-live="polite" style={styles.said}>
          {up ? SAID : ''}
        </Text>
      ) : null}
      {shown ? (
        <Animated.View
          id={PILL_ID}
          role="toolbar"
          aria-label="Selected text"
          {...KEEPS_SELECTION}
          style={[styles.pill, { backgroundColor: t.float, borderColor: t.floatEdge, shadowColor: t.floatShadow, ...SHADOW, opacity: rise, transform: [{ translateY: rise.interpolate({ inputRange: [0, 1], outputRange: [still ? 0 : PILL.rise, 0] }) }] }]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ask Rx about the selected text"
            onPress={() => onAsk(shown.picked)}
            onHoverIn={() => setHovered(true)}
            onHoverOut={() => setHovered(false)}
            onFocus={(e) => setRing(fromKeyboard(e))}
            onBlur={() => setRing(false)}
            style={({ pressed }) => [styles.ask, pressed ? { backgroundColor: t.floatPressed } : hovered ? { backgroundColor: t.floatLit } : null, ring && styles.ring, ring && ({ outlineColor: t.onFloat } as ViewStyle)]}
          >
            <RxMark size={28} tint={t.teal} onTint={t.onAccent} />
            <Text style={[styles.askText, { color: t.onFloat }]}>Ask Rx</Text>
          </Pressable>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  // Fills the reader's pill slot, which ends where the pill rests: the pill sits at its foot, centred on the column.
  layer: { flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'flex-end' },
  // Not seen, only said.
  said: { position: 'absolute', width: 1, height: 1, overflow: 'hidden' },
  pill: {
    height: PILL.height,
    borderWidth: 1,
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'stretch',
    elevation: 10,
  },
  // The pill's one action fills it. The mark is a circle in a round end: 8 px inside the pill's 4, as far from the end as from the top.
  ask: { paddingLeft: PILL.pad + 8, paddingRight: PILL.pad + 14, borderRadius: radius.pill, flexDirection: 'row', alignItems: 'center', gap: 8 },
  askText: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
  // The keyboard's ring: 2 px, where the action's own edge is, 4 px inside the pill.
  ring: { outlineStyle: 'solid', outlineWidth: 2, outlineOffset: -(PILL.pad + 2) } as ViewStyle,
});
