import { WEEKS_SAY_TEXT_MAX } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View, type TextStyle } from 'react-native';

/** A line of the box's words, and its padding above and below: one line makes the 48 pill. */
const LINE = type.body.line;
const BOX_PAD = (48 - type.body.line) / 2;

const NO_WEB_OUTLINE = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : null;

interface Props {
  /** Back to change what she said: the box asks for the change. */
  changing: boolean;
  text: string;
  onText: (t: string) => void;
  onSend: () => void;
  sending: boolean;
  /** "Answer 3 questions instead": question 1. */
  onQuestions: () => void;
}

/** The box at the foot of Plan with Rx, said (board PlanSayPhone): her words, the send button, and the questions instead. */
export function SayFooter({ changing, text, onText, onSend, sending, onQuestions }: Props) {
  const can = text.trim().length >= 2 && !sending;
  // One line (the 48 pill) when empty, growing with her words to four lines (design reading 4).
  const [tall, setTall] = useState<number>(LINE);
  return (
    <View style={styles.root}>
      <View style={styles.row}>
        <TextInput
          value={text}
          onChangeText={onText}
          placeholder={changing ? 'Tell Rx what to change…' : 'Tell Rx what’s coming up…'}
          placeholderTextColor={color.muted}
          accessibilityLabel="Tell Rx what’s coming up"
          multiline
          onContentSizeChange={(e) => setTall(Math.min(LINE * 4, Math.max(LINE, Math.ceil(e.nativeEvent.contentSize.height - 2 * BOX_PAD))))}
          maxLength={WEEKS_SAY_TEXT_MAX}
          style={[styles.box, { height: (text ? tall : LINE) + 2 * BOX_PAD }, NO_WEB_OUTLINE]}
          {...(Platform.OS === 'web' ? { onKeyPress: (e: { nativeEvent: { key: string; shiftKey?: boolean }; preventDefault?: () => void }) => { if (e.nativeEvent.key === 'Enter' && !e.nativeEvent.shiftKey) { e.preventDefault?.(); if (can) onSend(); } } } : null)}
        />
        <Pressable accessibilityRole="button" accessibilityLabel="Send to Rx" accessibilityState={{ disabled: !can }} disabled={!can} onPress={onSend} style={({ pressed }) => [styles.send, !can && styles.off, pressed && styles.pressed]}>
          <Text style={styles.arrow} aria-hidden>
            ↑
          </Text>
        </Pressable>
      </View>
      <Button variant="link" label="Answer 3 questions instead" onPress={onQuestions} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: space.sm, alignItems: 'stretch' },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: space.sm },
  box: { flex: 1, paddingHorizontal: space.lg, paddingVertical: BOX_PAD, borderRadius: radius.sheet, borderWidth: 1, borderColor: color.border, backgroundColor: color.surface, fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
  send: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: color.teal },
  off: { backgroundColor: color.control },
  pressed: { opacity: 0.7 },
  arrow: { fontFamily: font.uiSemibold, fontSize: type.lead.size, color: color.surface },
});
