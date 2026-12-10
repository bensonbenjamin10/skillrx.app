'use client';

import { createClient } from '@skillrx/api-client';
import { color } from '@skillrx/tokens';
import { useEffect, useState } from 'react';

const api = createClient({ baseUrl: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000' });

type State = { kind: 'loading' } | { kind: 'ok'; text: string } | { kind: 'error'; text: string };

/** Shows whether the console can reach the API and its database, with Retry. */
export function ApiStatus() {
  const [state, setState] = useState<State>({ kind: 'loading' });
  const load = () => {
    setState({ kind: 'loading' });
    api.ops.health().then(
      (h) => setState({ kind: 'ok', text: `API ${h.status} · database ${h.database} · ${h.version}` }),
      (e: unknown) => setState({ kind: 'error', text: e instanceof Error ? e.message : 'API unreachable' }),
    );
  };
  useEffect(load, []);
  if (state.kind === 'loading') return <p style={{ color: color.muted }}>Checking the API…</p>;
  return (
    <p style={{ color: state.kind === 'ok' ? color.tealText : color.danger }}>
      {state.text}{' '}
      {state.kind === 'error' ? <button onClick={load} style={{ minHeight: 44, marginLeft: 8 }}>Retry</button> : null}
    </p>
  );
}
