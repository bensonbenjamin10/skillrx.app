import type { Meter } from '@skillrx/contracts';
import { forgetMetered } from '../library/limit/meteredNotes';
import { keepLoad, lastLoad } from '../states/lastLoad';
import type { TodayData } from '../today/useToday';
import { limitDayOf, type LimitDay } from './limitView';
import { meterHolds } from './model';

/**
 * The last meter the server gave, and Today's count of cards due with it, shared by Today, the reader and the Library
 * for this run of the app (review H2): a doctor who comes back from the reader at her limit sees the Library's panel and
 * chips in its first frame, not after a read. Kept per doctor in memory, like what a tab last showed (`lastLoad`), and
 * forgotten with it. A meter is used only while `meterHolds` says the next read will say the same; the server stays the
 * authority and every screen reads again.
 */
const METER = 'meter:last';
const DAY = 'meter:day';

/**
 * Keeps the meter. A meter that leaves `unlimited` (a plan or a grant ended) forgets which notes its rows said were free
 * (`forgetMetered`, review MED-2): for a free doctor every note but the taster is metered.
 */
export function keepMeter(who: string | null | undefined, meter: Meter, now = Date.now()): void {
  const before = lastLoad<{ meter: Meter; at: number }>(METER, who)?.meter.state;
  if (before === 'unlimited' && meter.state !== 'unlimited') forgetMetered(who);
  keepLoad(METER, who, { meter, at: now });
}

/** The last meter while it still holds, else null (not read yet this run, or it may have changed since). */
export function heldMeter(who: string | null | undefined, now = Date.now()): Meter | null {
  const last = lastLoad<{ meter: Meter; at: number }>(METER, who);
  return last && meterHolds(last.meter, now - last.at, now) ? last.meter : null;
}

export function keepDay(who: string | null | undefined, day: LimitDay): void {
  keepLoad(DAY, who, day);
}

/** Today's cards due as last read, by the limit screens or by Today itself; null when neither has read it. */
export function knownDay(who: string | null | undefined): LimitDay | null {
  const day = lastLoad<LimitDay>(DAY, who);
  if (day) return day;
  const today = lastLoad<TodayData>('today', who);
  return today?.today ? limitDayOf(today.today) : null;
}
