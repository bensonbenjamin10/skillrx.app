import { RX_QUESTION_MAX } from '@skillrx/contracts';
import { font, type } from '@skillrx/tokens';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View, type TextStyle } from 'react-native';
import { useReaderTheme } from '../theme';
import type { ComposerState } from './conversation';

const WEB = Platform.OS === 'web';
/** The teal border shows focus, so the browser's own ring is off (as the recall answer field). */
const NO_WEB_OUTLINE = WEB ? ({ outlineStyle: 'none' } as unknown as TextStyle) : null;
const FIELD = { min: 48, max: 112, border: 1.5 } as const;

interface Props {
  state: ComposerState;
  /** On the web beside the note: the doctor can type at once. Never on a phone, where the keyboard would cover the rows. */
  autoFocus: boolean;
  onChange: (text: string) => void;
  onSend: () => void;
  /** Esc in the field (the web's field keeps its keys from the page, so Ask Rx's own Esc never hears this one). */
  onEscape: () => void;
}

/**
 * Where the doctor types to Rx (boards Rx2SuggestPhone, Rx2States): a field that grows to four lines and shrinks back, and Send. Enter
 * sends on a keyboard. Switched off it still shows what was typed: "What you typed is kept."
 */
export function RxComposer({ state, autoFocus, onChange, onSend, onEscape }: Props) {
  const t = useReaderTheme();
  const [focused, setFocused] = useState(false);
  // The web's field does not size itself to its words, so an unseen copy of the words, as wide as the field, is measured.
  const [words, setWords] = useState(0);
  const height = WEB ? { height: Math.max(FIELD.min, Math.min(FIELD.max, words)) } : null;
  const ready = !state.disabled && state.value.trim().length >= 2;
  return (
    <View style={styles.row}>
      <View style={styles.fieldBox}>
        {WEB ? (
          <Text aria-hidden style={[styles.words, styles.copy]} onLayout={(e) => setWords(e.nativeEvent.layout.height)}>
            {state.value}
            {'\u200b'}
          </Text>
        ) : null}
        <TextInput
          accessibilityLabel="Your question to Rx"
          placeholder={state.placeholder}
          placeholderTextColor={t.muted}
          value={state.value}
          onChangeText={onChange}
          maxLength={RX_QUESTION_MAX}
          multiline
          rows={1}
          editable={!state.disabled}
          autoFocus={autoFocus}
          returnKeyType="send"
          blurOnSubmit
          onSubmitEditing={() => ready && onSend()}
          onKeyPress={(e) => e.nativeEvent.key === 'Escape' && onEscape()}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[styles.words, styles.field, { color: state.disabled ? t.muted : t.ink, backgroundColor: t.surface, borderColor: focused && !state.disabled ? t.teal : t.control }, height, NO_WEB_OUTLINE]}
        />
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Send to Rx"
        accessibilityState={{ disabled: !ready }}
        disabled={!ready}
        onPress={onSend}
        style={({ pressed }) => [styles.send, { backgroundColor: ready ? t.teal : t.control }, pressed && styles.pressed]}
      >
        <Text style={[styles.arrow, { color: ready ? t.onAccent : t.surface }]}>↑</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  fieldBox: { flex: 1, minWidth: 0 },
  /** What the field and its unseen copy share, so the copy wraps as the field does. */
  words: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12, borderWidth: FIELD.border, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  copy: { position: 'absolute', left: 0, right: 0, top: 0, opacity: 0, borderColor: 'transparent', pointerEvents: 'none' },
  field: { minHeight: FIELD.min, maxHeight: FIELD.max, borderRadius: 24 },
  send: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  arrow: { fontFamily: font.uiSemibold, fontSize: type.title.size, lineHeight: 24 },
  pressed: { opacity: 0.85 },
});
