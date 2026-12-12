import { font, radius, type } from '@skillrx/tokens';
import { useState, type ReactNode } from 'react';
import { useWhenBackOnline } from '../../../network/useOnline';
import { Image, PixelRatio, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../../theme';
import { PictureIcon } from './PictureIcon';
import { type Asset, pictureBox, pictureUrl } from './pictureUrl';
import { usePicturePass } from './usePicturePass';
import { ZoomChip } from './zoom/ZoomChip';

interface Props {
  asset: Asset;
  alt: string;
  width: number;
  /** The tallest the box may be; a taller picture is drawn smaller, centred (a portrait scan never outgrows the window). */
  maxHeight: number;
  /** Shown over the picture (a labelled image's pins), in the picture's own box. */
  overlay?: ReactNode;
  /** Opens the zoom viewer; the chip shows once the picture is there to zoom. */
  onZoom?: () => void;
}

/**
 * A picture of the note in its rounded box (boards "Reader with media"): the stored size that covers the box. When the picture cannot load (offline, board "Reader with media offline") the box becomes its
 * description: "Picture not downloaded" and the alt text, so the doctor still learns what it shows.
 */
export function PictureFrame({ asset, alt, width, maxHeight, overlay, onZoom }: Props) {
  const t = useReaderTheme();
  const access = usePicturePass();
  const [loadFailed, setFailed] = useState(false);
  const failed = loadFailed || access.failed;
  // A picture that failed for want of a network loads again when the device is back.
  useWhenBackOnline(() => {
    setFailed(false);
    if (access.failed) access.retry();
  }, failed);
  const box = pictureBox(asset, width, maxHeight);
  if (failed)
    return (
      <View accessibilityRole="image" accessibilityLabel={`Picture not downloaded. ${alt}`} style={[styles.missing, { width, borderColor: t.muted, backgroundColor: t.surface }]}>
        <View style={styles.missingHead}>
          <PictureIcon tint={t.muted} />
          <Text style={[styles.missingLabel, { color: t.muted }]}>Picture not downloaded</Text>
        </View>
        <Text style={[styles.missingAlt, { color: t.ink }]}>{alt}</Text>
      </View>
    );
  return (
    <View style={[box, styles.frame, { backgroundColor: t.panel, alignSelf: box.width < width ? 'center' : 'flex-start' }]}>
      {/* Until the pass is known the box holds its place in the picture's own size, so nothing below it moves. */}
      {access.pass ? (
        <Image
          accessibilityRole="image"
          source={{ uri: pictureUrl(asset, width, PixelRatio.get(), access.pass) }}
          style={box}
          resizeMode="cover"
          accessible
          accessibilityLabel={alt}
          onError={() => setFailed(true)}
        />
      ) : null}
      {overlay}
      {onZoom && access.pass ? <ZoomChip onPress={onZoom} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { borderRadius: radius.lg, overflow: 'hidden', position: 'relative' },
  missing: { minHeight: 150, borderWidth: 1.5, borderStyle: 'dashed', borderRadius: radius.lg, padding: 16, gap: 8 },
  missingHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  missingLabel: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
  missingAlt: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: 22 },
});
