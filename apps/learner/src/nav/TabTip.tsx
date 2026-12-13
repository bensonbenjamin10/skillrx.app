import { color, font, type } from '@skillrx/tokens';
import { ISLAND } from '@skillrx/ui';
import { useEffect, useReducer, useRef, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { TIP_IDLE, TIP_REST_MS, tipShown, tipStep } from './tipState';

/** The tip sits this far above the island's edge. */
const GAP = 8;
/** From a tab's top to the tip: the island's padding and hairline, then the gap. */
const LIFT = ISLAND.pillPad + 1 + GAP;

/**
 * One tab of the web's island with its keys tip (board WebIslandKeys): "Path  G then P" in an ink pill above the tab,
 * after the mouse has rested on the tab for half a second or at once when the keyboard reaches it. It stays until the
 * mouse leaves the tab and the tip, the focus moves on, or Esc; a press hides it. The mouse can move up onto it
 * (an unseen bridge joins the two), and it holds nothing to press. Only a mouse raises it, never a finger.
 * The tip is the tab's sibling and drawing only, so the tab's name stays its own; a screen reader hears the keys as
 * the tab's description (`AppNav`).
 */
export function TabTip({ name, letter, children }: { name: string; letter: string; children: ReactNode }) {
  const [state, send] = useReducer(tipStep, TIP_IDLE);
  const rest = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shown = tipShown(state);
  const unrest = () => {
    if (rest.current) clearTimeout(rest.current);
    rest.current = null;
  };
  useEffect(() => unrest, []);
  useEffect(() => {
    if (!shown) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') send('escape');
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [shown]);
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
        <View style={styles.float} aria-hidden>
          <View style={styles.tip}>
            <Text style={styles.name}>{name}</Text>
            <View style={styles.keys}>
              <Text style={styles.key}>G</Text>
              <Text style={styles.then}>then</Text>
              <Text style={styles.key}>{letter}</Text>
            </View>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'relative', flexShrink: 1 },
  // Over the page above the island, centred on the tab. Its foot is the unseen bridge down to the tab.
  float: { position: 'absolute', bottom: '100%', left: '50%', transform: [{ translateX: '-50%' }], paddingBottom: LIFT, zIndex: 1 },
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
