import { Redirect } from 'expo-router';
import type { ReactNode } from 'react';
import { SignedInOnly } from '../../onboarding/SignedInOnly';
import { useIsAdmin } from './useIsAdmin';

/**
 * The admin's pages: anyone else goes to Today. The server refuses them too; this only spares them a dead page. While
 * the role is read, and where it could not be, the page itself shows its loading shapes or why nothing came.
 */
export function AdminOnly({ children }: { children: ReactNode }) {
  const admin = useIsAdmin();
  return <SignedInOnly>{admin === false ? <Redirect href="/today" /> : children}</SignedInOnly>;
}
