import type { Today, TodayPage } from '@skillrx/contracts';
import type { TodayLayout } from '@skillrx/ui';
import { dayHead, titleParts } from '../week';
import { useArrival } from './arrive';
import type { FrontNote } from './FrontPage';
import { PageStack, type PageRef } from './PageStack';

interface Props {
  today: Today;
  page: TodayPage | null;
  at: TodayLayout;
  pageRef: PageRef;
  onOpen: (slug: string) => void;
}

/** A page carries the note's name; what follows its colon is on the week's rows. */
const name = (title: string): string => titleParts(title).title;

/** Which notes lie on Today's desk (ADR-0045): the day's in front (or the next one, once it is read), the last one read behind it, and the one after. */
export function PageDesk({ today, page, at, pageRef, onOpen }: Props) {
  const topic = today.session?.topic ?? today.next;
  const arrival = useArrival(`${today.date} ${topic?.slug ?? ''}`);
  if (!topic) return null;
  const week = today.thisWeek;
  const note: FrontNote = {
    slug: topic.slug,
    title: name(topic.title),
    sections: topic.sections,
    page,
    line: today.session ? null : `${today.status === 'dayOff' && today.day?.resumes ? dayHead(today.day.resumes, today.date) : 'Tomorrow'}, ${topic.minutes} min`,
  };
  const last = week?.done?.at(-1)?.notes.at(-1);
  const to = [...(week?.today ?? []), ...(week?.next?.notes ?? []), ...(week?.rest.flatMap((d) => d.notes) ?? [])].filter((n) => n.slug !== topic.slug);
  return (
    <PageStack
      note={note}
      before={last ? { title: name(last.title), read: true } : to[1] ? { title: name(to[1].title), read: false } : null}
      after={to[0] ? { title: name(to[0].title) } : null}
      at={at}
      arrival={arrival}
      pageRef={pageRef}
      onOpen={() => onOpen(topic.slug)}
    />
  );
}
