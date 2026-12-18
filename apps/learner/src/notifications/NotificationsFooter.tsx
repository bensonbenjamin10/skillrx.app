import { color, font, space, type } from '@skillrx/tokens';
import { Button, useLayout } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';

interface Props {
  saving: boolean;
  /** Another call (a pause, a resume) is running. */
  busy: boolean;
  error: string | null;
  /** She tried to leave with changes: ask to save them or let them go. */
  asking: boolean;
  onSave: () => void;
  onCancel: () => void;
  onDiscard: () => void;
}

/** Save and Cancel under the form (board NotifPhone), and the question when she leaves with changes unsaved. */
export function NotificationsFooter({ saving, busy, error, asking, onSave, onCancel, onDiscard }: Props) {
  // Pinned under the form on a phone, so rows scroll under it: a hairline at its top edge (board NotifPhone).
  const pinned = useLayout('form').layoutClass === 'phone';
  return (
    <View style={[styles.footer, pinned && styles.pinned]}>
      {error ? <Text style={styles.error} accessibilityRole="alert">{error}</Text> : null}
      {asking && !saving ? <Text style={styles.ask} accessibilityRole="alert">Save your changes?</Text> : null}
      <Button label={saving ? 'Saving…' : 'Save'} busy={saving} disabled={busy && !saving} onPress={onSave} />
      {asking && !saving ? <Button label="Discard changes" variant="link" onPress={onDiscard} /> : <Button label="Cancel" variant="link" onPress={onCancel} disabled={saving} />}
    </View>
  );
}

const styles = StyleSheet.create({
  footer: { gap: 6 },
  pinned: { borderTopWidth: 1, borderTopColor: color.border, paddingTop: space.sm },
  error: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.danger, textAlign: 'center' },
  ask: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink, textAlign: 'center' },
});
