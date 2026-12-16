import { font, type } from '@skillrx/tokens';
import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../../theme';
import type { PenLive } from './live';

const drawingNow = (live: PenLive) => live.get().stroke !== null;

/**
 * The pen's bar on a tablet, docked at the top of the note's view (`ReaderScreen`'s `top`; R1-167 device check: floating
 * over the note it hid the top of an X-ray and a pill beside Done). The note makes room for it, so it waits for the
 * stroke that opened the tools to lift: nothing moves under her pen while she writes. Mounted only while the tools are
 * open. It alone follows the live line, so a stroke does not redraw the reader. `hint`: one line under the bar (board
 * Main, R1-174: "Write anywhere, the margins too…").
 */
export function PenDock({ live, width, hint, children }: { live: PenLive; width: number; hint?: string; children: ReactNode }) {
  const t = useReaderTheme();
  const drawing = useSyncExternalStore(live.subscribe, () => drawingNow(live));
  const [shown, setShown] = useState(() => !drawingNow(live));
  useEffect(() => {
    if (!drawing) setShown(true);
  }, [drawing]);
  return shown ? (
    <View style={[styles.dock, { width }]}>
      {children}
      {hint ? <Text style={[styles.hint, { color: t.tealText }]}>{hint}</Text> : null}
    </View>
  ) : null;
}

const styles = StyleSheet.create({
  dock: { paddingTop: 10, paddingBottom: 8 },
  hint: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, textAlign: 'center', marginTop: 6 },
});
