import { color, font, space, type } from '@skillrx/tokens';
import { Screen, useLayout } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ConnectAside } from './ConnectAside';

/**
 * The frame of /connect-ai, in the sign-in frame's look: phone edge to edge, tablet a white card under a brand bar,
 * web the dark side panel beside the column. No Back: the page is opened by Claude or ChatGPT, and leaves to them.
 */
export function ConnectFrame({ children }: { children: ReactNode }) {
  const { layoutClass } = useLayout('form', true);
  return (
    <Screen kind="form" card aside={<ConnectAside />}>
      {layoutClass === 'desktop' ? <View style={styles.desktopTop} /> : (
        <View style={styles.brand}>
          <View style={styles.mark}><Text style={styles.markText}>Rx</Text></View>
          <Text style={styles.name}>SkillRx admin</Text>
        </View>
      )}
      {children}
    </Screen>
  );
}

const styles = StyleSheet.create({
  desktopTop: { height: 72 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginBottom: space.xl },
  mark: { width: 30, height: 30, borderRadius: 9, backgroundColor: color.teal, alignItems: 'center', justifyContent: 'center' },
  markText: { color: color.onAccent, fontFamily: font.headingBold, fontSize: type.small.size },
  name: { color: color.ink, fontFamily: font.headingBold, fontSize: type.lead.size },
});
