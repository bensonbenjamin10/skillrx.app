import type { CodeChannel } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { Button, FieldError } from '@skillrx/ui';
import type { ComponentRef, RefObject } from 'react';
import { StyleSheet, Text, View, type TextInput } from 'react-native';
import { PhoneField } from './PhoneField';
import { TermsNote } from './TermsNote';

interface Props {
  number: string;
  onNumber: (v: string) => void;
  /** Checked as she leaves the field, never while she types (board OP18). */
  onLeave?: () => void;
  error: string | null;
  /** The channel a code is being sent on. */
  busy: CodeChannel | null;
  disabled?: boolean;
  onSend: (channel?: CodeChannel) => void;
  termsUrl: string;
  onNotice: () => void;
  autoFocus?: boolean;
  inputRef?: RefObject<ComponentRef<typeof TextInput> | null>;
}

/**
 * Her WhatsApp number, the two ways to get a code and the terms: the end of the opening and the start of sign-in are
 * the same form. It scrolls as one, so a phone's keyboard never leaves the field without its actions.
 */
export function NumberForm({ number, onNumber, onLeave, error, busy, disabled, onSend, termsUrl, onNotice, autoFocus = false, inputRef }: Props) {
  return (
    <>
      <Text style={styles.label}>WhatsApp number</Text>
      <PhoneField inputRef={inputRef} autoFocus={autoFocus} value={number} onChange={onNumber} onLeave={onLeave} onSubmit={() => onSend()} />
      {/* One line is kept for the hint or the error that takes its place, so the actions stay where they are. */}
      <View style={styles.hint}>{error ? <FieldError message={error} /> : <Text style={styles.hintText}>We send a 6-digit code. No password.</Text>}</View>
      <Button label={busy === 'whatsapp' ? 'Sending…' : 'Send code on WhatsApp'} onPress={() => onSend()} busy={busy === 'whatsapp'} disabled={disabled || busy === 'sms'} />
      <Button label={busy === 'sms' ? 'Sending…' : 'Get it by SMS instead'} variant="link" onPress={() => onSend('sms')} busy={busy === 'sms'} disabled={disabled || busy === 'whatsapp'} />
      <TermsNote termsUrl={termsUrl} onNotice={onNotice} />
    </>
  );
}

const styles = StyleSheet.create({
  label: { marginTop: space.md, marginBottom: space.sm, fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  hint: { marginTop: 6, marginBottom: space.sm, minHeight: type.label.line },
  hintText: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
});
