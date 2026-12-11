import type { CodeChannel } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import * as Clipboard from 'expo-clipboard';
import { Pressable, StyleSheet, Text, View } from 'react-native';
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
 * server can switch to SMS when the WhatsApp code was never used; the alternatives name theirs.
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
      <Pressable accessibilityRole="button" disabled={busy} onPress={() => void paste()} style={styles.chip}>
        <Text style={styles.chipText}>Paste code from {LABEL[channel]}</Text>
      </Pressable>
      {waiting ? (
        <Text style={styles.wait} accessibilityLiveRegion="polite">
          Resend in {mmss(secondsLeft)}
          {alternatives.length ? ` · ${alternatives.map((a) => `${LABEL[a]} instead`).join(' · ')}` : ''}
        </Text>
      ) : (
        <View style={styles.links}>
          <Pressable accessibilityRole="button" disabled={busy} onPress={() => onResend()} style={styles.hit}>
            <Text style={styles.link}>Send again</Text>
          </Pressable>
          {alternatives.map((a) => (
            <Pressable key={a} accessibilityRole="button" disabled={busy} onPress={() => onResend(a)} style={styles.hit}>
              <Text style={styles.link}>Get it by {LABEL[a]} instead</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { marginTop: 14, flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: space.sm },
  chip: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: color.tealTint },
  chipText: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.tealText },
  wait: { fontFamily: font.ui, fontSize: type.caption.size, color: color.muted },
  links: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  hit: { minHeight: 44, justifyContent: 'center' },
  link: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.tealText },
});
