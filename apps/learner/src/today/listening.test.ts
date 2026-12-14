import type { TodayListening } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { listeningLine, putListeningAway } from './listening';

// R1-163: Today's "Resume listening" (board ListenStates2).

const place: TodayListening = { slug: 'fuo', title: 'Fever of unknown origin', sectionId: 'h2', sectionTitle: 'The work-up', sentenceId: 'h2:3', voice: 'standard', at: '1970-01-01T00:00:00.000Z', today: false };

describe('Today’s resume listening line', () => {
  it('names the note and the section, never the date', () => {
    const l = listeningLine(place, true);
    expect(l).toMatchObject({ slug: 'fuo', sub: 'Fever of unknown origin · The work-up', label: 'Resume listening from The work-up, Fever of unknown origin' });
    expect(JSON.stringify(l)).not.toContain('1970');
  });
  it('shows nothing with Listen off, nothing to resume, or once put away; a new place brings it back', () => {
    expect(listeningLine(place, false)).toBeNull();
    expect(listeningLine(null, true)).toBeNull();
    expect(listeningLine(undefined, true)).toBeNull();
    putListeningAway(listeningLine(place, true)!.key);
    expect(listeningLine(place, true)).toBeNull();
    expect(listeningLine({ ...place, sentenceId: 'h2:4' }, true)).not.toBeNull();
  });
  it('a section named as the note says the note once', () => {
    expect(listeningLine({ ...place, slug: 'x', sectionId: '', sectionTitle: 'Fever of unknown origin' }, true)?.sub).toBe('Fever of unknown origin');
  });
});
