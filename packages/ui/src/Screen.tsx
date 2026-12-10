import { color } from '@skillrx/tokens';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { ContentKind } from './layout';
import { useLayout } from './useLayout';

export interface ScreenProps {
  children: ReactNode;
  /** What the main column holds; sets its width on tablet and web. */
  kind?: ContentKind;
  /** The reader sits on the cream page; everything else on the neutral frame. */
  surface?: 'frame' | 'page';
  scroll?: boolean;
  /** Pinned below the content (primary actions), inside the safe area. */
  footer?: ReactNode;
}

/** Every screen starts here: safe area, surface, gutters and content width are inherited, never re-decided. */
export function Screen({ children, kind = 'feed', surface = 'frame', scroll = true, footer }: ScreenProps) {
  const { gutter, contentWidth } = useLayout(kind);
  const column = { width: contentWidth, alignSelf: 'center' as const };
  const bg = { backgroundColor: surface === 'page' ? color.page : color.frame };
  const body = <View style={[styles.column, column]}>{children}</View>;
  return (
    <SafeAreaView style={[styles.root, bg]} edges={['top', 'bottom', 'left', 'right']}>
      {scroll ? (
        <ScrollView contentContainerStyle={[styles.scroll, { paddingHorizontal: gutter }]}>{body}</ScrollView>
      ) : (
        <View style={[styles.scroll, styles.fill, { paddingHorizontal: gutter }]}>{body}</View>
      )}
      {footer ? <View style={[column, styles.footer]}>{footer}</View> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  fill: { flex: 1 },
  scroll: { flexGrow: 1, paddingTop: 24, paddingBottom: 24 },
  column: { flexGrow: 1 },
  footer: { paddingBottom: 16, paddingTop: 8 },
});
