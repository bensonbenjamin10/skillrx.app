import { describe, expect, it } from 'vitest';
import type { ListenOutline, ListenOutlineService } from '../../content';
import type { StoredListenPlace } from '../domain/listen-place';
import type { ListenPlaces } from '../repository/listen-places';
import type { Progress } from '../repository/progress';
import { ListeningTodayService } from './listening-today.service';

/** Today's "Resume listening from <section>" (R1-25 P7, v2 L7), on fakes. */

const NOW = new Date('2026-12-14T08:00:00Z');
const ago = (h: number) => new Date(NOW.getTime() - h * 3_600_000);
const outline = (title: string, version = 1): ListenOutline => ({
  version,
  title,
  sections: [
    { id: '', title, said: [{ id: 'o:1', block: 'b0' }] },
    { id: 'h1', title: 'The work-up', said: [{ id: 'h1:1', block: 'h1' }, { id: 'b2:1', block: 'b2' }] },
  ],
  checks: [],
});
const place = (at: Date, p: Partial<StoredListenPlace> = {}): StoredListenPlace => ({ topicVersion: 1, sectionId: 'h1', sentenceId: 'b2:1', voice: 'standard', at, finishedAt: null, ...p });

function service(places: Record<string, StoredListenPlace>, live: Record<string, ListenOutline | null | Error>, finished: Array<{ topicSlug: string; completedAt: Date }> = []) {
  const read: string[] = [];
  const store = { all: async () => Object.entries(places).map(([topicSlug, p]) => ({ topicSlug, place: p })) } as unknown as ListenPlaces;
  const progress = { completions: async () => finished } as unknown as Progress;
  const outlines = {
    reader: () => async (slug: string) => {
      read.push(slug);
      const o = live[slug];
      if (o instanceof Error) throw o;
      return o ?? null;
    },
  } as unknown as ListenOutlineService;
  return { svc: new ListeningTodayService(store, progress, outlines), read };
}

describe('ListeningTodayService (R1-25 P7)', () => {
  it('no listen place: nothing, and no script is read', async () => {
    const f = service({}, {});
    expect(await f.svc.forToday('d', 'ie', NOW)).toBeNull();
    expect(f.read).toEqual([]);
  });

  it('today’s topic’s place wins over a later one elsewhere; without one, the latest of the week, named with its note', async () => {
    const f = service({ ie: place(ago(40)), fuo: place(ago(1)) }, { ie: outline('Infective endocarditis'), fuo: outline('Fever of unknown origin') });
    expect(await f.svc.forToday('d', 'ie', NOW)).toEqual({
      slug: 'ie',
      title: 'Infective endocarditis',
      sectionId: 'h1',
      sectionTitle: 'The work-up',
      sentenceId: 'b2:1',
      voice: 'standard',
      at: ago(40).toISOString(),
      today: true,
    });
    expect(await f.svc.forToday('d', 'aki', NOW)).toMatchObject({ slug: 'fuo', title: 'Fever of unknown origin', today: false });
  });

  it('a withdrawn note (no live script) is passed over for the next; one finished by listening is tried last (review L1)', async () => {
    const f = service({ gone: place(ago(1)), heard: place(ago(2), { sentenceId: 'b2:1', finishedAt: ago(2) }), fuo: place(ago(3)) }, { gone: null, heard: outline('Heard'), fuo: outline('FUO') });
    expect(await f.svc.forToday('d', null, NOW)).toMatchObject({ slug: 'fuo' });
    expect(f.read).toEqual(['gone', 'fuo']);
  });

  it('a note finished (Finish topic) after the place was saved is not offered; the caller’s finishes are used as given', async () => {
    const f = service({ ie: place(ago(5)) }, { ie: outline('IE') }, [{ topicSlug: 'other', completedAt: ago(1) }]);
    expect(await f.svc.forToday('d', 'ie', NOW, [{ topicSlug: 'ie', completedAt: ago(1) }])).toBeNull();
    expect(await f.svc.forToday('d', 'ie', NOW)).toMatchObject({ slug: 'ie' });
  });

  it('a republish that removed her section: the note’s start', async () => {
    const f = service({ ie: place(ago(1), { sectionId: 'h-gone', sentenceId: 'x:1' }) }, { ie: outline('IE', 2) });
    expect(await f.svc.forToday('d', null, NOW)).toMatchObject({ slug: 'ie', sectionId: '', sentenceId: 'o:1' });
  });

  it('a note whose script cannot be read or resumed is passed over for the next, never a failure (PR 199 review M2)', async () => {
    const bad = { ...outline('Bad'), sections: undefined } as unknown as ListenOutline;
    const f = service({ broken: place(ago(1)), shape: place(ago(2)), fuo: place(ago(3)) }, { broken: new TypeError('x'), shape: bad, fuo: outline('FUO') });
    const lines: string[] = [];
    const write = process.stdout.write.bind(process.stdout);
    process.stdout.write = ((l: string) => (lines.push(l), true)) as typeof process.stdout.write;
    try {
      expect(await f.svc.forToday('d', null, NOW)).toMatchObject({ slug: 'fuo', title: 'FUO' });
    } finally {
      process.stdout.write = write;
    }
    expect(f.read).toEqual(['broken', 'shape', 'fuo']);
    expect(lines.filter((l) => l.includes('LEARNING_TODAY_LISTEN_FAILED')).map((l) => JSON.parse(l).slug)).toEqual(['broken', 'shape']);
  });

  it('every note failing: null', async () => {
    const f = service({ broken: place(ago(1)) }, { broken: new Error('down') });
    const write = process.stdout.write.bind(process.stdout);
    process.stdout.write = (() => true) as typeof process.stdout.write;
    try {
      expect(await f.svc.forToday('d', null, NOW)).toBeNull();
    } finally {
      process.stdout.write = write;
    }
  });
});
