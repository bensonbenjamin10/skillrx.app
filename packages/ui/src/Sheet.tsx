import { color, radius, space } from '@skillrx/tokens';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CloseButton } from './CloseButton';
import { useSheetLayout } from './useLayout';

/** The colours a sheet is drawn in: the app's by default; the reader passes its theme's (Paper, Sepia, Night). */
export interface SheetColors {
  surface: string;
  scrim: string;
  handle: string;
  close: string;
}

/** Where a sheet of steps keeps its top on tablet and web (boards PlanPortrait, PlanSayPortrait). */
export const SHEET_STEPS_TOP = 96;

/** A click handler for a View on the web (the apps' View has no such prop). */
const WEB_CLICK = (onClick: () => void): object => ({ onClick });

const APP_SHEET: SheetColors = { surface: color.surface, scrim: color.scrim, handle: color.control, close: color.textSecondary };

export interface SheetProps {
  open: boolean;
  onClose: () => void;
  /** What the ✕ and a tap on the scrim do, for a screen reader ("Cancel the switch", "Close and keep reading"). */
  closeLabel?: string;
  /** The card's name for a screen reader. */
  accessibilityLabel?: string;
  colors?: SheetColors;
  /** iOS: called once the sheet has gone (open another modal only then). */
  onDismiss?: () => void;
  /** The content draws the ✕ itself, beside its own title (Ask Rx's header): the sheet draws none and leaves no room for one. */
  ownClose?: boolean;
  /** A phone's sheet is as tall as a sheet may be whatever is in it (My marks: a list that grows and shrinks under the hand). */
  tall?: boolean;
  /**
   * A flow of steps (Plan with Rx, boards PlanPortrait, PlanSayPortrait): on tablet and web the card's top holds at
   * {@link SHEET_STEPS_TOP} on every step and it grows downward, to 32 short of the window's foot, so nothing above
   * what changes moves under her finger. Phones are unchanged.
   */
  steps?: boolean;
  /**
   * The content runs to the card's sides and foot and pads itself, the safe area under a phone's sheet too (the Plans
   * page's paper over its white half, R1-301). The strip above it, with the handle and the ✕, is `colors.surface`.
   */
  bleed?: boolean;
  children: ReactNode;
}

/**
 * THE card over the screen (round 3, A3-02): a bottom sheet with a handle on phones, a centred card at most 640 wide
 * on tablet and web, its width from the layout seam ({@link useSheetLayout}). It owns the scrim (a tap closes), the ✕,
 * the safe area under a phone's sheet and the card's padding; the content lays itself out inside (a ScrollView may
 * fill it: the card never grows past 90% of the window). No sheet sizes itself.
 */
export function Sheet({ open, onClose, closeLabel = 'Close', accessibilityLabel, colors = APP_SHEET, onDismiss, ownClose, tall, steps, bleed, children }: SheetProps) {
  const l = useSheetLayout();
  const { bottom } = useSafeAreaInsets();
  const phone = l.kind === 'sheet';
  const top = steps && !phone;
  return (
    <Modal visible={open} transparent animationType={phone ? 'slide' : 'fade'} onRequestClose={onClose} onDismiss={onDismiss}>
      {/* A field in the sheet (the reminder's "Other…" time, a search) stays above the keyboard: the sheet is padded up on
          iOS and on Android (edge to edge, the window no longer resizes for the keyboard); the web has no keyboard inset. */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'web' ? undefined : 'padding'}
        style={[styles.fill, { backgroundColor: colors.scrim }, phone ? styles.bottom : top ? styles.top : styles.center]}
      >
        {/* A tap outside closes. On the web the scrim is a plain click target, not a button: a button there took the
            keyboard as the sheet opened, with nothing to show where it was, and a screen reader met "close" twice. Now
            the sheet opens on its first real control (the ✕ where it draws one). Esc or the ✕ closes from the keys. */}
        {Platform.OS === 'web' ? (
          <View {...WEB_CLICK(onClose)} style={[StyleSheet.absoluteFill, styles.scrim]} />
        ) : (
          <Pressable accessibilityRole="button" accessibilityLabel={closeLabel} onPress={onClose} style={StyleSheet.absoluteFill} />
        )}
        <View
          accessibilityViewIsModal
          accessibilityLabel={accessibilityLabel}
          style={[
            phone ? styles.sheet : styles.card,
            { width: l.width, backgroundColor: colors.surface, paddingHorizontal: l.gutter, paddingBottom: phone ? space.xl + bottom : space.xxl },
            ownClose && !phone ? styles.ownClose : null,
            tall && phone ? styles.tall : null,
            top ? styles.topCard : null,
            bleed ? styles.bleed : null,
          ]}
        >
          {phone ? (
            <View style={styles.handleRow}>
              <View style={[styles.handle, { backgroundColor: colors.handle }]} />
            </View>
          ) : null}
          {ownClose ? null : <CloseButton onPress={onClose} accessibilityLabel={closeLabel} inset={phone ? 4 : 16} color={colors.close} />}
          {/* Clipped here, not on the card: a card that clips loses its shadow on iOS. */}
          {bleed ? <View style={[styles.bleedIn, phone ? null : styles.bleedCard]}>{children}</View> : children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scrim: { cursor: 'pointer' },
  bottom: { justifyContent: 'flex-end', alignItems: 'center' },
  center: { justifyContent: 'center', alignItems: 'center', padding: space.xxl },
  top: { justifyContent: 'flex-start', alignItems: 'center', paddingTop: SHEET_STEPS_TOP, paddingBottom: space.xxxl },
  topCard: { maxHeight: '100%' },
  sheet: { borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, paddingTop: 10, maxHeight: '90%' },
  card: {
    borderRadius: radius.sheet,
    paddingTop: space.xxxl,
    maxHeight: '90%',
    shadowColor: color.ink,
    shadowOpacity: 0.3,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 20 },
    elevation: 12,
  },
  ownClose: { paddingTop: space.xl },
  tall: { height: '90%' },
  bleed: { paddingHorizontal: 0, paddingBottom: 0 },
  bleedIn: { flexShrink: 1, overflow: 'hidden' },
  bleedCard: { borderBottomLeftRadius: radius.sheet, borderBottomRightRadius: radius.sheet },
  handleRow: { alignItems: 'center', paddingBottom: space.sm + 2 },
  handle: { width: 40, height: 5, borderRadius: 3 },
});
