import { router } from 'expo-router';
import { useState } from 'react';
import { useOnboarding } from '../onboarding/useOnboarding';
import { useSession } from '../session/context';
import type { OpenAccount } from '../open/OpenHeader';

/**
 * The way out at the first question: "I have an account"; or, for a number already signed in with no plan yet (board
 * OP17), signing out, asked first. `planned`: her plan is saved, so she never sees the opening (Back, a link, a reload).
 */
export function useStartWay(): { account: OpenAccount; leaving: boolean; stay: () => void; planned: boolean } {
  const signedIn = useSession().status === 'signedIn';
  const [leaving, setLeaving] = useState(false);
  const { load } = useOnboarding();
  const planned = signedIn && load.state === 'ready' && !!load.data.profile?.completedAt;
  const account = signedIn ? { label: 'Sign out', onPress: () => setLeaving(true) } : { label: 'I have an account', onPress: () => router.push('/sign-in') };
  return { account, leaving, stay: () => setLeaving(false), planned };
}
