'use client';

import { ApiCallError, createClient } from '@skillrx/api-client';
import { color } from '@skillrx/tokens';
import { useEffect, useState } from 'react';

const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? (process.env.NODE_ENV === 'production' ? null : 'http://localhost:3000');
const api = baseUrl ? createClient({ baseUrl }) : null;

type State = { kind: 'loading' } | { kind: 'ok'; text: string } | { kind: 'error'; text: string };

/** Shows whether the console can reach the API and its database, with Retry and the trace id for support. */
export function ApiStatus() {
  const [state, setState] = useState<State>({ kind: 'loading' });
  const load = () => {
    if (!api) return setState({ kind: 'error', text: 'NEXT_PUBLIC_API_URL is not set for this build' });
    setState({ kind: 'loading' });
    api.ops.health().then(
      (h) => setState({ kind: 'ok', text: `API ${h.status} · database ${h.database} · ${h.version}` }),
      (e: unknown) => {
        const trace = e instanceof ApiCallError && e.traceId ? ` · trace ${e.traceId}` : '';
        setState({ kind: 'error', text: `${e instanceof Error ? e.message : 'API unreachable'}${trace}` });
      },
    );
  };
  useEffect(load, []);
  if (state.kind === 'loading') return <p style={{ color: color.muted }}>Checking the API…</p>;
  return (
    <p style={{ color: state.kind === 'ok' ? color.tealText : color.danger }}>
      {state.text}{' '}
      {state.kind === 'error' && api ? <button onClick={load} style={{ minHeight: 44, marginLeft: 8 }}>Retry</button> : null}
    </p>
  );
}
