import type { RecallCard } from '@skillrx/contracts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { network } from '../network/status';
import { newAttemptId } from '../reader/model';
import { useSession } from '../session/context';
import type { RecallRun } from './model';
import { ANSWER_MAX, type Angle, angleWorthAsking, freshTurn, RX_WAIT_MS, type RxTurn, withinWait } from './rx';

/** How many times a card's angle is asked for in one visit (a Forgot not yet on the server answers null at first). */
const ANGLE_ASKS = 2;
type AngleAsk = { angle: Angle | null; asks: number; asking: boolean };

/**
 * Rx on the card in front of the doctor (R1-26). The typed answer and Rx's check belong to one turn (`turnKey`): a new
 * card starts empty, and so does a card hidden again (taken back after Set aside). A new angle is fetched while the card
 * waits one place back, and used only if it is there when the card comes up, so a card never changes under the doctor.
 * Checking waits at most 7.5 s; slow, down or offline, the answer shows with "Rx couldn't check this one". Any way of
 * showing the answer (`show`) drops a check still on its way. Nothing here rates: the doctor's tap does.
 */
export function useRx(run: RecallRun | null, card: RecallCard | null, turnKey: string, reveal: () => void) {
  const { client } = useSession();
  const [state, setState] = useState<{ key: string; turn: RxTurn }>({ key: turnKey, turn: freshTurn() });
  const stale = !!run && !run.revealed && (state.turn.phase === 'checked' || state.turn.phase === 'unchecked');
  const turn = state.key === turnKey && !stale ? state.turn : freshTurn();
  const angles = useRef(new Map<string, AngleAsk>());
  const shown = useRef<{ key: string; angle: Angle | null }>({ key: '', angle: null });
  if (shown.current.key !== turnKey) shown.current = { key: turnKey, angle: (card && angles.current.get(card.id)?.angle) ?? null };
  const angle = shown.current.angle;
  const keyNow = useRef(turnKey);
  keyNow.current = turnKey;

  // Ask for the next card's angle while the doctor is on this one. A null may only mean its Forgot had not reached the
  // server yet, so it is asked once more on a later change; a failure or being offline is not asked again in a loop.
  const next = run?.queue[1];
  const sessionId = run?.sessionId ?? null;
  useEffect(() => {
    if (!run || !next || !sessionId || !angleWorthAsking(run, next) || !network.online()) return;
    const a = angles.current.get(next.id) ?? { angle: null, asks: 0, asking: false };
    if (a.angle || a.asking || a.asks >= ANGLE_ASKS) return;
    angles.current.set(next.id, { ...a, asks: a.asks + 1, asking: true });
    client.recallRx
      .angle({ id: next.id }, { sessionId })
      .then((r) => angles.current.set(next.id, { angle: r.angle, asks: a.asks + 1, asking: false }))
      .catch(() => angles.current.set(next.id, { angle: null, asks: ANGLE_ASKS, asking: false }));
  }, [client, run, next, sessionId]);

  const setDraft = useCallback((draft: string) => setState((s) => ({ key: turnKey, turn: { ...(s.key === turnKey ? s.turn : freshTurn()), draft: draft.slice(0, ANSWER_MAX) } })), [turnKey]);

  // Each check gets a number; showing the answer moves it on, so a late result is dropped. `busy` stops a second check
  // (Enter and a tap together) before the screen has re-drawn.
  const attempt = useRef(0);
  const busy = useRef(false);

  const check = useCallback(async () => {
    const again = turn.phase === 'unchecked';
    const sent = (again ? (turn.sent ?? '') : turn.draft).trim();
    if (!card || !sessionId || !sent || busy.current || turn.phase === 'checking' || turn.phase === 'checked') return;
    busy.current = true;
    const key = turnKey;
    const mine = ++attempt.current;
    setState({ key, turn: { ...turn, phase: 'checking', sent, again } });
    const ask = network.online()
      ? client.recallRx.check({ id: card.id }, { checkId: newAttemptId(), sessionId, answer: sent, angle: angle !== null })
      : Promise.reject(new Error('offline'));
    const res = await withinWait(ask, RX_WAIT_MS);
    busy.current = false;
    if (keyNow.current !== key || attempt.current !== mine) return; // moved on, or chose to just see the answer
    const c = res?.check ?? null;
    setState({ key, turn: { draft: sent, sent, phase: c ? 'checked' : 'unchecked', check: c, reported: false, again: false } });
    if (c) AccessibilityInfo.announceForAccessibility(`${c.line} ${c.page ?? ''}`.trim());
    reveal();
  }, [card, sessionId, turn, turnKey, client, angle, reveal]);

  /** Shows the answer, also while Rx is checking: the answer shows at once and Rx's late result is dropped. */
  const show = useCallback(() => {
    attempt.current += 1;
    busy.current = false;
    setState((s) => (s.key === turnKey && s.turn.phase === 'checking' && !s.turn.again ? { key: turnKey, turn: { ...s.turn, phase: 'idle', sent: null } } : s));
    reveal();
  }, [turnKey, reveal]);

  const markReported = useCallback(() => setState((s) => (s.key === turnKey ? { key: turnKey, turn: { ...s.turn, reported: true } } : s)), [turnKey]);

  return { turn, angle, setDraft, check, show, markReported };
}
