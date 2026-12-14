import { color, font, radius, space, type } from '@skillrx/tokens';
import { RowChevron, RxMark } from '@skillrx/ui';
import { forwardRef, type ComponentRef } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SEARCH_RX, SEARCH_RX_ID } from '../reader/rx/search';

const web = Platform.OS === 'web';

/** The row's place among the results for ↑ ↓ (useResultKeys); no result's key looks like it. */
export const FOLLOW_UP_KEY = 'rx-follow-up';

/**
 * "Ask Rx a follow-up", Search's last row once Rx has answered (boards SearchResults*, AskSearchTap): opens the Ask Rx
 * layer with her search and that answer as its first turn. Lit (teal wash and border) while the layer is beside the results.
 */
export const FollowUpRow = forwardRef<ComponentRef<typeof Pressable>, { lit: boolean; open: boolean; onPress: () => void; onFocus?: () => void; onBlur?: () => void }>(function FollowUpRow({ lit, open, onPress, onFocus, onBlur }, ref) {
  return (
    <Pressable
      ref={ref}
      accessibilityRole="button"
      accessibilityLabel={SEARCH_RX.followUp}
      onPress={onPress}
      onFocus={onFocus}
      onBlur={onBlur}
      {...(web ? { dataSet: { srow: FOLLOW_UP_KEY }, 'aria-controls': SEARCH_RX_ID, 'aria-expanded': open, ...(lit ? { 'aria-current': 'true' as const } : null) } : null)}
      style={({ pressed }) => [styles.row, lit && styles.lit, pressed && styles.pressed]}
    >
      <RxMark size={28} />
      <View style={styles.words}>
        <Text style={styles.text}>{SEARCH_RX.followUp}</Text>
      </View>
      <RowChevron />
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, borderRadius: radius.lg, borderWidth: 1, borderColor: color.border, backgroundColor: color.surface },
  lit: { borderColor: color.teal, backgroundColor: color.tealTint },
  pressed: { opacity: 0.7 },
  words: { flex: 1 },
  text: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line, color: color.tealText },
});
