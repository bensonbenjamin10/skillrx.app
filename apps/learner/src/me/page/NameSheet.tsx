import { color, font, space, type } from '@skillrx/tokens';
import { Button, FieldError, Sheet } from '@skillrx/ui';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { onboardingError } from '../../onboarding/errors';
import { useSession } from '../../session/context';
import { NameField } from '../../start/NameField';

interface Props {
  open: boolean;
  name: string | null;
  onClose: () => void;
  /** Saved: the page reads it again. */
  onSaved: () => void;
}

/** The name Rx calls her by, changed from Me (it may be left out at sign-up). */
export function NameSheet({ open, name, onClose, onSaved }: Props) {
  const { client } = useSession();
  const [value, setValue] = useState(name ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Each opening starts from the name as it is.
  const [was, setWas] = useState(open);
  if (open !== was) {
    setWas(open);
    if (open) {
      setValue(name ?? '');
      setError(null);
    }
  }
  const next = value.trim();
  const save = async () => {
    if (!next || busy) return;
    if (next === name) return onClose();
    setBusy(true);
    setError(null);
    try {
      await client.identity.updateMe({ displayName: next });
      onSaved();
      onClose();
    } catch (e) {
      setError(onboardingError(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Sheet open={open} onClose={busy ? () => undefined : onClose} accessibilityLabel="Your name">
      <View style={styles.box}>
        <Text accessibilityRole="header" aria-level={2} style={styles.title}>What should Rx call you?</Text>
        <NameField required value={value} onChange={(v) => { setValue(v); setError(null); }} onSubmit={() => void save()} />
        {error ? <FieldError message={error} /> : null}
        <Button label={busy ? 'Saving…' : 'Save my name'} busy={busy} disabled={!next} onPress={() => void save()} />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  box: { gap: space.lg, paddingBottom: space.sm },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink, paddingRight: 40 },
});
