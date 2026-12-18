import { color, font, space, type } from '@skillrx/tokens';
import { Screen } from '@skillrx/ui';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { usePageTitle } from '../../nav/usePageTitle';
import { FrameTop } from '../../onboarding/FrameTop';
import { StateView } from '../../onboarding/StateView';
import { AdDetails } from './AdDetails';
import { AdSwitchRow } from './AdSwitchRow';
import { AD_TITLE, meLede } from './copy';
import { useAdChoice } from './useAdChoice';

const back = () => (router.canGoBack() ? router.back() : router.replace('/today'));

/**
 * Me → Ad measurement (boards AdOnMeScreen*, spec rules 13 to 16): the Reminder screen's frame and states, the title,
 * the lede for what can still happen, the switch, then What is shared, Never shared for ads and the foot. No Save
 * button: the switch saves at once and its own line reports it, so nothing below moves.
 */
export function AdMeasurementScreen() {
  usePageTitle(AD_TITLE);
  const { load, line, busy, retry, toggle } = useAdChoice();
  if (load.state !== 'ready')
    return (
      <Screen kind="form" card>
        <FrameTop onBack={back} brand />
        <StateView error={load.state === 'failed' ? load.message : null} onRetry={retry} />
      </Screen>
    );
  return (
    <Screen kind="form" card>
      <FrameTop onBack={back} brand />
      <Text accessibilityRole="header" style={styles.h1}>{AD_TITLE}</Text>
      <Text style={styles.lede}>{meLede(load.value.firstNoteDone)}</Text>
      <View style={styles.switch}>
        <AdSwitchRow where="me" allowed={load.value.allowed} line={line} busy={busy} onToggle={() => void toggle()} />
      </View>
      <AdDetails where="me" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  h1: { marginTop: space.lg, fontFamily: font.heading, fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line, letterSpacing: -0.3, color: color.ink },
  lede: { marginTop: space.sm, fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.textSecondary },
  switch: { marginTop: space.xl },
});
