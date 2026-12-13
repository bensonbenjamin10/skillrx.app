import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { plan, type MapTopic } from '../domain/planner';
import { previewFor } from '../domain/preview';
import { wordsOf } from '../domain/public-preview';
import { TASTER_TOPIC_SLUG } from '../domain/taster';

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- a content pack as written

/** A pilot note's place in the map, from its content pack as written (`content/medicine/<name>.json`). */
function topicOf(name: string): MapTopic {
  const t = (JSON.parse(readFileSync(new URL(`../../../../../../content/medicine/${name}.json`, import.meta.url), 'utf8')) as Json).topic as Json;
  return { slug: t.slug, title: t.title, chapter: { number: t.chapter, title: '' }, order: t.order, highYield: t.highYield, segments: t.segments, sections: [], checks: 0, liveOn: null, liveAt: null };
}

/**
 * The website's stored plan (apps/website/src/data/examples.ts, the approved board's example) is what this code
 * makes of the five pilot notes: the real notes' chapters and minutes, the real planner, the real preview. Typed here
 * word for word, because the site falls back to that stored copy when the API cannot be reached.
 */
describe('the board\'s example plan, from the five pilot notes as written', () => {
  const TODAY = '2026-12-13';
  // Handed over out of book order: the planner orders them, the taster first.
  const topics = ['diabetic-ketoacidosis', 'acute-kidney-injury', 'fever-of-unknown-origin', 'infective-endocarditis', 'community-acquired-pneumonia'].map(topicOf);
  const cardAt = (dailyMinutes: 15 | 30) => {
    const laid = plan({ topics, tasterSlug: TASTER_TOPIC_SLUG, segment: 'resident', dailyMinutes, start: TODAY, today: TODAY, finished: [] });
    return wordsOf({
      today: TODAY,
      stage: { title: 'Resident' },
      subject: 'Medicine',
      residencyYear: 1,
      exam: { name: 'Exit exam', kind: 'months', announced: false },
      targetDate: '2028-05-15',
      dailyMinutes,
      preview: previewFor(TODAY, '2028-05-15', dailyMinutes, 5100, true),
      queue: laid.queue.filter((t) => !t.done),
    });
  };

  it('a first-year Medicine resident at 15 minutes, seen on 13 Dec 2026', () => {
    expect(cardAt(15)).toEqual({
      summary: 'Resident · Medicine · 1st year · 15 min',
      headline: '17 months',
      toExam: 'to your exit exam, usually May 2028',
      facts: [
        { label: 'Once through Medicine', value: 'by Nov 2027' },
        { label: 'First mock', value: 'Sun 3 Jan' },
      ],
      tonight: { title: 'Fever of unknown origin', minutes: 12 },
      upNext: [
        { title: 'Community-acquired pneumonia', date: '2026-12-14', day: 'Mon' },
        { title: 'Infective endocarditis', date: '2026-12-15', day: 'Tue' },
        { title: 'Acute kidney injury', date: '2026-12-16', day: 'Wed' },
      ],
      live: { count: 5, line: '5 Medicine notes are live now. Your plan uses the full course.' },
    });
  });

  it('at 30 minutes the taster and the next note both fit tonight', () => {
    expect(cardAt(30)).toMatchObject({
      tonight: { title: 'Fever of unknown origin', minutes: 12 },
      upNext: [
        { title: 'Community-acquired pneumonia', day: 'Tonight' },
        { title: 'Infective endocarditis', day: 'Mon' },
        { title: 'Acute kidney injury', day: 'Mon' },
      ],
      facts: [{ label: 'Twice through Medicine', value: 'by Nov 2027' }, { label: 'First mock', value: 'Sun 3 Jan' }],
    });
  });
});
