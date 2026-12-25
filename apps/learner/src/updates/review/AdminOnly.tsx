import { BarScreen, StatePanel, useUpdatesLayout } from '@skillrx/ui';
import { router } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { usePageTitle } from '../../nav/usePageTitle';
import { SignedInOnly } from '../../onboarding/SignedInOnly';
import { useSession } from '../../session/context';
import { backTo } from '../open';
import { useStanding } from './useStanding';

/**
 * The admin's pages. Anyone else is told why the page is not theirs, and which number they are signed in with: a
 * reviewing doctor may hold two (Benson, 25 Dec 2026, was sent to Today without a word). The server refuses them too.
 * While the role is read, and where it could not be, the page itself shows its loading shapes or why nothing came.
 */
export function AdminOnly({ children }: { children: ReactNode }) {
  const standing = useStanding();
  return <SignedInOnly>{standing && standing.role !== 'admin' ? <NotYours number={standing.number} /> : children}</SignedInOnly>;
}

function NotYours({ number }: { number: string }) {
  const { signOut } = useSession();
  const { feed: l } = useUpdatesLayout();
  const [leaving, setLeaving] = useState(false);
  usePageTitle('Updates to check');
  const leave = () => {
    setLeaving(true);
    signOut().catch(() => setLeaving(false));
  };
  return (
    <BarScreen title="Updates to check" onBack={() => backTo('/today')} column={{ width: l.width, top: 24, foot: 40, gap: 18 }}>
      <StatePanel
        announce="status"
        level={2}
        title="This page is for reviewing doctors"
        body={`You are signed in with the number ending ${number}, which cannot check updates. If you have another number that can, sign out and sign in with it.`}
        actions={[
          { label: 'Go to Today', onPress: () => router.replace('/today'), disabled: leaving },
          { label: leaving ? 'Signing out…' : 'Sign out', kind: 'secondary', onPress: leave, disabled: leaving },
        ]}
        fill
      />
    </BarScreen>
  );
}
