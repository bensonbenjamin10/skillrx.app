import { color, font, space, type } from '@skillrx/tokens';
import { AppScreen, RxMark, Screen, StatePanel } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useOnline } from '../network/useOnline';
import { OnboardingFrame } from '../onboarding/OnboardingFrame';
import { useSession } from '../session/context';
import { AppNav, type AppTab } from '../today/AppNav';
import { OFFLINE_COPY, UNREACHABLE_COPY } from './copy';

/** The frame the panel keeps (round 2, A53): the app's nav, a setup step's progress, Welcome's brand, or a plain form. */
export type UnreachableShell = { kind: 'app'; tab?: AppTab } | { kind: 'setup'; step: number } | { kind: 'welcome' } | { kind: 'plain' };

/**
 * The app could not learn who is signed in (the web's start is a cookie refresh, and SkillRx did not answer). The
 * doctor stays on the screen they opened, never Welcome, in that screen's own frame: the panel sits where its content
 * would be. "You're offline" only when the device itself reports no network, else "Can't reach SkillRx right now".
 * Try again reads the session again, and the screen opens in place once it answers.
 */
export function Unreachable({ shell = { kind: 'plain' } }: { shell?: UnreachableShell }) {
  const { retry } = useSession();
  const c = useOnline() ? UNREACHABLE_COPY : OFFLINE_COPY;
  const panel = <StatePanel announce="status" title={c.title} body={c.body} actions={[{ label: c.action, onPress: retry }]} />;
  return framed(shell, panel);
}

function framed(shell: UnreachableShell, panel: ReactNode) {
  // Me needs the account, which is not known yet: the tab is there, and off.
  if (shell.kind === 'app') return <AppScreen nav={(kind) => <AppNav kind={kind} current={shell.tab ?? 'today'} />}>{panel}</AppScreen>;
  if (shell.kind === 'setup') return <OnboardingFrame step={shell.step}>{panel}</OnboardingFrame>;
  if (shell.kind === 'welcome')
    return (
      <Screen kind="form" card>
        <View style={styles.brand}>
          <RxMark size={32} />
          <Text style={styles.name}>SkillRx</Text>
        </View>
        {panel}
      </Screen>
    );
  return <Screen kind="form">{panel}</Screen>;
}

const styles = StyleSheet.create({
  // Welcome's own brand row, so the panel sits where Welcome's headline would.
  brand: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginTop: space.xxl, marginBottom: space.xxxl },
  name: { color: color.ink, fontFamily: font.headingBold, fontSize: type.lead.size },
});
