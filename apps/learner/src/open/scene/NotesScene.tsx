import { NOTE_PAGE, useOpenLayout, useReducedMotion, type OpenLayout } from '@skillrx/ui';
import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SceneClockProvider, useSceneFront } from './clock';
import { useMood } from './moods';
import { NotePage } from './NotePage';
import { PAGES } from './pages';
import { Sky } from './Sky';

const RISE_MS = 620;

/** The pages, each over the last. The browser is told their order with their moves; a phone by the clock. */
function Pages({ width }: { width: number }) {
  const front = useSceneFront();
  const order = (i: number) => (Platform.OS === 'web' ? undefined : i === front ? 3 : 2);
  return <>{PAGES.map((p, i) => <NotePage key={p.title} page={i} width={width} top={order(i)} />)}</>;
}

interface Props {
  /** False while another page covers it. */
  running?: boolean;
  /** A band at the head of a page (Me), under its safe area, in place of the whole window. */
  band?: { width: number; height: number; stage: Pick<OpenLayout['stage'], 'centre' | 'page' | 'top' | 'sky'> };
}

/**
 * The one moving picture behind the opening (ADR-0042, Open notes): SkillRx's own notes pass by and the one in front is
 * read. It stands under every step from the splash to the code. A picture only: no touch reaches it and a screen reader
 * is not told of it.
 */
export function NotesScene({ running = true, band }: Props) {
  const open = useOpenLayout();
  const { width, height, stage } = band ?? open;
  const insets = useSafeAreaInsets();
  const { dawn, pace, arrived } = useMood();
  const still = useReducedMotion();
  const rise = useRef(new Animated.Value(arrived ? 1 : 0)).current;
  useEffect(() => {
    if (!arrived) return;
    const run = Animated.timing(rise, { toValue: 1, duration: still ? 0 : RISE_MS, easing: Easing.bezier(0.2, 0.9, 0.3, 1), useNativeDriver: Platform.OS !== 'web' });
    run.start();
    return () => run.stop();
  }, [arrived, still, rise]);
  const top = (band ? 0 : insets.top) + stage.top;
  const tall = (stage.page * NOTE_PAGE.height) / NOTE_PAGE.width;
  return (
    <View style={styles.scene} pointerEvents="none" aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Sky width={width} height={height} sky={stage.sky} dawn={dawn} glow={{ x: stage.centre, y: top + tall * 0.4, r: stage.page * 1.5 }} />
      <SceneClockProvider pace={arrived && running ? pace : 0}>
        <Animated.View style={[styles.pages, { left: stage.centre, top, opacity: rise, transform: [{ translateY: rise.interpolate({ inputRange: [0, 1], outputRange: [height * 0.45, 0] }) }] }]}>
          <Pages width={stage.page} />
        </Animated.View>
      </SceneClockProvider>
    </View>
  );
}

const styles = StyleSheet.create({
  scene: { ...StyleSheet.absoluteFill, overflow: 'hidden' } as object,
  pages: { position: 'absolute', width: 0, height: 0 },
});
