import { AppScreen, Button, Screen, StatePanel } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useOnline } from '../network/useOnline';
import { OnboardingFrame } from '../onboarding/OnboardingFrame';
import { MOOD } from '../open/moods';
import { OpenFrame } from '../open/OpenFrame';
import { OpenTitle } from '../open/OpenTitle';
import { useSession } from '../session/context';
import { AppNav, type AppTab } from '../today/AppNav';
import { OFFLINE_COPY, UNREACHABLE_COPY } from './copy';

/** The frame the panel keeps (round 2, A53): the app's nav, a setup step's progress, the opening's own, or a plain form. */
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
  // The opening's panel is the frame already: its title, a line and one action, no card inside the card.
  if (shell.kind === 'welcome')
    return (
      <OpenFrame mood={MOOD.signIn} footer={<Button label={c.action} onPress={retry} />}>
        <View accessibilityLiveRegion="polite">
          <OpenTitle lede={c.body}>{c.title}</OpenTitle>
        </View>
      </OpenFrame>
    );
  return framed(shell, panel);
}

function framed(shell: Exclude<UnreachableShell, { kind: 'welcome' }>, panel: ReactNode) {
  // Me needs the account, which is not known yet: the tab is there, and off.
  if (shell.kind === 'app') return <AppScreen nav={(kind) => <AppNav kind={kind} current={shell.tab ?? 'today'} />}>{panel}</AppScreen>;
  if (shell.kind === 'setup') return <OnboardingFrame step={shell.step}>{panel}</OnboardingFrame>;
  return <Screen kind="form">{panel}</Screen>;
}
