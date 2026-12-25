import type { UpdateFeed } from '@skillrx/contracts';
import { color, font, type } from '@skillrx/tokens';
import { type LayoutClass, updateTileWidth } from '@skillrx/ui';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Icon } from '../Icon';
import { headingOf } from '../words';
import { openUpdate } from '../open';
import { UpdateTile } from './UpdateTile';

const GAP = 12;
/** The row is a taste: the rest are one tap away on See all. */
const ROW_MAX = 8;

/**
 * "New in Medicine" on Today, under the day's session (boards Main, TodayWeb): cards that scroll sideways, and See all.
 * On a phone it runs to the window's edges (`bleed`: the page's gutter).
 */
export function UpdatesRow({ feed, layoutClass, bleed }: { feed: UpdateFeed; layoutClass: LayoutClass; bleed: number }) {
  const width = updateTileWidth(layoutClass);
  const heading = headingOf(feed.subject);
  return (
    <View role="region" aria-label={heading}>
      <View style={styles.head}>
        <Text accessibilityRole="header" aria-level={2} numberOfLines={1} style={styles.title}>
          {heading}
        </Text>
        <Pressable accessibilityRole="link" accessibilityLabel={`See all, ${heading}`} onPress={() => router.push('/updates')} style={({ pressed }) => [styles.all, pressed && styles.pressed]}>
          <Text style={styles.allText}>See all</Text>
          <Icon name="go" size={16} tint={color.tealText} />
        </Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={width + GAP} decelerationRate="fast" style={{ marginHorizontal: -bleed }} contentContainerStyle={[styles.cards, { paddingHorizontal: bleed }]}>
        {feed.updates.slice(0, ROW_MAX).map((u) => (
          <UpdateTile key={u.slug} update={u} width={width} onOpen={() => openUpdate(u.slug)} />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  title: { flex: 1, fontFamily: font.heading, fontSize: type.headline.size, lineHeight: type.headline.line, color: color.ink },
  all: { height: 44, flexDirection: 'row', alignItems: 'center', gap: 2, paddingLeft: 12 },
  allText: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.tealText },
  pressed: { opacity: 0.6 },
  cards: { gap: GAP, paddingBottom: 2 },
});
