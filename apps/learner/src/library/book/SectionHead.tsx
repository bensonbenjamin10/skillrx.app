import { color, font, space, type } from '@skillrx/tokens';
import { forwardRef, type ComponentRef } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

const web = Platform.OS === 'web';

/**
 * A section's head (boards LibPart*, rule 2): "SECTION 1" and its count on one line, then the book's own name in the
 * heading face, two lines at most. It sticks while its section scrolls (rule 2): on the web held `stick` points from the
 * top of the scroller (under the compact head); the apps draw the held head over the list instead (`PartScreen`). A
 * heading for a screen reader, which hears the number, the name and the count.
 */
export const SectionHead = forwardRef<ComponentRef<typeof View>, { number: number; title: string; line: string; stick?: number }>(function SectionHead({ number, title, line, stick }, ref) {
  return (
    <View ref={ref} style={[styles.head, web && stick !== undefined ? ({ position: 'sticky', top: stick, zIndex: 1 } as object) : null]} accessibilityRole="header" aria-level={2} accessibilityLabel={`Section ${number}, ${title}. ${line}.`}>
      <View style={styles.top}>
        <Text style={styles.eyebrow}>{`SECTION ${number}`}</Text>
        <Text style={styles.count}>{line}</Text>
      </View>
      <Text style={styles.title} numberOfLines={2}>
        {title}
      </Text>
    </View>
  );
});

const styles = StyleSheet.create({
  head: { paddingTop: space.lg, paddingBottom: space.sm, gap: 2, backgroundColor: color.frame },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: space.md },
  eyebrow: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line, letterSpacing: 0.6, color: color.tealText },
  count: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted },
  title: { fontFamily: font.heading, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
});
