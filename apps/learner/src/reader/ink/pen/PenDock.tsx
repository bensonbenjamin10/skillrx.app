import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import type { PenLive } from './live';

const drawingNow = (live: PenLive) => live.get().stroke !== null;

/**
 * The pen's bar on a tablet, docked at the top of the note's view (`ReaderScreen`'s `top`; R1-167 device check: floating
 * over the note it hid the top of an X-ray and a pill beside Done). The note makes room for it, so it waits for the
 * stroke that opened the tools to lift: nothing moves under her pen while she writes. Mounted only while the tools are
 * open. It alone follows the live line, so a stroke does not redraw the reader.
 */
export function PenDock({ live, width, children }: { live: PenLive; width: number; children: ReactNode }) {
  const drawing = useSyncExternalStore(live.subscribe, () => drawingNow(live));
  const [shown, setShown] = useState(() => !drawingNow(live));
  useEffect(() => {
    if (!drawing) setShown(true);
  }, [drawing]);
  return shown ? <View style={[styles.dock, { width }]}>{children}</View> : null;
}

const styles = StyleSheet.create({ dock: { paddingTop: 10, paddingBottom: 8 } });
