import type { Meter } from '@skillrx/contracts';
import { useCallback, useEffect, useMemo, type ReactNode } from 'react';
import { heldAtLimit, libraryLimitOf } from '../../meter/limitView';
import { useLimitDay } from '../../meter/useLimitDay';
import { LimitBanner } from './LimitBanner';
import type { RowsLimit } from './LimitContext';
import { PreviewLimit } from './PreviewLimit';

/**
 * The notes list at the daily limit (R1-179, D-89). The server's meter (`GET /v1/meter`, read as the page comes into
 * focus) says the limit and its reset; the app never decides it (CLAUDE.md rule 7). At the limit: the panel at the top
 * (rule 1), each row's clock chip (rule 2), a tap on a note opens the limit sheet at once, over the list, and never the
 * note (`gate`, rule 3), and the preview's foot (rule 4). The taster is never metered and always opens. While the meter
 * is unknown (loading, or it could not be read), nothing changes: the note opens and the reader holds the limit.
 */
export function useLibraryLimit(meter: Meter | null, openLimit: (m: Meter) => void, reload: () => void) {
  const limit = libraryLimitOf(meter);
  const day = useLimitDay(limit !== null);
  // Free time comes back at the reset: the meter is read again then, so the list opens without leaving it.
  const resetAt = limit?.resetsAt ?? null;
  useEffect(() => {
    if (!resetAt) return;
    const wait = Math.min(2_147_000_000, Math.max(0, Date.parse(resetAt) - Date.now() + 1000));
    const t = setTimeout(reload, wait);
    return () => clearTimeout(t);
  }, [resetAt, reload]);
  const taster = day?.taster ?? null;
  const due = day?.due ?? 0;
  const on = limit !== null;
  const minutes = limit?.minutes ?? null;
  // One value per limit, so the rows draw again only when it changes, not on each meter read.
  const rows: RowsLimit = useMemo(() => ({ limit: on ? { minutes, resetsAt: resetAt } : null, taster }), [on, minutes, resetAt, taster]);
  const plans = useCallback(() => meter && openLimit(meter), [meter, openLimit]);
  /** Opens a note, or the limit sheet when the note is held at the limit. */
  const gate = useCallback(
    (slug: string, open: () => void) => {
      // Past the reset the meter read may be stale: the note opens and the reader asks the server.
      const past = !!meter?.resetsAt && Date.parse(meter.resetsAt) <= Date.now();
      if (meter && !past && heldAtLimit(slug, libraryLimitOf(meter), taster)) openLimit(meter);
      else open();
    },
    [meter, openLimit, taster],
  );
  const banner = (compact: boolean): ReactNode => (limit ? <LimitBanner limit={limit} due={due} onPlans={plans} compact={compact} /> : null);
  const preview = (slug: string): ReactNode => (limit && heldAtLimit(slug, limit, taster) ? <PreviewLimit limit={limit} due={due} onPlans={plans} /> : null);
  return { rows, gate, banner, preview };
}
