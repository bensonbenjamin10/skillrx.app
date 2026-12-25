import { color, font, openNotes, radius, type } from '@skillrx/tokens';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

/** The degree beside a specialty ("MD"), or a small drawing where none is chosen yet. */
export function PickBadge({ children, quiet }: { children: ReactNode; quiet?: boolean }) {
  return (
    <View style={[styles.box, quiet && styles.quiet]}>
      {typeof children === 'string' ? <Text allowFontScaling={false} style={[styles.text, quiet && styles.quietText]}>{children}</Text> : children}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: 40, height: 40, borderRadius: radius.sm + 2, alignItems: 'center', justifyContent: 'center', backgroundColor: openNotes.tileDeep },
  quiet: { backgroundColor: color.stateChip },
  text: { fontFamily: font.headingBold, fontSize: type.caption.size, color: color.ink },
  quietText: { color: color.muted },
});
