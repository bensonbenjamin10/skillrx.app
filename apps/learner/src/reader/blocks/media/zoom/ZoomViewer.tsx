import type { Span } from '@skillrx/contracts';
import { hasFinePointer } from '@skillrx/ui';
import { useState } from 'react';
import { Modal, Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Asset } from '../pictureUrl';
import { usePicturePass } from '../usePicturePass';
import { room, roomText } from './room';
import { useZoomKeys } from './useZoomKeys';
import { ZoomBar } from './ZoomBar';
import { ZoomControls } from './ZoomControls';
import type { ZoomPin } from './ZoomPins';
import { ZoomStage } from './ZoomStage';
import { clampView, FIT, fitBox, type Size, stepIn, stepOut, type ZoomView, zoomAt } from './zoomMath';

interface Props {
  open: boolean;
  onClose: () => void;
  asset: Asset;
  title: string;
  alt: string;
  caption?: readonly Span[];
  credit: string;
  /** A labelled picture's pins, and which names the note has shown (in Test me, only those revealed). */
  labels?: { pins: readonly ZoomPin[]; shown: (id: string) => boolean; lit?: string | null };
}

const HINT = Platform.OS === 'web' && hasFinePointer() ? 'Scroll or + / − to zoom · drag to look around · Esc closes' : 'Pinch or + to zoom · drag to look around';

/**
 * A picture full screen on black (boards "Picture zoom", approved 12 Dec): pinch, double-tap or + / − from Fit to
 * 400%, drag to look around; on the web the wheel and keys too. A labelled picture keeps its pins at every zoom and a
 * Labels switch shows or hides their names. Caption and credit stay below. The page behind keeps its place.
 */
export function ZoomViewer({ open, onClose, asset, title, alt, caption, credit, labels }: Props) {
  const insets = useSafeAreaInsets();
  const { pass, failed: passFailed, renew } = usePicturePass();
  const [view, setView] = useState<ZoomView>(FIT);
  const [area, setArea] = useState<Size>({ width: 0, height: 0 });
  const [namesOn, setNamesOn] = useState(true);
  const fit = fitBox(asset, area);
  const step = (scale: number) => setView((v) => zoomAt(v, scale, { x: 0, y: 0 }, fit, area));
  const close = () => {
    setView(FIT);
    onClose();
  };
  const keys = { zoomIn: () => step(stepIn(view.scale)), zoomOut: () => step(stepOut(view.scale)), fit: () => setView(FIT), close };
  useZoomKeys(open, keys);
  const named = (id: string) => namesOn && !!labels?.shown(id);
  return (
    <Modal visible={open} animationType="fade" onRequestClose={close} supportedOrientations={['portrait', 'landscape']} statusBarTranslucent>
      <View style={styles.room}>
        <ZoomBar title={title} onClose={close} insets={insets} labels={labels ? { shown: namesOn, onChange: setNamesOn } : undefined} />
        <ZoomStage
          asset={asset}
          alt={alt}
          pass={pass}
          view={view}
          setView={setView}
          passFailed={passFailed}
          onPassFailed={renew}
          onArea={(a) => {
            setArea(a);
            setView((v) => clampView(v, fitBox(asset, a), a));
          }}
          pins={labels?.pins}
          named={named}
          lit={labels?.lit}
        />
        <View style={[styles.foot, { paddingBottom: 24 + insets.bottom, paddingLeft: 16 + insets.left, paddingRight: 16 + insets.right }]}>
          <ZoomControls scale={view.scale} onZoomOut={keys.zoomOut} onZoomIn={keys.zoomIn} onFit={keys.fit} />
          <Text style={roomText.hint}>{HINT}</Text>
          {caption ? <Text style={[roomText.caption, styles.caption]}>{caption.map((s) => s.text).join('')}</Text> : null}
          <Text style={[roomText.credit, styles.caption]}>Credit: {credit}</Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  room: { flex: 1, backgroundColor: room.black },
  foot: { alignItems: 'center', gap: 12, paddingTop: 16, backgroundColor: room.black },
  caption: { maxWidth: 640, textAlign: 'center' },
});
