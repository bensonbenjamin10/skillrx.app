import type { InkChangeBody, InkChangeResponse, InkSyncBody, InkSyncResponse } from '@skillrx/contracts';

/**
 * A stand-in for the ink service in the saver's tests, keeping its rules that the app relies on: a change is held by
 * its id, the highest step wins and a lower or equal one is answered from what was stored, a change's strokes are
 * judged on its first arrival with a body (`limit` past `maxStrokes` shown), and what shows is order-free.
 */
export function fakeInkServer(maxStrokes = 1500) {
  const held = new Map<string, { step: number; applied: boolean; body: InkChangeBody | null; dropped: { id: string; why: 'limit' }[] }>();
  const calls: { kind: 'put' | 'sync'; ids: string[] }[] = [];
  const shown = (): string[] => {
    const erased = new Set([...held.values()].flatMap((c) => (c.applied ? (c.body?.erase ?? []) : [])));
    return [...held.values()].flatMap((c) => (c.applied ? (c.body?.add ?? []).map((a) => a.id).filter((id) => !c.dropped.some((d) => d.id === id)) : [])).filter((id) => !erased.has(id));
  };
  function change(id: string, b: InkChangeBody): InkChangeResponse {
    const was = held.get(id);
    if (was && b.step <= was.step) return { applied: was.applied, step: was.step, rev: 0, dropped: was.dropped };
    const body = b.applied === false ? (was?.body ?? null) : (was?.body ?? b);
    let dropped = was?.dropped ?? [];
    if (!was?.body && body && b.applied !== false) {
      let n = shown().length;
      dropped = (body.add ?? []).flatMap((a) => (++n > maxStrokes ? [{ id: a.id, why: 'limit' as const }] : []));
    }
    held.set(id, { step: b.step, applied: b.applied !== false, body, dropped });
    return { applied: b.applied !== false, step: b.step, rev: 0, dropped };
  }
  return {
    calls,
    shown,
    change: async (id: string, b: InkChangeBody) => {
      calls.push({ kind: 'put', ids: [id] });
      return change(id, b);
    },
    sync: async (b: InkSyncBody): Promise<InkSyncResponse> => {
      calls.push({ kind: 'sync', ids: b.changes.map((c) => c.id) });
      return { results: b.changes.map((c) => ({ id: c.id, ok: true as const, answer: change(c.id, c.change) })) };
    },
  };
}
