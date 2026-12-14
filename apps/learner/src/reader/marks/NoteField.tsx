import { SECTION_NOTE_TEXT_MAX } from '@skillrx/contracts';
import { font, type } from '@skillrx/tokens';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View, type TextStyle } from 'react-native';
import type { NoteFieldState } from '../notes/useNoteField';
import { NOTE_LIMIT_LINE, NOTES_FAILED_LINE } from '../notes/noteRows';
import { useReaderTheme } from '../theme';

const WEB = Platform.OS === 'web';
/** The teal border shows focus, so the browser's own ring is off (as Ask Rx's field). */
const NO_WEB_OUTLINE = WEB ? ({ outlineStyle: 'none' } as unknown as TextStyle) : null;
const FIELD = { min: 48, max: 112, border: 1.5 } as const;

interface Props {
  field: NoteFieldState;
  /** The section in view's title: "Note on <title>…". */
  on: string;
}

/**
 * The typed-note field at the foot of My marks (boards PenMarksPhone, PenMarksPortrait, PenMarksTablet; R1-158): "Note
 * on <section in view>…" with a round send at its right, grey while the field is empty. Enter sends on the web
 * (Shift+Enter is a new line); in the apps the field takes several lines and the round button sends. A send that was
 * not kept leaves her words in the field with the reason under it. Until her notes are listed the field waits (a note
 * saved then would show nowhere); when they could not be listed, a line over it says so, with Try again.
 */
export function NoteField({ field, on }: Props) {
  const t = useReaderTheme();
  const [focused, setFocused] = useState(false);
  // The web's field does not size itself to its words, so an unseen copy of them, as wide as the field, is measured.
  const [words, setWords] = useState(0);
  const height = WEB ? { height: Math.max(FIELD.min, Math.min(FIELD.max, words)) } : null;
  const ready = field.open && !field.sending && field.value.trim().length > 0;
  const label = `Note on ${on}`;
  return (
    <View style={styles.wrap}>
      {field.listFailed ? (
        <View style={styles.failed}>
          <Text accessibilityLiveRegion="polite" style={[styles.line, styles.failedLine, { color: t.muted }]}>
            {NOTES_FAILED_LINE}
          </Text>
          <Pressable accessibilityRole="button" onPress={field.onRetryList} hitSlop={12} style={({ pressed }) => pressed && styles.pressed}>
            <Text style={[styles.line, styles.retry, { color: t.tealText }]}>Try again</Text>
          </Pressable>
        </View>
      ) : null}
      <View style={styles.row}>
        <View style={styles.fieldBox}>
          {WEB ? (
            <Text aria-hidden style={[styles.words, styles.copy]} onLayout={(e) => setWords(e.nativeEvent.layout.height)}>
              {field.value}
              {'​'}
            </Text>
          ) : null}
          <TextInput
            accessibilityLabel={label}
            placeholder={`${label}…`}
            placeholderTextColor={t.muted}
            value={field.value}
            onChangeText={field.onChange}
            editable={field.open}
            aria-disabled={!field.open}
            maxLength={SECTION_NOTE_TEXT_MAX}
            multiline
            rows={1}
            onKeyPress={(e) => {
              const k = e.nativeEvent as unknown as { key: string; shiftKey?: boolean; isComposing?: boolean; keyCode?: number };
              // 229: a key an input method is still composing with (Safari says so before isComposing).
              if (WEB && k.key === 'Enter' && !k.shiftKey && !k.isComposing && k.keyCode !== 229) {
                (e as unknown as { preventDefault?: () => void }).preventDefault?.();
                field.onSend();
              }
            }}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            style={[styles.words, styles.field, { color: t.ink, backgroundColor: t.surface, borderColor: focused ? t.teal : t.control }, height, NO_WEB_OUTLINE]}
          />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Save note"
          accessibilityState={{ disabled: !ready, busy: field.sending }}
          disabled={!ready}
          onPress={field.onSend}
          style={({ pressed }) => [styles.send, { backgroundColor: ready ? t.teal : t.control }, pressed && styles.pressed]}
        >
          <Text style={[styles.arrow, { color: ready ? t.onAccent : t.surface }]}>↑</Text>
        </Pressable>
      </View>
      {field.line ? (
        <Text accessibilityLiveRegion="polite" style={[styles.line, { color: field.line === NOTE_LIMIT_LINE ? t.muted : t.amberText }]}>
          {field.line}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  fieldBox: { flex: 1, minWidth: 0 },
  /** What the field and its unseen copy share, so the copy wraps as the field does. */
  words: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12, borderWidth: FIELD.border, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  copy: { position: 'absolute', left: 0, right: 0, top: 0, opacity: 0, borderColor: 'transparent', pointerEvents: 'none' },
  field: { minHeight: FIELD.min, maxHeight: FIELD.max, borderRadius: 24 },
  send: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  arrow: { fontFamily: font.uiSemibold, fontSize: type.title.size, lineHeight: 24 },
  line: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line },
  failed: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 8 },
  failedLine: { flexShrink: 1 },
  retry: { fontFamily: font.uiSemibold },
  pressed: { opacity: 0.85 },
});
