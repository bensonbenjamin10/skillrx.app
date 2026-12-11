import type { CodeChannel } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import * as Clipboard from 'expo-clipboard';
import { StyleSheet, Text, View } from 'react-native';
import { CODE_LENGTH } from './CodeCells';

interface Props {
  channel: CodeChannel;
  secondsLeft: number;
  alternatives: CodeChannel[];
  busy: boolean;
  onPaste: (digits: string) => void;
  /** The clipboard held no 6-digit code, or could not be read (some browsers). */
  onNoCode: () => void;
  onResend: (channel?: CodeChannel) => void;
}

const LABEL: Record<CodeChannel, string> = { whatsapp: 'WhatsApp', sms: 'SMS' };
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/**
 * Under the boxes: paste from the clipboard, then resend after the countdown. "Send again" names no channel, so the
 * server can switch to SMS when the WhatsApp code was never used; the alternatives name theirs and are links at once.
 */
export function CodeTools({ channel, secondsLeft, alternatives, busy, onPaste, onNoCode, onResend }: Props) {
  const paste = async () => {
    const text = await Clipboard.getStringAsync().catch(() => '');
    const m = new RegExp(`\\d{${CODE_LENGTH}}`).exec(text.replace(/\s/g, ''));
    if (m) onPaste(m[0]);
    else onNoCode();
  };
  const waiting = secondsLeft > 0;
  return (
    <View style={styles.row}>
      <Button variant="chip" disabled={busy} label={`Paste code from ${LABEL[channel]}`} onPress={() => void paste()} />
      <View style={styles.links}>
        {waiting ? (
          <Text style={styles.wait} accessibilityLiveRegion="polite">Resend in {mmss(secondsLeft)}</Text>
        ) : (
          <Button variant="link" disabled={busy} label="Send again" onPress={() => onResend()} />
        )}
        {/* Another channel is the doctor's explicit choice, so it never waits for the resend countdown. */}
        {alternatives.map((a) => (
          <Button key={a} variant="link" disabled={busy} label={`Get it by ${LABEL[a]} instead`} onPress={() => onResend(a)} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { marginTop: 14, flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: space.sm },
  wait: { fontFamily: font.ui, fontSize: type.caption.size, color: color.muted },
  links: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: space.md },
});
