import { font, touchTarget, type } from '@skillrx/tokens';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { type Asset, pictureUrl } from './pictureUrl';

interface Props {
  open: boolean;
  asset: Asset;
  alt: string;
  onClose: () => void;
}

/** The largest stored size: zoom is for detail, so it asks for 1920 (or the original, when smaller). */
const ZOOM_CSS_WIDTH = 1920;

/**
 * A picture over the whole screen on black, for detail ("Tap to zoom"): pinch to zoom where the platform scrolls with
 * zoom (iOS), and a close button in the corner that also answers the back gesture. The page behind keeps its place.
 */
export function ZoomViewer({ open, asset, alt, onClose }: Props) {
  const { top } = useSafeAreaInsets();
  return (
    <Modal visible={open} animationType="fade" onRequestClose={onClose} supportedOrientations={['portrait', 'landscape']}>
      <View style={styles.page}>
        <ScrollView maximumZoomScale={4} minimumZoomScale={1} centerContent contentContainerStyle={styles.fill} style={styles.fill}>
          <Image source={{ uri: pictureUrl(asset, ZOOM_CSS_WIDTH, 1) }} style={styles.fill} resizeMode="contain" accessible accessibilityLabel={alt} />
        </ScrollView>
        <Pressable accessibilityRole="button" accessibilityLabel="Close the picture" onPress={onClose} style={[styles.close, { top: top + 8 }]}>
          <Text style={styles.closeMark}>✕</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

/** The viewer is the picture's own dark room in every reading theme. */
const ROOM = '#000000';
const INK = '#FFFFFF';

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: ROOM },
  fill: { flex: 1, width: '100%' },
  close: {
    position: 'absolute',
    left: 8,
    width: touchTarget,
    height: touchTarget,
    borderRadius: touchTarget / 2,
    backgroundColor: 'rgba(15,27,45,0.78)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeMark: { fontFamily: font.uiSemibold, fontSize: type.lead.size, lineHeight: type.lead.line, color: INK },
});
