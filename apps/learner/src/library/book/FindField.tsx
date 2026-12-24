import { color, font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { forwardRef, type ComponentRef } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View, type TextStyle } from 'react-native';

const WEB = Platform.OS === 'web';
/** The teal border shows focus, so the browser's own ring is off. */
const NO_WEB_OUTLINE = WEB ? ({ outlineStyle: 'none' } as unknown as TextStyle) : null;

interface Props {
  value: string;
  onChange: (q: string) => void;
  /** Find is open (focused, or words typed): the border is teal and Cancel shows. */
  active: boolean;
  onFocus: () => void;
  onBlur?: () => void;
  onCancel: () => void;
  /** Enter (or Search on the keyboard) opens the first result. */
  onSubmit: () => void;
  placeholder: string;
  /** Its name for a screen reader ("Find in Saved"). */
  label?: string;
  /** What a screen reader hears it does. */
  hint?: string;
  /** Search's field (board SearchStartPhone): a back arrow stands at its left, so no Cancel at its right. */
  noCancel?: boolean;
  /** Grey with no edge until it is used, 44 tall (the Library, board Main). */
  quiet?: boolean;
  /** Search sends up to 300 characters; Find takes 100. */
  maxLength?: number;
}

/**
 * The Library's one search box (rule 5): "Find a chapter, topic or number", a ✕ that clears what was typed, and Cancel
 * while Find is open. Drawn without an icon font: the magnifier is a ring and a handle.
 */
export const FindField = forwardRef<ComponentRef<typeof TextInput>, Props>(function FindField({ value, onChange, active, onFocus, onBlur, onCancel, onSubmit, placeholder, label = 'Find in the Library', hint = 'Finds a part, section, chapter or note as you type', noCancel = false, quiet = false, maxLength = 100 }, ref) {
  return (
    <View style={styles.row}>
      <View style={[styles.box, quiet && styles.quiet, active && styles.active, quiet && active && styles.awake]}>
        <View style={styles.glass} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <View style={styles.lens} />
          <View style={styles.handle} />
        </View>
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          accessibilityHint={hint}
          placeholder={placeholder}
          placeholderTextColor={color.muted}
          value={value}
          onChangeText={onChange}
          onFocus={onFocus}
          onBlur={onBlur}
          onSubmitEditing={onSubmit}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
          maxLength={maxLength}
          style={[styles.input, quiet && styles.low, NO_WEB_OUTLINE]}
          {...(WEB ? { onKeyPress: (e: { nativeEvent: { key: string } }) => e.nativeEvent.key === 'Escape' && onCancel() } : null)}
        />
        {value ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Clear" onPress={() => onChange('')} style={styles.clear}>
            <Text style={styles.x}>✕</Text>
          </Pressable>
        ) : null}
      </View>
      {active && !noCancel ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Cancel" onPress={onCancel} style={styles.cancel}>
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  box: { flex: 1, minWidth: 0, minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingLeft: space.lg, borderWidth: 1, borderColor: color.border, borderRadius: radius.lg, backgroundColor: color.surface },
  quiet: { minHeight: touchTarget, paddingLeft: 14, borderColor: color.meterTint, borderRadius: radius.md, backgroundColor: color.meterTint },
  active: { borderColor: color.teal, borderWidth: 2, paddingLeft: space.lg - 1 },
  awake: { paddingLeft: 13, backgroundColor: color.surface },
  glass: { width: 18, height: 18 },
  lens: { position: 'absolute', left: 1, top: 1, width: 12, height: 12, borderRadius: 6, borderWidth: 1.8, borderColor: color.muted },
  handle: { position: 'absolute', left: 11, top: 12, width: 6, height: 1.8, backgroundColor: color.muted, transform: [{ rotate: '45deg' }] },
  input: { flex: 1, minWidth: 0, minHeight: 44, fontFamily: font.ui, fontSize: type.body.size, color: color.ink },
  low: { minHeight: 40 },
  clear: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  x: { fontSize: type.body.size, color: color.muted },
  cancel: { minHeight: touchTarget, justifyContent: 'center' },
  cancelText: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.tealText },
});
