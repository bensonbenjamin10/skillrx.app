import type { LibraryHome } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { leadLabel, leadOf } from './lead';

type Home = Parameters<typeof leadOf>[0];
const home = (o: Partial<Record<keyof Home, unknown>>): Home => ({ continue: null, today: null, stand: { first: [] }, ...o }) as unknown as LibraryHome;
const open = { slug: 'ie', part: 5, title: 'Infective endocarditis: native and prosthetic', stoppedAt: 'Diagnosis', minutes: 20, minutesLeft: 7, progress: [{ minutes: 5, read: 1 }] };
const today = { slug: 'fuo', part: 5, title: 'Fever of unknown origin' };

describe('the note the Library leads with', () => {
  it('is the one she left open, by its topic, with where she stopped and the time left', () => {
    const l = leadOf(home({ continue: open, today }))!;
    expect(l).toMatchObject({ slug: 'ie', part: 5, kicker: 'Continue reading', title: 'Infective endocarditis', at: 'Diagnosis', time: '7 min left', action: 'Resume' });
    expect(leadLabel(l)).toBe('Resume Infective endocarditis, 7 min left, at Diagnosis');
  });
  it('is today’s note on a first visit, and nothing with neither', () => {
    expect(leadOf(home({ today, stand: { first: [{ slug: 'fuo', minutes: 12 }] } }))).toMatchObject({ slug: 'fuo', kicker: 'Start with today’s note', time: '12 min', action: 'Read', progress: [] });
    expect(leadOf(home({}))).toBeNull();
  });
});
