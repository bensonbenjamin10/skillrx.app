import { useReaderLayout } from '@skillrx/ui';
import { useSyncExternalStore } from 'react';
import { StyleSheet, View } from 'react-native';
import { ruledWindow, ruleStrip, ruleYs } from '../margin';
import { useReaderTheme } from '../../theme';
import type { PenWiring } from './wiring';

const unsubscribed = () => () => {};
const none = () => '';

/**
 * The faint lines in the margins while the pen's tools are out on a tablet (board Main, rule 1; R1-174 review H1): one
 * strip per side for the whole note, in the pen's surface (the note's scroll content, so they scroll with the words),
 * drawn only round what is on screen (`ruledWindow`), each line a plain one-pixel view. Never a canvas, and never one
 * per block: a long note opened with the pen mounts the same few lines as a short one. The rules are uniform (one every
 * 27 px of the note), so the window can move without a line moving. It takes no touch.
 */
export function MarginRules({ pen }: { pen: PenWiring }) {
  const t = useReaderTheme();
  const layout = useReaderLayout();
  const scroll = pen.margin?.scroll;
  const key = useSyncExternalStore(scroll?.subscribe ?? unsubscribed, scroll ? () => windowKey(scroll.get()) : none);
  if (!pen.margin || !pen.mode.open || !key) return null;
  const [top = 0, height = 0] = key.split(':').map(Number);
  const room = { left: layout.marginLeft, right: layout.marginRight };
  const strips = (['left', 'right'] as const).flatMap((s) => {
    const strip = ruleStrip(s, room, layout.contentWidth);
    return strip ? [{ side: s, ...strip }] : [];
  });
  if (!strips.length) return null;
  const ys = ruleYs(top, height);
  return (
    <View pointerEvents="none" style={[styles.window, { top, height, paddingLeft: layout.gutter + layout.markLane, paddingRight: layout.gutter }]}>
      <View style={[styles.column, { width: layout.contentWidth }]}>
        {strips.map((s) =>
          ys.map((y) => <View key={`${s.side}${y + top}`} style={[styles.rule, { left: s.left, width: s.width, top: y, backgroundColor: t.border }]} />),
        )}
      </View>
    </View>
  );
}

/** The window as one string, so a scroll inside it does not redraw the rules (`useSyncExternalStore` compares by value). */
function windowKey(v: { y: number; height: number }): string {
  const w = ruledWindow(v.y, v.height);
  return w ? `${w.top}:${w.height}` : '';
}

const styles = StyleSheet.create({
  window: { position: 'absolute', left: 0, right: 0 },
  column: { flex: 1, alignSelf: 'center' },
  rule: { position: 'absolute', height: 1 },
});
