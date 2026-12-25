import { color, font, space, type } from '@skillrx/tokens';
import { useOpenLayout } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { StyleSheet, Text } from 'react-native';
import { FOCUSABLE, NO_RING } from '../me/deletion/useFocusOnArrival';
import { useTitleFocus } from './useTitleFocus';

/** A step's question, and the quieter line under it. */
export function OpenTitle({ children, lede, inline }: { children: ReactNode; lede?: ReactNode; /** Beside ←, where there is no step bar. */ inline?: boolean }) {
  const { roomy } = useOpenLayout();
  const ref = useTitleFocus();
  return (
    <>
      <Text ref={ref} {...FOCUSABLE} accessibilityRole="header" aria-level={1} style={[styles.title, NO_RING, roomy && styles.roomy, inline && styles.inline]}>{children}</Text>
      {lede ? <Text style={styles.lede}>{lede}</Text> : null}
    </>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: font.heading, fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line, color: color.ink },
  roomy: { fontSize: type.noteTitle.size, lineHeight: type.noteTitle.line },
  inline: { flex: 1, fontSize: type.paneTitle.size, lineHeight: type.paneTitle.line },
  lede: { marginTop: space.xs, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
});
