import type { McpAuthorizationView } from '@skillrx/contracts';
import { useCallback, useEffect, useState } from 'react';
import { Linking, Platform } from 'react-native';
import { useSession } from '../session/context';
import { type ConsentProblem, problemOf } from './words';

export type ConsentState =
  | { kind: 'loading' }
  | { kind: 'problem'; problem: ConsentProblem }
  | { kind: 'ready'; view: McpAuthorizationView; busy: 'allow' | 'deny' | null; failed: ConsentProblem | null }
  | { kind: 'leaving'; decision: 'allow' | 'deny'; app: McpAuthorizationView['app'] };

/** Sends the browser to the AI app's callback. On the web this leaves SkillRx; that is the point. */
function go(url: string) {
  if (Platform.OS === 'web' && typeof window !== 'undefined') window.location.assign(url);
  else void Linking.openURL(url);
}

/** A pending connection request: read it, then allow or deny it. Only a signed-in admin gets past loading. */
export function useConsent(requestId: string) {
  const { client } = useSession();
  const [state, setState] = useState<ConsentState>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    setState({ kind: 'loading' });
    client.ops
      .mcpRequest({ id: requestId })
      .then((view) => live && setState({ kind: 'ready', view, busy: null, failed: null }))
      .catch((e: unknown) => live && setState({ kind: 'problem', problem: problemOf(e) }));
    return () => {
      live = false;
    };
  }, [client, requestId, attempt]);

  const decide = useCallback(
    async (decision: 'allow' | 'deny') => {
      if (state.kind !== 'ready' || state.busy) return;
      const { view } = state;
      setState({ ...state, busy: decision, failed: null });
      try {
        const { redirectTo } = await client.ops.mcpAuthorize({ requestId, decision });
        setState({ kind: 'leaving', decision, app: view.app });
        go(redirectTo);
      } catch (e) {
        const problem = problemOf(e);
        if (problem === 'expired' || problem === 'notAdmin') setState({ kind: 'problem', problem });
        else setState({ kind: 'ready', view, busy: null, failed: problem });
      }
    },
    [client, requestId, state],
  );

  return { state, decide, retry: () => setAttempt((n) => n + 1) };
}
