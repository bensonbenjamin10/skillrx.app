import { color, font, type } from '@skillrx/tokens';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BackButton } from './BackButton';

export interface BarScreenProps {
  /** The bar: back at the left, the page's name (none on an open update, which has its own title), and what stands at the right. */
  title?: string;
  onBack: () => void;
  backLabel?: string;
  right?: ReactNode;
  /** The reading page is cream; a list sits on the neutral frame. */
  surface?: 'frame' | 'page';
  /** The column's width, the room above and under it, and the gap between its parts: from the layout seam. */
  column: { width: number; top: number; foot: number; gap: number };
  children: ReactNode;
  /** Actions held at the foot of the page, above the safe area. */
  footer?: ReactNode;
  overlay?: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
}

/**
 * A page opened over the tabs, under a 56-point bar (boards FeedPhone, FeedUpright, ArticlePhone): safe area, bar and
 * one centred column that scrolls. The page's name is its heading where it has one.
 */
export function BarScreen({ title, onBack, backLabel, right, surface = 'frame', column, children, footer, overlay, refreshing, onRefresh }: BarScreenProps) {
  const page = surface === 'page';
  const ground = { backgroundColor: page ? color.page : color.frame };
  return (
    <SafeAreaView style={[styles.fill, ground]} edges={['top', 'left', 'right', 'bottom']}>
      <View style={[styles.bar, { borderBottomColor: page ? color.pageBorder : color.line }]}>
        <View style={styles.back}>
          <BackButton onPress={onBack} accessibilityLabel={backLabel} />
        </View>
        <View style={styles.name}>
          {title ? (
            <Text accessibilityRole="header" aria-level={1} numberOfLines={1} style={styles.title}>
              {title}
            </Text>
          ) : null}
        </View>
        {right}
      </View>
      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'web' ? undefined : 'padding'} enabled={Platform.OS !== 'web'}>
        <View style={styles.fill} role={Platform.OS === 'web' ? 'main' : undefined}>
          <ScrollView
            style={styles.fill}
            contentContainerStyle={{ paddingTop: column.top, paddingBottom: column.foot }}
            refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={color.teal} /> : undefined}
          >
            <View style={[styles.column, { width: column.width, gap: column.gap }]}>{children}</View>
          </ScrollView>
          {overlay ? <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>{overlay}</View> : null}
        </View>
        {footer ? <View style={styles.foot}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  bar: { height: 56, flexDirection: 'row', alignItems: 'center', gap: 2, paddingHorizontal: 6, borderBottomWidth: 1 },
  back: { marginLeft: 10 },
  name: { flex: 1, minWidth: 0 },
  title: { fontFamily: font.uiSemibold, fontSize: type.lead.size, lineHeight: type.lead.line, color: color.ink },
  column: { alignSelf: 'center' },
  foot: { backgroundColor: color.surface, borderTopWidth: 1, borderTopColor: color.line, paddingHorizontal: 18, paddingVertical: 12 },
});
