import { font, radius, type } from '@skillrx/tokens';
import { useState, useSyncExternalStore } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';
import { pickedKey, type Picked } from './anchor';
import type { SelectionStore } from './selectionStore';

/** The bar (board AskRxSelectPhone): 58 tall, one clear line of the note above the selection; never under the top bar. */
const BAR = { height: 58, line: 29, edge: 8, top: 72 } as const;
/** A press on the bar must not take the browser's selection away before the press lands. */
const KEEPS_SELECTION = Platform.OS === 'web' ? { onMouseDown: (e: { preventDefault(): void }) => e.preventDefault() } : null;

interface Props {
  store: SelectionStore;
  /** The selection Ask Rx is already open on: no bar for it. */
  quiet: string | null;
  onAsk: (picked: Picked) => void;
  /** The reader's frame changed size: the selection has moved and is read again. */
  onResize: () => void;
}

/**
 * What can be done with the selected text, above it: for now "Ask Rx" alone (Highlight and Save section join it when
 * they exist; no Copy, the note is licensed text). It fills the reader's overlay and lets every touch through but its
 * own; it alone draws again as the selection moves. It goes while its selection is scrolled out of sight.
 */
export function SelectionBar({ store, quiet, onAsk, onResize }: Props) {
  const t = useReaderTheme();
  const sel = useSyncExternalStore(store.subscribe, store.get, () => null);
  const [room, setRoom] = useState({ width: 0, height: 0 });
  const [width, setWidth] = useState(0);
  // No bar for a selection scrolled out of sight (under the top bar or past the bottom): it would point at other words.
  const inSight = !!sel && sel.at.bottom > BAR.top && (room.height === 0 || sel.at.top < room.height);
  const shown = sel && inSight && pickedKey(sel.picked.anchor) !== quiet ? sel : null;
  const above = shown ? shown.at.top - BAR.line - BAR.height : 0;
  const top = shown ? (above >= BAR.top ? above : Math.max(BAR.top, Math.min(shown.at.bottom + BAR.line, room.height - BAR.height - BAR.edge))) : 0;
  const left = shown ? Math.max(BAR.edge, Math.min(shown.at.x - width / 2, room.width - width - BAR.edge)) : 0;
  return (
    <View
      pointerEvents="box-none"
      style={StyleSheet.absoluteFill}
      onLayout={(e) => {
        setRoom({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height });
        onResize();
      }}
    >
      {shown ? (
        <View
          role="toolbar"
          aria-label="Selected text"
          {...KEEPS_SELECTION}
          onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
          style={[styles.bar, { top, left, backgroundColor: t.ink, opacity: width > 0 ? 1 : 0 }]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ask Rx about the selected text"
            onPress={() => onAsk(shown.picked)}
            style={({ pressed }) => [styles.ask, { backgroundColor: t.teal }, pressed && styles.pressed]}
          >
            <Text style={[styles.rx, { color: t.onAccent }]}>Rx</Text>
            <Text style={[styles.label, { color: t.onAccent }]}>Ask Rx</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    height: BAR.height,
    padding: 4,
    borderRadius: radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#0F1B2D',
    shadowOpacity: 0.25,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  ask: { height: 50, paddingHorizontal: 14, borderRadius: 10, flexDirection: 'row', alignItems: 'center', gap: 8 },
  rx: { fontFamily: font.headingBold, fontSize: type.small.size },
  label: { fontFamily: font.uiSemibold, fontSize: type.caption.size },
  pressed: { opacity: 0.85 },
});
