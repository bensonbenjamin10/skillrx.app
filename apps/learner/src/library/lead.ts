import type { LibraryHome } from '@skillrx/contracts';
import type { SectionProgress } from '@skillrx/contracts';
import { titleParts } from './book/show';

/** The one note the Library leads with: the one she left open, else today's topic on a first visit (board StateLibraryFirst). */
export interface Lead {
  slug: string;
  part: number;
  kicker: string;
  title: string;
  /** Where she stopped ("How a vegetation forms"). */
  at: string | null;
  /** "7 min left". */
  time: string | null;
  action: 'Resume' | 'Read';
  progress: readonly SectionProgress[];
}

export function leadOf(home: Pick<LibraryHome, 'continue' | 'today' | 'stand'>): Lead | null {
  const c = home.continue;
  if (c)
    return {
      slug: c.slug,
      part: c.part,
      kicker: 'Continue reading',
      title: titleParts(c.title).name,
      at: c.stoppedAt,
      time: c.minutesLeft !== null ? `${c.minutesLeft} min left` : `${c.minutes} min`,
      action: 'Resume',
      progress: c.progress,
    };
  const t = home.today;
  if (!t) return null;
  const row = home.stand.first.find((n) => n.slug === t.slug);
  return { slug: t.slug, part: t.part, kicker: 'Start with today’s note', title: titleParts(t.title).name, at: null, time: row ? `${row.minutes} min` : null, action: 'Read', progress: [] };
}

/** What its button says to a screen reader: "Resume Infective endocarditis, 7 min left, at How a vegetation forms". */
export const leadLabel = (l: Lead): string => [`${l.action} ${l.title}`, l.time, l.at ? `at ${l.at}` : null].filter(Boolean).join(', ');
