import { color, font, radius, space, touchTarget, type } from '@skillrx/tokens';
import type { ComponentRef, ReactNode, Ref } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type AccessibilityState, type StyleProp, type ViewStyle } from 'react-native';
import { APP_BUTTON_COLORS, BUTTON_SIZE, CHIP_PADDING, defaultSize, disabledLook, fillsWidth, labelColor, type ButtonColors, type ButtonSize, type ButtonVariant } from './buttons';
import { spaceKey } from './spaceKey';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  /** `lg` (52): a screen's main action. `md` (44): in a card, a row of several, a dialog's second action. Default: `md` for a link, else `lg`. */
  size?: ButtonSize;
  disabled?: boolean;
  /** Working: a spinner before the label, and taps are ignored ("Checking…", "Starting…"). */
  busy?: boolean;
  /** A chip's chosen state. */
  selected?: boolean;
  /**
   * A chip whose words are information, not a short choice (a subject's long name with its count, a whole example
   * sentence): its label may take two lines instead of ending in an ellipsis, and its corners are a card's, not a pill's.
   */
  wrap?: boolean;
  /** A quieter second line under the label (a recall rating's "in 3 days"). */
  hint?: string;
  /** Something drawn before the label (an icon). */
  icon?: ReactNode;
  /** Something drawn after the label: the chevron of a button that opens and closes something below it. */
  iconAfter?: ReactNode;
  /** The reader theme's colours, or another surface's. */
  colors?: Partial<ButtonColors>;
  /** Narrow side padding (8), for three buttons sharing a phone's row (recall's ratings), so their words keep one line. */
  compact?: boolean;
  /** Placement only: `flex: 1` in a row, a margin. Never a size or colour (those are the variant's). */
  style?: StyleProp<ViewStyle>;
  /** A link that ends a list: red text, for "Sign out". */
  destructive?: boolean;
  /** `radio` for a chip in a radiogroup. */
  accessibilityRole?: 'button' | 'radio' | 'link';
  accessibilityLabel?: string;
  accessibilityHint?: string;
  /** For a button that opens and closes something in place ("Show" / "Hide"): whether it is open now. */
  expanded?: boolean;
  testID?: string;
  /** The button itself, to move focus to it (a card that replaces what had focus, such as a video's end card). */
  ref?: Ref<ComponentRef<typeof Pressable>>;
}

/**
 * The one button family (see `buttons.ts`): primary, secondary, link, onDark and chip, at lg or md. Main actions fill
 * the width they are given; a screen never sizes one by its words. Always at least a 44pt target.
 */
export function Button({ label, onPress, variant = 'primary', size, disabled, busy, selected, wrap, hint, icon, iconAfter, colors, compact, style, destructive, accessibilityRole = 'button', accessibilityLabel, accessibilityHint, expanded, testID, ref }: ButtonProps) {
  const c = { ...APP_BUTTON_COLORS, ...colors };
  const s = BUTTON_SIZE[variant === 'chip' ? 'md' : (size ?? defaultSize(variant))];
  // Disabled (not busy: a busy button keeps its look and shows a spinner) is a neutral fill, never a faded colour.
  const off = disabled && !busy ? disabledLook(variant, c) : null;
  const fg = off ? off.label : destructive ? color.danger : labelColor(variant, c, selected);
  const state: AccessibilityState = { disabled: !!disabled || !!busy, busy: !!busy, ...(expanded === undefined ? {} : { expanded }), ...(variant === 'chip' ? { selected: !!selected, checked: accessibilityRole === 'radio' ? !!selected : undefined } : {}) };
  const box: ViewStyle =
    variant === 'link'
      ? { minHeight: touchTarget, paddingHorizontal: space.sm }
      : { minHeight: s.height, borderRadius: variant === 'chip' ? (wrap ? CHIP_WRAP_RADIUS : 999) : s.radius, paddingHorizontal: variant === 'chip' || compact ? CHIP_PADDING : s.padding };
  const fill: ViewStyle = off?.fill
    ? { backgroundColor: off.fill, borderWidth: variant === 'secondary' ? 1.5 : 0, borderColor: off.fill }
    : variant === 'primary' || variant === 'onDark'
      ? { backgroundColor: c.accent }
      : variant === 'secondary'
        ? { backgroundColor: c.surface, borderWidth: 1.5, borderColor: c.accent }
        : variant === 'chip'
          ? selected
            ? { backgroundColor: c.selected, borderWidth: 1, borderColor: c.selected }
            : { backgroundColor: c.surface, borderWidth: 1, borderColor: c.outline }
          : {};
  return (
    <Pressable
      ref={ref}
      accessibilityRole={accessibilityRole}
      accessibilityState={state}
      {...(expanded === undefined ? null : { 'aria-expanded': expanded })}
      {...(accessibilityRole === 'radio' ? { 'aria-checked': !!selected, ...spaceKey(disabled || busy ? null : onPress) } : null)}
      accessibilityLabel={accessibilityLabel ?? (hint ? `${label}, ${hint}` : undefined)}
      accessibilityHint={accessibilityHint}
      testID={testID}
      disabled={disabled || busy}
      onPress={onPress}
      style={({ pressed }) => [styles.base, box, fill, fillsWidth(variant) ? styles.fill : variant === 'link' ? styles.center : styles.hug, pressed && (variant === 'link' ? styles.pressed : styles.pressedFilled), style]}
    >
      <View style={styles.row}>
        {busy ? <ActivityIndicator size="small" color={fg} /> : icon}
        <Text numberOfLines={hint ? 1 : variant === 'chip' ? (wrap ? 2 : 1) : undefined} style={[styles.label, wrap && variant === 'chip' && styles.wrapLabel, { fontSize: s.font, lineHeight: s.line, color: fg }]}>{label}</Text>
        {iconAfter}
      </View>
      {hint ? <Text style={[styles.hint, { color: off ? off.label : variant === 'primary' || variant === 'onDark' ? c.onAccent : color.muted, opacity: !off && (variant === 'primary' || variant === 'onDark') ? 0.9 : 1 }]}>{hint}</Text> : null}
    </Pressable>
  );
}

/** A two-line chip's corners: a pill's half-height radius would make it a lozenge. */
const CHIP_WRAP_RADIUS = radius.xl;

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
  fill: { alignSelf: 'stretch' },
  // A chip is as wide as its words, never wider than its row: a long label ends in an ellipsis inside it (or, with
  // `wrap`, takes a second line).
  hug: { alignSelf: 'flex-start', maxWidth: '100%' },
  center: { alignSelf: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm, maxWidth: '100%' },
  label: { fontFamily: font.uiSemibold, textAlign: 'center', flexShrink: 1 },
  wrapLabel: { textAlign: 'left', paddingVertical: 6 },
  hint: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, textAlign: 'center' },
  pressed: { opacity: 0.85 },
  // A button with a body: a shade darker and a touch smaller under the finger (premium pass SH2). No movement to reduce.
  pressedFilled: { opacity: 0.88, transform: [{ scale: 0.98 }] },
});
