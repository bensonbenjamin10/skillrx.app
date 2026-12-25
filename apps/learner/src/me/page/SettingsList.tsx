import { color, radius } from '@skillrx/tokens';
import { hasFinePointer } from '@skillrx/ui';
import { router } from 'expo-router';
import { Platform, StyleSheet, View } from 'react-native';
import { useSession } from '../../session/context';
import { AD_TITLE } from '../ad/copy';
import { useLastAdMeasurement } from '../ad/lastRead';
import { openManageSubscription } from '../deletion/manageSubscription';
import { useYourPlan } from '../plan/useYourPlan';
import { MeSection } from './MeSection';
import { noticesValue, weeksValue } from './model';
import { SettingRow } from './SettingRow';
import { ShortcutsRow } from './ShortcutsRow';
import type { MeData } from './useMe';

/**
 * Settings, each with what it is set to now. Your plan (R1-160): a store plan opens that store's own page on its own
 * device, free the plans; in the apps a web plan or a grant is information only (`me/plan/words.ts`). The keyboard's
 * switch shows on the web wherever a mouse or trackpad says a keyboard may be; Updates to check only to an admin
 * (ADR-0038 §4); ad measurement only once the server keeps a choice (D-70).
 */
export function SettingsList({ data, onPlans }: { data: MeData | null; onPlans: () => void }) {
  const { signOut, doctor } = useSession();
  const plan = useYourPlan(true);
  const ads = useLastAdMeasurement(doctor?.id ?? null);
  const openPlan = plan.opens === 'none' ? undefined : () => (plan.opens === 'store' ? openManageSubscription(plan.store) : onPlans());
  return (
    <MeSection title="Settings">
      <View style={styles.box}>
        <SettingRow first icon="plan" label="Your plan" detail={plan.detail} pending={plan.loading} onPress={openPlan} />
        <SettingRow icon="weeks" label="Your weeks" value={weeksValue(data?.plan ?? null)} onPress={() => router.push('/your-weeks')} />
        <SettingRow icon="bell" label="Notifications" value={noticesValue(data?.notices ?? null, new Date())} onPress={() => router.push('/notifications')} />
        {data?.admin ? <SettingRow icon="check" label="Updates to check" onPress={() => router.push('/updates/review')} /> : null}
        {Platform.OS === 'web' && hasFinePointer(true) ? <ShortcutsRow /> : null}
        {ads ? <SettingRow icon="bars" label={AD_TITLE} value={ads.allowed ? 'On' : 'Off'} onPress={() => router.push('/ad-measurement')} /> : null}
        {/* Opens a screen that says what happens first; it does nothing by itself, so it is ink, not red (D-55). */}
        <SettingRow icon="bin" label="Delete my account" onPress={() => router.push('/delete-account')} />
        <SettingRow icon="out" label="Sign out" danger onPress={() => void signOut()} />
      </View>
    </MeSection>
  );
}

const styles = StyleSheet.create({ box: { borderWidth: 1.5, borderColor: color.line, borderRadius: radius.xxl, overflow: 'hidden' } });
