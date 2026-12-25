import type { Today } from '@skillrx/contracts';
import { Button, ButtonRow } from '@skillrx/ui';
import { dayOffWords } from './dayOff';
import { InkCard } from './InkCard';
import { RxLine } from './RxLine';
import { recallLabel } from './session';
import { ON_INK } from './SessionCard';
import { InkLink } from './InkLink';
import { fullDay } from './week';

const COPY = {
  doneToday: { title: 'Today’s reading is done', body: 'Your place, answers and progress are saved.' },
  noTopics: { title: 'Your first topics are being reviewed by doctors', body: 'Rx plans your days from signed-off notes only. Your path starts here as soon as the first ones are live.' },
  pathDone: { title: 'You’ve finished every topic published so far', body: 'More notes are being reviewed by doctors; Rx adds them to your path as they are signed off.' },
} as const;

interface Props {
  today: Today;
  large: boolean;
  /** Two buttons side by side: an upright tablet, where the card is wide. */
  wide: boolean;
  /**
   * Offer tomorrow's topic now: only once the meter is known and free reading is left (a head start at the limit would
   * only open on the limit; while the meter is unknown the offer waits, so it never appears and then vanishes).
   */
  headStart: boolean;
  onOpen: (slug: string) => void;
  onRefresh: () => void;
  /** Cards still due today (R1-07): recall is reached from here when no topic is left. */
  onStartRecall: () => void;
  startingRecall: boolean;
  /** A day off: opens Me → Your weeks. */
  onYourWeeks: () => void;
}

/**
 * The ink card when there is no session (board "States", and TodayOff* for a day set off, D-53): all done for today
 * (tomorrow's topic and an optional extra, offered only once the meter shows free reading left), nothing published yet
 * for the doctor's textbook, every live topic finished, or a day off as planned. Cards still due keep their way in.
 */
export function DayNote({ today, large, wide, headStart: offered, onOpen, onRefresh, onStartRecall, startingRecall, onYourWeeks }: Props) {
  const row = (offers: React.ReactElement[]) => (offers.length === 2 && wide ? <ButtonRow>{offers}</ButtonRow> : offers);
  const next = today.next;
  if (today.status === 'dayOff') {
    const w = dayOffWords(today, offered);
    const offers = [
      w.recall ? <Button key="recall" variant="secondary" colors={ON_INK} busy={startingRecall} label={startingRecall ? 'Starting…' : w.recall.label} accessibilityHint={w.recall.hint} onPress={onStartRecall} /> : null,
      w.readAhead && next ? <Button key="ahead" variant="secondary" colors={ON_INK} label="Read ahead" onPress={() => onOpen(next.slug)} /> : null,
    ].filter((b) => b !== null);
    return (
      <InkCard large={large} kicker={{ text: 'Your day off' }} title="A day off, as you planned" line={w.body}>
        {w.rx ? <RxLine large={large} text={w.rx} /> : null}
        {row(offers)}
        {/* Always shown, so the card is never only two lines; today itself is set only from tomorrow on (D-53 rule 1). */}
        <InkLink label="Your weeks ›" hint="Opens Your weeks, where days are set." onPress={onYourWeeks} disabled={false} />
      </InkCard>
    );
  }
  const status = today.status === 'ready' ? 'doneToday' : today.status;
  const due = today.recall && today.recall.cards > 0 ? today.recall : null;
  const c = COPY[status];
  const headStart = !!next && offered;
  const offers = [
    due ? <Button key="recall" variant="onDark" busy={startingRecall} label={startingRecall ? 'Starting…' : recallLabel(due)} onPress={onStartRecall} /> : null,
    next && headStart ? <Button key="ahead" variant="secondary" label="Read tomorrow’s note" onPress={() => onOpen(next.slug)} colors={ON_INK} /> : null,
    !next && status !== 'doneToday' ? <Button key="again" variant="secondary" label="Check again" onPress={onRefresh} colors={ON_INK} /> : null,
  ].filter((b) => b !== null);
  return (
    <InkCard large={large} kicker={{ text: status === 'doneToday' ? `${fullDay(today.date)} is done` : 'Your notes' }} title={c.title} line={c.body}>
      {next ? <RxLine large={large} text={`Tomorrow: ${next.title}, about ${next.minutes} min.${headStart ? ' Want a head start?' : ''}`} /> : null}
      {row(offers)}
    </InkCard>
  );
}
