import { font, touchTarget, type } from '@skillrx/tokens';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useReaderTheme } from './theme';

/** The fade at the right edge of a row that runs on: steps of the surface's colour, strongest at the edge. */
const FADE = [0.25, 0.5, 0.75, 0.92];
/**
 * The tabs share the row up to this width (at least 8 apart), so five fit a 290-wide side panel and in a 640 sheet sit
 * together at the left rather than strung across it. A floor, never a cap: tabs wider than the row still scroll to
 * their last one (a cap on the scroll's content made the overflow unreachable: review M5).
 */
const ROW_SHARE = 340;

interface Props<T extends string> {
  tabs: ReadonlyArray<{ id: T; label: string }>;
  value: T;
  onChange: (id: T) => void;
  /** The colour behind the bar: the fade is drawn in it. */
  surface: string;
  /** The underline under the chosen tab. */
  accent: string;
}

/**
 * The explanation's tabs (round 3, A16, A3-19): one row that fits where it can (tight gaps), and where it cannot (a 320
 * phone, the side panel at TL) scrolls sideways with a fade at the right edge until its last tab is in view, so a tab is
 * never cut off without a sign that there is more.
 */
export function TabBar<T extends string>({ tabs, value, onChange, surface, accent }: Props<T>) {
  const t = useReaderTheme();
  const [view, setView] = useState(0);
  const [content, setContent] = useState(0);
  const [atEnd, setAtEnd] = useState(false);
  const runsOn = content > view + 1;
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
    setAtEnd(contentOffset.x + layoutMeasurement.width >= contentSize.width - 4);
  };
  return (
    <View style={[styles.bar, { borderBottomColor: t.border }]} onLayout={(e: LayoutChangeEvent) => setView(e.nativeEvent.layout.width)}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        onContentSizeChange={(w) => setContent(w)}
        onScroll={onScroll}
        scrollEventThrottle={64}
        accessibilityRole="tablist"
        contentContainerStyle={[styles.row, { minWidth: Math.min(view, ROW_SHARE) }]}
      >
        {tabs.map((x) => {
          const on = x.id === value;
          return (
            <Pressable key={x.id} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => onChange(x.id)} style={[styles.tab, on && { borderBottomColor: accent }]}>
              <Text numberOfLines={1} style={[styles.text, { color: on ? t.ink : t.muted }, on && styles.on]}>{x.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
      {runsOn && !atEnd ? (
        <View pointerEvents="none" style={styles.fade}>
          {FADE.map((o) => <View key={o} style={[styles.fadeStep, { backgroundColor: surface, opacity: o }]} />)}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { borderBottomWidth: 1 },
  row: { justifyContent: 'space-between', columnGap: 8 },
  tab: { paddingVertical: 10, borderBottomWidth: 2, borderBottomColor: 'transparent', minHeight: touchTarget, justifyContent: 'center' },
  text: { fontFamily: font.ui, fontSize: type.label.size },
  on: { fontFamily: font.uiSemibold },
  fade: { position: 'absolute', top: 0, bottom: 1, right: 0, flexDirection: 'row' },
  fadeStep: { width: 7 },
});
