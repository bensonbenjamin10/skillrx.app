import { color } from '@skillrx/tokens';
import { BONES, READER_LINE, readerBarHeight, Skeleton, useFontScale, useReaderLayout } from '@skillrx/ui';
import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, useColorScheme } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { themeFor } from '../../reader/theme';
import { useThemePref } from '../../reader/useThemePref';
import type { Box } from './boxes';

const GROW_MS = 300;
const INSET = 24;
/** The reader's own space over its loading shapes (`ReaderStates`). */
const LEAD = 24;

/**
 * Today's page growing until it is the note's own page, in the reading theme she picked; then the note opens on it. It
 * carries the note's loading shapes to where the reader has them, so no moment of it is an empty page.
 */
export function OpeningPage({ from, to, onOpen }: { from: Box; to: Pick<Box, 'width' | 'height'>; onOpen: () => void }) {
  const [pref] = useThemePref();
  const theme = themeFor(pref ?? 'paper', useColorScheme() === 'dark');
  const { layoutClass, columnLeft, contentWidth } = useReaderLayout();
  const top = useSafeAreaInsets().top + readerBarHeight(layoutClass === 'phone', useFontScale()) + READER_LINE + LEAD;
  const at = useRef(new Animated.Value(0)).current;
  const open = useRef(onOpen);
  open.current = onOpen;
  useEffect(() => {
    const run = Animated.timing(at, { toValue: 1, duration: GROW_MS, easing: Easing.bezier(0.3, 0.7, 0.2, 1), useNativeDriver: false });
    run.start(({ finished }) => finished && open.current());
    return () => run.stop();
  }, [at]);
  const go = (a: number, b: number) => at.interpolate({ inputRange: [0, 1], outputRange: [a, b] });
  return (
    <Animated.View
      aria-hidden
      style={[
        styles.page,
        {
          left: go(from.x, 0), top: go(from.y, 0), width: go(from.width, to.width), height: go(from.height, to.height),
          borderRadius: go(14, 0), backgroundColor: at.interpolate({ inputRange: [0, 1], outputRange: [color.surface, theme.page] }),
        },
      ]}
    >
      <Animated.View style={[styles.bones, { left: go(INSET, columnLeft), top: go(INSET, top), width: go(from.width - INSET * 2, contentWidth), opacity: at.interpolate({ inputRange: [0, 0.4], outputRange: [0, 1], extrapolate: 'clamp' }) }]}>
        <Skeleton bones={BONES.note} label="Loading the note" tint={theme.track} />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({ page: { position: 'absolute', overflow: 'hidden' }, bones: { position: 'absolute' } });
