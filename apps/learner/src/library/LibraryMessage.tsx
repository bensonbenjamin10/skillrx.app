import { color, font, space, type } from '@skillrx/tokens';
import { announceProps, Button, type Announce } from '@skillrx/ui';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { ResumeButton } from './ResumeButton';

/**
 * The Library with nothing to list (boards StateLibraryError, StatePartNone): what is so, why, and the way on, on the
 * page itself and not in a card. `alert` when something failed.
 */
export function LibraryMessage({ title, body, action, second, announce, gutter = 20, level = 1 }: { title: string; body?: string | null; action?: { label: string; onPress: () => void }; second?: { label: string; onPress: () => void }; announce: Announce; gutter?: number; level?: 1 | 2 }) {
  return (
    <View style={[styles.box, { paddingHorizontal: gutter }]} {...announceProps(announce, Platform.OS === 'web')}>
      <Text accessibilityRole="header" aria-level={level} style={styles.title}>{title}</Text>
      {body ? <Text style={styles.body}>{body}</Text> : null}
      {action || second ? (
        <View style={styles.actions}>
          {action ? <ResumeButton label={action.label} spoken={action.label} onPress={action.onPress} /> : null}
          {second ? <Button variant="link" label={second.label} onPress={second.onPress} /> : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { maxWidth: 500, paddingTop: 44, paddingBottom: space.xxl, gap: 6 },
  title: { fontFamily: font.headingBold, fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line, letterSpacing: -0.5, color: color.ink },
  body: { fontFamily: font.ui, fontSize: type.lead.size, lineHeight: type.lead.line, color: color.textSecondary },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.md, marginTop: 14 },
});
