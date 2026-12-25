import { color, font, space, touchTarget, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

/** One block of Me: its name, what opens the rest of it, and what it holds. */
export function MeSection({ title, all, children }: { title: string; all?: { label: string; onPress: () => void } | null; children: ReactNode }) {
  return (
    <View>
      <View style={styles.head}>
        <Text accessibilityRole="header" aria-level={2} style={styles.title}>{title}</Text>
        {all ? <Button variant="link" label={all.label} accessibilityLabel={`${all.label}, ${title.toLowerCase()}`} onPress={all.onPress} style={styles.all} /> : null}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  // The link's touch room stands in the head's own height, so a head with one is no taller than a head without.
  head: { minHeight: type.headline.line, marginBottom: space.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md },
  title: { fontFamily: font.heading, fontSize: type.headline.size, lineHeight: type.headline.line, color: color.ink },
  all: { marginVertical: (type.headline.line - touchTarget) / 2, marginRight: -space.sm },
});
