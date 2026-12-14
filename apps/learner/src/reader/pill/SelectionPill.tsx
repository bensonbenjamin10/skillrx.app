import { radius } from '@skillrx/tokens';
import { READER_PILL, useFontScale, useReaderLayout } from '@skillrx/ui';
import { useEffect, useRef, useState, useSyncExternalStore, type ComponentRef } from 'react';
import { AccessibilityInfo, Animated, Platform, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';
import { pickedKey, type Picked } from '../rx/anchor';
import { watchSelecting } from '../rx/domSelection';
import type { SelectionStore } from '../rx/selectionStore';
import { PillAction } from './PillAction';
import { pillWords } from './pillFit';
import { watchArrows } from './pillKeys';
import { selectionInSight, type Span } from './pillSight';

const WEB = Platform.OS === 'web';
/** The pill: 52 tall with 4 px inside; it rises 8 px and fades in over 150 ms. */
const PILL = { height: 52, pad: 4, rise: 8, inMs: 150 } as const;
const PILL_ID = 'rx-selection-pill';
/** 0 6px 20px in the theme's own shade. Given with the colour, in one style: the web makes one shadow of the four. */
const SHADOW = { shadowOpacity: 1, shadowRadius: 20, shadowOffset: { width: 0, height: 6 } } as const;
/** Said to a screen reader when the pill comes: nothing else tells it the pill is there. */
const SAID = WEB ? 'Ask Rx, Highlight and Save are ready for the selected text. Press Tab to reach them.' : 'Ask Rx, Highlight and Save are ready for the selected text.';
/** A press on the pill must not take the browser's selection away before the press lands. */
const KEEPS_SELECTION = WEB ? { onMouseDown: (e: { preventDefault(): void }) => e.preventDefault() } : null;

interface Props {
  store: SelectionStore;
  /** The selection Ask Rx is already open on: no pill for it. */
  quiet: string | null;
  onAsk: (picked: Picked) => void;
  /** `byKeys`: pressed from the keyboard (the web), so what answers puts the keyboard on its own action. */
  onHighlight: (picked: Picked, byKeys: boolean) => void;
  onSave: (picked: Picked) => void;
  /** Whether the selection is in a section that is saved already: Save then reads "Saved". */
  isSaved: (picked: Picked) => boolean;
  /** The view the note scrolls in changed size: the selection has moved and is read again. */
  onResize: () => void;
  /** Esc: the selection is let go. */
  onClear: () => void;
}

/**
 * What can be done with the selected words (Decision Log D-63, boards D-65): one dark pill docked at the foot of the
 * note, in the reader's pill slot, the same place at every size, so it never lands on the lines round the selection and
 * never meets the system's own selection menu. Ask Rx leads, with the Rx mark; after one divider, Highlight and Save
 * section (no Copy: the note is licensed text). It waits while a selection is being dragged, rises when the doctor
 * lets go, and goes at once when the selection does or is scrolled out of sight. Its words give way to the room it has
 * (`pillFit`). On the web it is a toolbar: Tab reaches it, the arrow keys move along it. It alone draws again as the
 * selection moves.
 */
export function SelectionPill({ store, quiet, onAsk, onHighlight, onSave, isSaved, onResize, onClear }: Props) {
  const t = useReaderTheme();
  const sel = useSyncExternalStore(store.subscribe, store.get, () => null);
  const layer = useRef<ComponentRef<typeof View>>(null);
  /** The note's view in the window, as last laid out. */
  const [view, setView] = useState<Span | null>(null);
  const [slot, setSlot] = useState(0);
  // A phone's slot starts after the mark lane; the pill is centred on the column's box, which is the screen (board AskRxSelectPhone).
  const { markLane } = useReaderLayout();
  const fontScale = useFontScale();
  const [dragging, setDragging] = useState(false);
  const [still, setStill] = useState(false);
  // No pill for a selection scrolled out of sight (under the top bar or past the foot): it would act on unseen words.
  const shown = sel && selectionInSight(sel.at, view, READER_PILL.rest) && !dragging && pickedKey(sel.picked.anchor) !== quiet ? sel : null;
  const up = !!shown;
  const saved = !!shown && isSaved(shown.picked);
  const words = pillWords(slot, fontScale, saved);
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
  }, [up]);
  useEffect(() => (WEB && up ? watchArrows(PILL_ID) : undefined), [up]);
  return (
    <View
      ref={layer}
      collapsable={false}
      pointerEvents="box-none"
      style={[styles.layer, { marginLeft: -markLane }]}
      onLayout={(e) => {
        setSlot(e.nativeEvent.layout.width);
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
          <PillAction kind="ask" words={words} onPress={() => onAsk(shown.picked)} />
          <View style={[styles.divider, { backgroundColor: t.onFloat }]} />
          <PillAction kind="highlight" words={words} onPress={(byKeys) => onHighlight(shown.picked, byKeys)} />
          <PillAction kind="save" words={words} saved={saved} onPress={() => onSave(shown.picked)} />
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
  pill: { height: PILL.height, padding: PILL.pad - 1, borderWidth: 1, borderRadius: radius.pill, flexDirection: 'row', alignItems: 'center', elevation: 10 },
  // One divider after Ask Rx: 1 px by 20, white at 22%, 4 px clear each side.
  divider: { width: 1, height: 20, marginHorizontal: 4, opacity: 0.22 },
});
