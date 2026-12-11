import { color, font, radius, space, type } from '@skillrx/tokens';
import { useState } from 'react';
import { Platform, StyleSheet, Text, TextInput, View, type TextStyle } from 'react-native';
import { Skeleton } from '@skillrx/ui';
import { KeyCap } from './KeyCap';
import { ANSWER_MAX, RX_COPY } from './rx';

const WEB = Platform.OS === 'web';
/** The verdict's shape: Rx's one line and the page beside it. */
const VERDICT_BONES = [{ h: 14, w: '80%' }, { h: 14, w: '45%' }] as const;
/** The teal border shows focus, so the browser's own ring is off (RN-Web accepts 'none'). */
const NO_WEB_OUTLINE = WEB ? ({ outlineStyle: 'none' } as unknown as TextStyle) : null;

interface Props {
  value: string;
  onChange: (v: string) => void;
  /** Enter on the web, said by the "Enter check" key beside the label (board RecallWeb2). */
  onSubmit: () => void;
  disabled: boolean;
  /** One line with Enter to check: a wide web window with a keyboard. A phone-width browser gets several lines. */
  oneLine: boolean;
}

/**
 * "Your answer · optional" under the card's question (boards RecallAsk, RecallWeb2). Typing is never required: Show
 * answer works without it. Several lines on a phone or tablet, one line on the web where Enter checks. The mic ("say
 * it") is its own later step.
 */
export function RxAnswerField({ value, onChange, onSubmit, disabled, oneLine }: Props) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.wrap}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{RX_COPY.label}</Text>
        {oneLine ? (
          <View style={styles.enter}>
            <KeyCap k="Enter" tint={color.muted} />
            <Text style={styles.enterText}>check</Text>
          </View>
        ) : null}
      </View>
      <TextInput
        accessibilityLabel="Your answer, optional. Rx checks it against your note."
        placeholder={RX_COPY.placeholder}
        placeholderTextColor={color.muted}
        value={value}
        onChangeText={onChange}
        maxLength={ANSWER_MAX}
        multiline={!oneLine}
        editable={!disabled}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="done"
        blurOnSubmit
        onSubmitEditing={oneLine ? onSubmit : undefined}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[styles.input, !oneLine && styles.multi, focused && styles.focused, NO_WEB_OUTLINE]}
      />
      {/* While Rx checks, the line under the field becomes the shape of the verdict that is coming. */}
      {disabled ? (
        <View style={styles.checking}>
          <Text style={styles.checkingText}>{RX_COPY.checking}</Text>
          <Skeleton bones={VERDICT_BONES} label="Rx is checking your answer" gap={space.xs} />
        </View>
      ) : (
        <Text style={styles.explain}>{RX_COPY.explain}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  labelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  label: { fontFamily: font.uiSemibold, fontSize: type.small.size, color: color.textSecondary },
  enter: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  enterText: { fontFamily: font.ui, fontSize: type.small.size, color: color.muted },
  input: {
    minHeight: 48,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radius.md,
    backgroundColor: color.surface,
    borderWidth: 1.5,
    // AA for a control's outline (3:1) on the card: the lighter control grey is 1.5:1.
    borderColor: color.muted,
    fontFamily: font.ui,
    fontSize: type.body.size,
    color: color.ink,
  },
  multi: { minHeight: 72, textAlignVertical: 'top' },
  focused: { borderColor: color.teal, borderWidth: 2 },
  checking: { gap: space.sm, paddingTop: 2 },
  checkingText: { fontFamily: font.uiSemibold, fontSize: type.small.size, color: color.tealText },
  explain: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted },
});
