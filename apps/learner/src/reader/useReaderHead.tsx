import type { TopicRead } from '@skillrx/contracts';
import type { CloseContents } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { SectionLine } from '../library/SectionLine';
import { barWords, lineOf, minutesHere, minutesLeft, nextMissed, sectionIndexAt, sectionMisses, type Section } from './model';
import { ReaderTopBar } from './ReaderTopBar';
import { SectionList } from './SectionList';
import { useReaderTheme } from './theme';

interface Args {
  topic: TopicRead;
  ids: readonly string[];
  sections: readonly Section[];
  /** The note's minutes at her depth. */
  total: number;
  /** The block she is at, as an index into `ids`. */
  at: number;
  /** She has scrolled since the note opened. */
  reading: boolean;
  /** Where she missed a check (`missedAt`). */
  missed: readonly string[];
}

interface Doors {
  /** "Back at 4 am" at the daily limit; null: not at it. */
  backAt: string | null;
  listen: Parameters<typeof ReaderTopBar>[0]['listen'];
  /** The pen in a tablet's bar. */
  pen: Parameters<typeof ReaderTopBar>[0]['pen'];
  onClose: () => void;
  onTheme: () => void;
  goTo: (blockId: string) => void;
  marks: { count: number; onOpen: () => void };
  onReport: () => void;
}

/**
 * Where she is in the note, in one place for the bar, its thin line and the contents (ADR-0035 §4, §6): they never say
 * two different numbers. `left`: the note's minutes ahead. `draw`: the three, once what they open is known.
 */
export function useReaderHead({ topic, ids, sections, total, at, reading, missed }: Args) {
  const t = useReaderTheme();
  const title = topic.topic.title;
  const left = minutesLeft(sections, at, ids.length, total);
  const line = lineOf(sections, at, ids.length, total);
  const current = sectionIndexAt(sections, at);
  const minutes = line.map((s, i) => (i === current ? minutesHere(line, i, left) : s.minutes));
  const words = barWords({ title, sections, line, at, reading, left, total });
  const draw = (d: Doors): { bar: ReactNode; line: ReactNode; sections: (close: CloseContents) => ReactNode } => ({
    // At the limit the bar says when reading is back, over the note's own name (board ReaderPhoneLimit).
    bar: <ReaderTopBar title={d.backAt ? title : words.title} sub={words.sub} short={`${left} min left`} backAt={d.backAt} onClose={d.onClose} onTheme={d.onTheme} listen={d.listen} pen={d.pen} />,
    line: <SectionLine progress={line} track={t.track} fill={t.teal} />,
    sections: (close) => (
      <SectionList
        title={title}
        sections={sections}
        minutes={minutes}
        current={current}
        misses={sectionMisses(sections, ids, missed)}
        trust={topic.trust}
        onGo={(id) => {
          close();
          d.goTo(id);
        }}
        onMissed={() => {
          const next = nextMissed(ids, missed, at);
          close();
          if (next) d.goTo(next);
        }}
        door={{ count: d.marks.count, onOpen: () => close(d.marks.onOpen) }}
        onReport={() => close(d.onReport)}
      />
    ),
  });
  return { left, draw };
}
