import { type ComponentRef, useRef, useState } from 'react';
import { Image, type LayoutChangeEvent, PixelRatio, Platform, StyleSheet, Text, View } from 'react-native';
import { type Asset, pictureUrl } from '../pictureUrl';
import { room, roomText } from './room';
import { useZoomGestures } from './useZoomGestures';
import { type ZoomPin, ZoomPins } from './ZoomPins';
import { fitBox, type Size, type ZoomView } from './zoomMath';

interface Props {
  asset: Asset;
  alt: string;
  pass: string | null;
  /** The pass could not be fetched (offline). */
  passFailed: boolean;
  /** A size was refused with this pass: it may have run out while the reader stayed open. */
  onPassFailed: (bad: string) => void;
  view: ZoomView;
  setView: (v: ZoomView) => void;
  onArea: (area: Size) => void;
  pins?: readonly ZoomPin[];
  named: (id: string) => boolean;
  /** The label Rx is showing. */
  lit?: string | null;
}

/** Zoom is for detail: it loads the largest stored size (1920 wide, or the original when smaller). */
const ZOOM_CSS_WIDTH = 1920;

/**
 * The picture's area between the bar and the controls (board "Picture zoom"): the picture fitted whole at 100%, moved
 * and scaled by the doctor's hands, its pins on top, everything outside the area clipped so no control covers a pin.
 */
export function ZoomStage({ asset, alt, pass, passFailed, onPassFailed, view, setView, onArea, pins, named, lit }: Props) {
  const ref = useRef<ComponentRef<typeof View>>(null);
  const [area, setArea] = useState<Size>({ width: 0, height: 0 });
  // Each layer fails on its own: a missing largest size leaves the screen's size in place.
  const [smallFailed, setSmallFailed] = useState(false);
  const [largeFailed, setLargeFailed] = useState(false);
  const failed = smallFailed && largeFailed;
  const refused = (layer: (v: boolean) => void) => () => {
    layer(true);
    if (pass) onPassFailed(pass);
  };
  const fit = fitBox(asset, area);
  const hands = useZoomGestures({ area, fit, view, setView, areaRef: ref });
  const layout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setArea({ width, height });
    onArea({ width, height });
  };
  return (
    <View ref={ref} style={[styles.area, styles.web]} onLayout={layout} {...hands}>
      {failed || (!pass && passFailed) ? (
        <Text style={[roomText.hint, styles.missing]}>{`Picture not downloaded. ${alt}`}</Text>
      ) : !pass || area.width === 0 ? null : (
        <View
          style={{
            position: 'absolute',
            width: fit.width,
            height: fit.height,
            left: (area.width - fit.width) / 2,
            top: (area.height - fit.height) / 2,
            transform: [{ translateX: view.x }, { translateY: view.y }, { scale: view.scale }],
          }}
        >
          {/* The size the screen already has shows at once (no black wait); the largest size lands over it. */}
          {smallFailed ? null : (
            <Image source={{ uri: pictureUrl(asset, fit.width, PixelRatio.get(), pass) }} resizeMode="contain" onError={refused(setSmallFailed)} style={StyleSheet.absoluteFill} />
          )}
          {largeFailed ? null : (
            <Image
              source={{ uri: pictureUrl(asset, ZOOM_CSS_WIDTH, 1, pass) }}
              accessible
              accessibilityRole="image"
              accessibilityLabel={alt}
              resizeMode="contain"
              onError={refused(setLargeFailed)}
              style={StyleSheet.absoluteFill}
            />
          )}
        </View>
      )}
      {pins && !failed ? <ZoomPins pins={pins} view={view} fit={fit} area={area} named={named} lit={lit} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  area: { flex: 1, overflow: 'hidden', backgroundColor: room.black },
  // On the web the page must not pinch or scroll under the fingers, and the pointer says the picture can be dragged.
  web: Platform.OS === 'web' ? ({ touchAction: 'none', cursor: 'grab', userSelect: 'none' } as object) : {},
  missing: { margin: 24, textAlign: 'center', color: room.soft },
});
