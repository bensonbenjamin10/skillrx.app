import type { Meter } from '@skillrx/contracts';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { heldAtLimit, LIMIT_HOLD_MS, limitDayOf, nextReadIn } from '../../meter/limitView';
import { heldMeter, keepDay, keepMeter, knownDay } from '../../meter/lastMeter';
import { useWarmPlans } from '../../meter/usePlans';
import { useSession } from '../../session/context';
import { keepTaster, meteredOf } from './meteredNotes';
import { LimitBanner } from './LimitBanner';
import type { Gate, RowsLimit } from './LimitContext';
import { focusState, gateMove, roundState, seedState, shownLimit, type LimitState, type Round } from './limitState';
import { PreviewLimit } from './PreviewLimit';

/**
 * The notes list at the daily limit (R1-179, D-89). The server's meter (`GET /v1/meter`) says the limit and its reset;
 * the app never decides it (CLAUDE.md rule 7). It is read with Today's cards due (`GET /v1/path/today`), together, each
 * time the part comes into focus (so the count is fresh after Recall, review M4), and the list changes once both have
 * answered (`limitState`, review H2). The first frame starts from the last meter any screen read while it still holds
 * (`lastMeter`). At the limit: the panel at the top (rule 1), each row's clock chip (rule 2), a tap on a note opens the
 * limit sheet at once, over the list, and never the note (`gate`, rule 3), and the preview's foot (rule 4). Only a note
 * billing meters is held (R1-186, `meteredNotes`): the taster, and every note for a doctor with a plan or a grant,
 * opens; a note no Library row has named yet is held, but for the taster, which Today's answer names. While the meter
 * is unknown (`unknown`), the list holds its skeleton and a tap waits for the answer; a meter that could not be read
 * changes nothing: the note opens and the reader holds the limit.
 */
export function useLibraryLimit(openLimit: (m: Meter, due: number) => void) {
  const { client, doctor } = useSession();
  const who = doctor?.id;
  const [state, setState] = useState<LimitState>(() => seedState(heldMeter(who), knownDay(who)));
  const seq = useRef(0);
  const read = useCallback(() => {
    const mine = ++seq.current;
    const r: Round = { capped: false };
    const settle = () => seq.current === mine && setState((prev) => roundState(prev, r, Date.now()) ?? prev);
    client.billing.meter().then(
      (x) => {
        r.meter = x.meter;
        keepMeter(who, x.meter);
      },
      () => {
        r.meter = 'failed';
      },
    ).then(settle);
    client.path.today().then(
      (x) => {
        r.day = limitDayOf(x.today);
        keepDay(who, r.day);
        // Today flags the taster (server data): it opens at the limit from every way in (review MED-1).
        if (seq.current === mine) keepTaster(who, x.today);
      },
      () => {
        r.day = 'failed';
      },
    ).then(settle);
    setTimeout(() => {
      r.capped = true;
      settle();
    }, LIMIT_HOLD_MS);
  }, [client, who]);
  const pending = useRef<{ slug: string; open: () => void } | null>(null);
  useFocusEffect(
    useCallback(() => {
      setState((prev) => focusState(prev, heldMeter(who), knownDay(who)));
      read();
      return () => {
        seq.current++;
        pending.current = null;
      };
    }, [read, who]),
  );

  const shown = shownLimit(state);
  const on = shown !== null;
  const minutes = shown?.minutes ?? null;
  const resetAt = shown?.resetsAt ?? null;
  // One value per limit, so the rows draw again only when it changes, not on each meter read.
  const limit = useMemo(() => (on ? { minutes, resetsAt: resetAt } : null), [on, minutes, resetAt]);
  const due = state.day?.due ?? 0;
  const metered = useMemo(() => meteredOf(who), [who]);
  const plansReady = useWarmPlans(limit !== null);
  const warm = useRef(plansReady);
  warm.current = plansReady;
  // Free time comes back at the reset: the meter is read again then, and again with a backoff while the server still
  // says limit past it (this device's clock ahead, review L1).
  const [tries, setTries] = useState({ at: resetAt, n: 0 });
  const n = tries.at === resetAt ? tries.n : 0;
  useEffect(() => {
    if (!resetAt) return;
    const t = setTimeout(() => {
      setTries({ at: resetAt, n: Date.parse(resetAt) <= Date.now() ? n + 1 : n });
      read();
    }, nextReadIn(resetAt, Date.now(), n));
    return () => clearTimeout(t);
  }, [resetAt, n, read]);

  const now = useRef(state);
  now.current = state;
  const openAt = useCallback((m: Meter | null) => m && openLimit(m, now.current.day?.due ?? 0), [openLimit]);
  /** Opens a note, or the limit sheet when the note is held at the limit; before the list is known, the tap waits. */
  const gate: Gate = useCallback(
    (slug, open) => {
      const move = gateMove(now.current, slug, Date.now(), warm.current, metered);
      if (move === 'hold') pending.current = { slug, open };
      else if (move === 'limit') openAt(now.current.meter);
      else open();
    },
    [openAt, metered],
  );
  // A held tap runs once the list is known (and, at the limit, the plans are back).
  useEffect(() => {
    const p = pending.current;
    if (state.phase !== 'ready' || !p) return;
    pending.current = null;
    gate(p.slug, p.open);
  }, [state.phase, gate, plansReady]);
  const plans = useCallback(() => openAt(now.current.meter), [openAt]);
  const preview = useCallback(
    (slug: string): ReactNode => (limit && heldAtLimit(slug, limit, metered) ? <PreviewLimit limit={limit} due={due} onPlans={plans} /> : null),
    [limit, metered, due, plans],
  );
  const rows: RowsLimit = useMemo(() => ({ limit, metered, gate, preview }), [limit, metered, gate, preview]);
  const banner = (compact: boolean): ReactNode => (limit ? <LimitBanner limit={limit} due={due} onPlans={plans} compact={compact} /> : null);
  return { rows, gate, banner, preview, known: state.phase !== 'unknown', reload: read };
}
