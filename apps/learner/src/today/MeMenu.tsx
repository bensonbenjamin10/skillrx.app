import { color, font, space, type } from '@skillrx/tokens';
import { Button, hasFinePointer, Sheet } from '@skillrx/ui';
import { router } from 'expo-router';
import { useRef } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useSession } from '../session/context';
import { AdMeasurementRow } from '../me/ad/AdMeasurementRow';
import { DELETION_WINDOW_DAYS, meRowDetail } from '../me/deletion/words';
import { openManageSubscription } from '../me/deletion/manageSubscription';
import { useYourPlan } from '../me/plan/useYourPlan';
import { useIsAdmin } from '../updates/review/useIsAdmin';
import { MenuRow } from './MenuRow';
import { ShortcutsRow } from './ShortcutsRow';

/**
 * Me, for now: who is signed in, Your plan (R1-160, board MePlan: free, store or web plan; a store plan opens the
 * store's subscriptions page on its own store's device, free the plans; in the apps a web plan or a grant is
 * information only, `me/plan/words.ts`), change the goal (the switch, R1-10), Your weeks (D-53), notifications (R1-212), the keyboard shortcuts'
 * switch on the web (board WebIslandKeys), delete my account (D-55), and sign out. A list sheet
 * from the bottom on phones and a centred card on tablet and web (the one `Sheet`); Sign out is the destructive row.
 * Tapping outside or Close dismisses it.
 */
export function MeMenu({ open, name, onClose, onChangeGoal, onPlans }: { open: boolean; name: string | null; onClose: () => void; onChangeGoal: () => void; onPlans: () => void }) {
  const { signOut } = useSession();
  const admin = useIsAdmin(open);
  const plan = useYourPlan(open);
  // iOS drops a modal presented while another is still dismissing: open the switch once Me has gone (onDismiss, iOS
  // only). Android and web present it straight after closing.
  const afterDismiss = useRef<(() => void) | null>(null);
  const closeThen = (next: () => void) => {
    if (Platform.OS === 'ios') afterDismiss.current = next;
    onClose();
    if (Platform.OS !== 'ios') next();
  };
  const dismissed = () => {
    const next = afterDismiss.current;
    afterDismiss.current = null;
    next?.();
  };
  return (
    <Sheet open={open} onClose={onClose} onDismiss={dismissed} accessibilityLabel="Your account">
      <View style={styles.root}>
        <Text accessibilityRole="header" style={styles.title}>{name ?? 'Your account'}</Text>
        <Text style={styles.body}>Signed in on this device.</Text>
        <View style={styles.list}>
          <MenuRow
            label="Your plan"
            detail={plan.detail}
            pending={plan.loading}
            teal
            onPress={
              plan.opens === 'none'
                ? undefined
                : () => {
                    if (plan.opens === 'store') {
                      onClose();
                      openManageSubscription(plan.store);
                    } else closeThen(onPlans);
                  }
            }
          />
          <View style={styles.rule} />
          <MenuRow label="Change my goal" detail="Stage, exam, date or daily time" onPress={() => closeThen(onChangeGoal)} />
          <View style={styles.rule} />
          <MenuRow
            label="Your weeks"
            detail="Days that differ from your daily time"
            onPress={() => {
              onClose();
              router.push('/your-weeks');
            }}
          />
          <View style={styles.rule} />
          <MenuRow
            label="Notifications"
            detail="Your daily reminder, nudges and pause"
            onPress={() => {
              onClose();
              router.push('/notifications');
            }}
          />
          <View style={styles.rule} />
          {/* Admin doctors only (ADR-0038 §4): the updates that wait for a sign-off, and doctors' questions. */}
          {admin ? (
            <>
              <MenuRow
                label="Updates to check"
                detail="Sign off what is new, and answer doctors"
                onPress={() => {
                  onClose();
                  router.push('/updates/review');
                }}
              />
              <View style={styles.rule} />
            </>
          ) : null}
          {/* The tabs' shortcuts are the web's, at every width, wherever a mouse or trackpad says a keyboard may be;
              a touch-only phone browser has none to switch. */}
          {Platform.OS === 'web' && hasFinePointer(true) ? (
            <>
              <ShortcutsRow />
              <View style={styles.rule} />
            </>
          ) : null}
          {/* After Notifications (and the web's shortcuts), before Delete my account (D-70, rule 12). */}
          <AdMeasurementRow onOpen={onClose} />
          {/* Opens a screen that says what happens first; it does nothing by itself, so it is ink, not red (D-55). */}
          <MenuRow
            label="Delete my account"
            detail={meRowDetail(DELETION_WINDOW_DAYS)}
            onPress={() => {
              onClose();
              router.push('/delete-account');
            }}
          />
          <View style={styles.rule} />
          <MenuRow
            label="Sign out"
            destructive
            onPress={() => {
              onClose();
              void signOut();
            }}
          />
        </View>
          <Button label="Close" variant="link" onPress={onClose} />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  root: { gap: space.xs },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink, paddingRight: 40 },
  body: { fontFamily: font.ui, fontSize: type.label.size, color: color.muted },
  list: { marginTop: space.md, marginBottom: space.lg },
  rule: { height: 1, backgroundColor: color.border },
});
