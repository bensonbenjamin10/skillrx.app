import type { RecallCard } from '@skillrx/contracts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { network } from '../network/status';
import { newAttemptId } from '../reader/model';
import { useSession } from '../session/context';
import type { RecallRun } from './model';
import { ANSWER_MAX, type Angle, angleWorthAsking, freshTurn, RX_WAIT_MS, type RxTurn, withinWait } from './rx';

/**
 * Rx on the card in front of the doctor (R1-26). The typed answer and Rx's check belong to one turn (`turnKey`): a new
 * card starts empty. A new angle is fetched while the card waits one place back, and used only if it is there when the
 * card comes up, so a card never changes under the doctor. Checking waits at most 3 s; slow, down or offline, the
 * answer shows with "Rx couldn't check this one". Nothing here rates: the doctor's tap does.
 */
export function useRx(run: RecallRun | null, card: RecallCard | null, turnKey: string, reveal: () => void) {
  const { client } = useSession();
  const [state, setState] = useState<{ key: string; turn: RxTurn }>({ key: turnKey, turn: freshTurn() });
  const turn = state.key === turnKey ? state.turn : freshTurn();
  const angles = useRef(new Map<string, Angle | null | 'asking'>());
  const shown = useRef<{ key: string; angle: Angle | null }>({ key: '', angle: null });
  if (shown.current.key !== turnKey) {
    const a = card ? angles.current.get(card.id) : undefined;
    shown.current = { key: turnKey, angle: a && a !== 'asking' ? a : null };
  }
  const angle = shown.current.angle;
  const keyNow = useRef(turnKey);
  keyNow.current = turnKey;

  // Ask for the next card's angle while the doctor is on this one (its Forgot has reached the server by then).
  const next = run?.queue[1];
  const sessionId = run?.sessionId ?? null;
  useEffect(() => {
    if (!run || !next || !sessionId || angles.current.has(next.id) || !angleWorthAsking(run, next)) return;
    angles.current.set(next.id, 'asking');
    client.recallRx
      .angle({ id: next.id }, { sessionId })
      .then((r) => angles.current.set(next.id, r.angle))
      .catch(() => angles.current.delete(next.id));
  }, [client, run, next, sessionId]);

  const setDraft = useCallback((draft: string) => setState((s) => ({ key: turnKey, turn: { ...(s.key === turnKey ? s.turn : freshTurn()), draft: draft.slice(0, ANSWER_MAX) } })), [turnKey]);

  // Each check gets a number; Show answer while checking moves it on, so a late result is dropped.
  const attempt = useRef(0);

  const check = useCallback(async () => {
    const sent = (turn.phase === 'unchecked' ? (turn.sent ?? '') : turn.draft).trim();
    if (!card || !sessionId || !sent || turn.phase === 'checking' || turn.phase === 'checked') return;
    const key = turnKey;
    const mine = ++attempt.current;
    setState({ key, turn: { ...turn, phase: 'checking', sent } });
    const ask = network.online()
      ? client.recallRx.check({ id: card.id }, { checkId: newAttemptId(), sessionId, answer: sent, angle: angle !== null })
      : Promise.reject(new Error('offline'));
    const res = await withinWait(ask, RX_WAIT_MS);
    if (keyNow.current !== key || attempt.current !== mine) return; // moved on, or chose to just see the answer
    setState({ key, turn: { draft: sent, sent, phase: res?.check ? 'checked' : 'unchecked', check: res?.check ?? null, reported: false } });
    reveal();
  }, [card, sessionId, turn, turnKey, client, angle, reveal]);

  /** Show answer, also while Rx is checking: the answer shows at once and Rx's late result is dropped. */
  const show = useCallback(() => {
    attempt.current += 1;
    setState((s) => (s.key === turnKey && s.turn.phase === 'checking' ? { key: turnKey, turn: { ...s.turn, phase: 'idle', sent: null } } : s));
    reveal();
  }, [turnKey, reveal]);

  const markReported = useCallback(() => setState((s) => (s.key === turnKey ? { key: turnKey, turn: { ...s.turn, reported: true } } : s)), [turnKey]);

  return { turn, angle, setDraft, check, show, markReported };
}
