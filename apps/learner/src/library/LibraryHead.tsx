import { color, font, space, type } from '@skillrx/tokens';
import { Button, StatusStrip } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { TabHead } from '../nav/TabHead';
import { BACK_TO_OWN, meanwhileLine } from './view';

/**
 * The Library's head (boards LibHome*, LibPartTablet): the strip when offline or stale, "Library", the book's line on
 * two columns ("Harrison's 21e · your Medicine textbook"), and in a subject opened meanwhile the line that says so with
 * the way back. On two columns it stays over both panes while a part opens in the left one. `switcher`: Notes · Saved,
 * at the head's right.
 */
export function LibraryHead({ strip, onRefresh, line, meanwhile, switcher }: { strip: { line: string; action: string } | null; onRefresh: () => void; line: string | null; meanwhile: { name: string; onBack: () => void } | null; switcher?: ReactNode }) {
  return (
    <View style={styles.header}>
      {strip ? <StatusStrip text={strip.line} action={{ label: strip.action, onPress: onRefresh }} /> : null}
      <TabHead end={switcher}>
        <View style={styles.head}>
          <Text accessibilityRole="header" aria-level={1} style={styles.title}>
            Library
          </Text>
          {line && !meanwhile ? <Text style={styles.sub}>{line}</Text> : null}
          {meanwhile ? (
            <View style={styles.meanwhile}>
              <Text style={styles.sub}>{meanwhileLine(meanwhile.name)}</Text>
              <Button variant="link" label={BACK_TO_OWN} onPress={meanwhile.onBack} style={styles.back} />
            </View>
          ) : null}
        </View>
      </TabHead>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { gap: space.xl },
  head: { gap: space.xs },
  title: { fontFamily: font.heading, fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line, color: color.ink },
  sub: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.muted },
  meanwhile: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: space.md },
  back: { marginLeft: -space.xs * 2 },
});
