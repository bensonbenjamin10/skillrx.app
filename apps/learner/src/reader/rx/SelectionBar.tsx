import { font, radius, type } from '@skillrx/tokens';
import { RxMark } from '@skillrx/ui';
import { useEffect, useRef, useState, useSyncExternalStore, type ComponentRef } from 'react';
import { AccessibilityInfo, Animated, Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { useReaderTheme } from '../theme';
import { pickedKey, type Picked } from './anchor';
import { watchSelecting } from './domSelection';
import type { SelectionStore } from './selectionStore';

const WEB = Platform.OS === 'web';
/** The pill: 52 tall with 4 px inside, each action 44 tall; it rises 8 px and fades in over 150 ms. */
const PILL = { height: 52, pad: 4, action: 44, rise: 8, inMs: 150 } as const;
const PILL_ID = 'rx-selection-pill';
/** A selection this close under the top of the note's view is under the top bar's shadow. */
const UNDER_BAR = 8;
/** An action under the pointer or the finger: white at 10%. */
const LIT = 'rgba(255,255,255,0.1)';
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
 * is scrolled out of sight. It alone draws again as the selection moves.
 */
export function SelectionBar({ store, quiet, onAsk, onResize, onClear }: Props) {
  const t = useReaderTheme();
  const sel = useSyncExternalStore(store.subscribe, store.get, () => null);
  const layer = useRef<ComponentRef<typeof View>>(null);
  /** The note's view in the window, as last laid out. */
  const [view, setView] = useState<{ top: number; bottom: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [ring, setRing] = useState(false);
  const [still, setStill] = useState(false);
  // No pill for a selection scrolled out of sight (under the top bar or past the foot): it would act on unseen words.
  const inSight = !!sel && (!view || (sel.at.bottom > view.top + UNDER_BAR && sel.at.top < view.bottom));
  const shown = sel && inSight && !dragging && pickedKey(sel.picked.anchor) !== quiet ? sel : null;
  const up = !!shown;
  const rise = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let live = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((on) => live && setStill(on));
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    if (!up) return void rise.setValue(0);
    if (still) return void rise.setValue(1);
    const coming = Animated.timing(rise, { toValue: 1, duration: PILL.inMs, useNativeDriver: !WEB });
    coming.start();
    return () => coming.stop();
  }, [up, still, rise]);
  useEffect(() => (WEB ? watchSelecting(PILL_ID, { dragging: setDragging, escape: onClear }) : undefined), [onClear]);
  useEffect(() => {
    if (!up) setRing(false);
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
      {shown ? (
        <Animated.View
          id={PILL_ID}
          role="toolbar"
          aria-label="Selected text"
          {...KEEPS_SELECTION}
          style={[styles.pill, { backgroundColor: t.float, borderColor: t.floatEdge, opacity: rise, transform: [{ translateY: rise.interpolate({ inputRange: [0, 1], outputRange: [still ? 0 : PILL.rise, 0] }) }] }]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ask Rx about the selected text"
            onPress={() => onAsk(shown.picked)}
            onHoverIn={() => setHovered(true)}
            onHoverOut={() => setHovered(false)}
            onFocus={(e) => setRing(fromKeyboard(e))}
            onBlur={() => setRing(false)}
            style={({ pressed }) => [styles.action, styles.ask, (hovered || pressed) && styles.lit, ring && styles.ring, ring && ({ outlineColor: t.onFloat } as ViewStyle)]}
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
  pill: {
    height: PILL.height,
    padding: PILL.pad,
    borderWidth: 1,
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#0F1B2D',
    shadowOpacity: 0.22,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  action: { height: PILL.action, paddingHorizontal: 12, borderRadius: radius.pill, flexDirection: 'row', alignItems: 'center', gap: 8 },
  // The mark is a circle in a round end: it sits as far from the pill's end as from its top.
  ask: { paddingLeft: 8, paddingRight: 14 },
  askText: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
  lit: { backgroundColor: LIT },
  ring: { outlineStyle: 'solid', outlineWidth: 2, outlineOffset: -2 } as ViewStyle,
});
