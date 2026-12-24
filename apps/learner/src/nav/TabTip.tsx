import { color, font, type } from '@skillrx/tokens';
import { ISLAND } from '@skillrx/ui';
import { useEffect, useId, useReducer, useRef, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { TIP_IDLE, TIP_REST_MS, tipShown, tipStep } from './tipState';
import { askTip, useTipTurn } from './tipTurn';

/** The tip sits this far above the island's edge. */
const GAP = 8;
/** From a tab's top to the tip: the island's padding and hairline, then the gap. */
const LIFT = ISLAND.pillPad + 1 + GAP;

/**
 * One tab of the web's island with its keys tip (board WebIslandKeys): "Library  G then L" in an ink pill above the tab,
 * after the mouse has rested on the tab for half a second or at once when the keyboard reaches it. It stays until the
 * mouse leaves the tab and the tip, the focus moves on, or Esc; a press hides it. The mouse can move up onto it
 * (an unseen bridge, as wide as a tab, joins the two), and it holds nothing to press. Only a mouse raises it, never a
 * finger. One tip shows at a time: with the keyboard on one tab and the mouse resting on another, the later one
 * (`tipTurn`), and Esc sends both away.
 * The tip is the tab's sibling and drawing only, so the tab's name stays its own; a screen reader hears the keys as
 * the tab's description (`AppNav`).
 */
export function TabTip({ name, letter, children }: { name: string; letter: string; children: ReactNode }) {
  const [state, send] = useReducer(tipStep, TIP_IDLE);
  const rest = useRef<ReturnType<typeof setTimeout> | null>(null);
  const id = useId();
  const asks = tipShown(state);
  const shown = useTipTurn() === id && asks;
  const unrest = () => {
    if (rest.current) clearTimeout(rest.current);
    rest.current = null;
  };
  useEffect(() => unrest, []);
  useEffect(() => {
    askTip(id, asks);
    return () => askTip(id, false);
  }, [id, asks]);
  useEffect(() => {
    if (!asks) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') send('escape');
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [asks]);
  return (
    <View
      style={styles.wrap}
      onPointerEnter={(e) => {
        if (e.nativeEvent.pointerType !== 'mouse') return;
        send('enter');
        unrest();
        rest.current = setTimeout(() => send('rest'), TIP_REST_MS);
      }}
      onPointerLeave={() => {
        unrest();
        send('leave');
      }}
      onPointerDown={() => send('press')}
      onClick={() => send('press')}
      onFocus={(e) => {
        const el = e.target as unknown as { matches?: (selector: string) => boolean };
        if (el.matches?.(':focus-visible')) send('focus');
      }}
      onBlur={() => send('blur')}
    >
      {children}
      {shown ? (
        <View style={styles.float} aria-hidden pointerEvents="box-none">
          <View style={styles.tip}>
            <Text style={styles.name}>{name}</Text>
            <View style={styles.keys}>
              <Text style={styles.key}>G</Text>
              <Text style={styles.then}>then</Text>
              <Text style={styles.key}>{letter}</Text>
            </View>
          </View>
          <View style={styles.bridge} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'relative', flexShrink: 1 },
  // Over the page above the island, centred on the tab. Only the tip and the bridge take the mouse: the page beside
  // the bridge stays the page's.
  float: { position: 'absolute', bottom: '100%', left: '50%', transform: [{ translateX: '-50%' }], alignItems: 'center', zIndex: 1 },
  // The unseen way from the tab up to its tip, no wider than a tab.
  bridge: { width: ISLAND.tabMinWidth, height: LIFT },
  tip: {
    height: 32,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: color.ink,
    borderWidth: 1,
    borderColor: color.tipEdge,
    shadowColor: color.ink,
    shadowOpacity: 0.25,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 6 },
  },
  name: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.onAccent },
  keys: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  key: { minWidth: 22, textAlign: 'center', fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line, color: color.onAccent, paddingVertical: 1, paddingHorizontal: 5, borderWidth: 1, borderColor: color.tipKey, borderRadius: 5 },
  then: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.tipQuiet },
});
