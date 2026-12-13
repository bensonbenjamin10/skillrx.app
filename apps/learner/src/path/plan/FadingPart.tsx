import { color } from '@skillrx/tokens';
import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

/** The house fade (as the reader's tab bar): steps of the card's colour, strongest at the edge. */
const FADE = [0.25, 0.5, 0.75, 0.92];

/**
 * The part of a capped card that scrolls (Plan with Rx on a tablet and the web), with a fade at its bottom edge while
 * more is below, so she knows to scroll (design pass, 14 Dec).
 */
export function FadingPart({ children }: { children: ReactNode }) {
  const [view, setView] = useState(0);
  const [content, setContent] = useState(0);
  const [atEnd, setAtEnd] = useState(false);
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
    setAtEnd(contentOffset.y + layoutMeasurement.height >= contentSize.height - 4);
  };
  const more = content > view + 1 && !atEnd;
  return (
    <View style={styles.part} onLayout={(e: LayoutChangeEvent) => setView(e.nativeEvent.layout.height)}>
      <ScrollView contentContainerStyle={styles.inner} keyboardShouldPersistTaps="handled" onContentSizeChange={(_, h) => setContent(h)} onScroll={onScroll} scrollEventThrottle={64}>
        {children}
      </ScrollView>
      {more ? (
        <View pointerEvents="none" style={styles.fade}>
          {FADE.map((o) => <View key={o} style={[styles.step, { opacity: o }]} />)}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  part: { flexShrink: 1, minHeight: 0, marginHorizontal: -4 },
  inner: { paddingHorizontal: 4 },
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  step: { height: 7, backgroundColor: color.surface },
});
