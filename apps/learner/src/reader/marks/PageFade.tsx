import { Platform, View, type StyleProp, type ViewStyle } from 'react-native';
import { withAlpha } from '../concepts/litText';

const WEB = Platform.OS === 'web';
/** The apps draw the fade as a few bands (no gradient view in the app): enough steps that none shows at 18 px. */
const STEPS = 6;

/**
 * The page's colour fading in over what runs on under it (board MarksInk: long lines fade out where they are cut, the
 * crop's foot fades out). `side`: the edge it fades towards. On the web a CSS gradient; in the apps stepped bands. Takes no touch.
 */
export function PageFade({ side, color, style }: { side: 'left' | 'right' | 'bottom'; color: string; style: StyleProp<ViewStyle> }) {
  if (WEB) {
    const image = { backgroundImage: `linear-gradient(to ${side}, ${withAlpha(color, 0)}, ${color})` } as object;
    return <View pointerEvents="none" style={[style, image]} />;
  }
  return (
    <View pointerEvents="none" style={[style, { flexDirection: side === 'bottom' ? 'column' : 'row' }]}>
      {Array.from({ length: STEPS }, (_, i) => (
        <View key={i} style={{ flex: 1, backgroundColor: color, opacity: (side === 'left' ? STEPS - i : i + 1) / STEPS }} />
      ))}
    </View>
  );
}
