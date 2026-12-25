import { router, useNavigationContainerRef, type Href } from 'expo-router';
import { useCallback } from 'react';
import { stackHolding, type NavState } from './stackHolding';

/**
 * Leaves the opening and sign-in for good: nothing stays behind the next page, so Back never returns a signed-in
 * doctor to these screens, nor to a second copy of the page they came from. The steps are a stack inside the app's
 * (`app/(open)`), and `dismissAll` clears only the innermost one, so the app's own is named here.
 */
export function useLeaveTo(): (to: Href) => void {
  const container = useNavigationContainerRef();
  return useCallback(
    (to) => {
      const app = stackHolding(container.getRootState() as NavState | undefined, '(open)');
      if (app?.key && (app.index ?? 0) > 0) container.dispatch({ type: 'POP_TO_TOP', target: app.key });
      else if (router.canDismiss()) router.dismissAll();
      router.replace(to);
    },
    [container],
  );
}
