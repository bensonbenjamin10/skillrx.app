import { describe, expect, it } from 'vitest';
import { MediaSource } from './content-media';
import { mediaNotLiveYet } from './content-media-issues';
import { knownLicence, LEGAL_PENDING, needsClearance, pictureSourceProblem, recordedSource, StatedSource } from './media-licence';
import { ImportVideoBody, recordedVideo, StatedVideo } from './media-video';

const stated = (licence: string, more: Record<string, unknown> = {}) =>
  StatedSource.parse({ origin: 'open-licence', title: 'Endocarditis ultrasound', from: 'https://commons.wikimedia.org/wiki/File:Endocarditis_ultrasound.JPG', licence, credit: 'Koya D et al.', retrievedAt: '2026-12-14', ...more });

describe('a licence in a person\'s words', () => {
  it('names one on our list only when it names it exactly', () => {
    expect(knownLicence('CC BY 4.0')).toBe('cc-by-4.0');
    expect(knownLicence('cc-by-sa-4.0')).toBe('cc-by-sa-4.0');
    expect(knownLicence('CC BY-SA 3.0 Unported')).toBe('cc-by-sa-3.0');
    expect(knownLicence('Creative Commons Attribution 4.0 International License')).toBe('cc-by-4.0');
    expect(knownLicence('Creative Commons Attribution-NonCommercial-NoDerivatives 4.0 International')).toBe('cc-by-nc-nd-4.0');
    expect(knownLicence('CC BY-NC-SA 4.0')).toBe('cc-by-nc-sa-4.0');
    expect(knownLicence('CC0 1.0 Universal')).toBe('cc0');
    expect(knownLicence(' Public domain ')).toBe('public-domain');
    expect(knownLicence('own')).toBe('own');
    expect(knownLicence('YouTube embed')).toBe('youtube-embed');
  });

  it('is never guessed: an older version, an added condition or unreadable words are not on the list', () => {
    for (const s of ['CC BY 2.0', 'CC BY 2.0 Generic', 'CC BY-SA 2.5', 'CC BY 4', 'CC BY 4.0, figure excluded', 'All rights reserved', '© Elsevier 2024', 'cc-by-4.0-ish', 'unknown', '?'])
      expect(knownLicence(s), s).toBeNull();
  });
});

describe('what the library keeps for a stated source', () => {
  it('a licence we know is recorded by name, with nothing added', () => {
    const r = recordedSource(stated('CC BY-SA 4.0'));
    expect(r).toMatchObject({ licence: 'cc-by-sa-4.0' });
    expect(r.agreement).toBeUndefined();
    expect(r.stated).toBeUndefined();
    expect(needsClearance(r)).toBe(false);
    expect(MediaSource.safeParse(r).success).toBe(true);
  });

  it('any other licence is recorded, never refused: agreement / LEGAL-PENDING with the source\'s own words', () => {
    for (const words of ['CC BY 2.0', 'All rights reserved', 'Permission asked by email, 12 Dec', 'not stated']) {
      const r = recordedSource(stated(words));
      expect(r).toMatchObject({ licence: 'agreement', agreement: LEGAL_PENDING, stated: words });
      expect(needsClearance(r)).toBe(true);
      expect(MediaSource.safeParse(r).success, words).toBe(true);
    }
  });

  it('an agreement keeps its own reference; without one it waits for the legal team', () => {
    expect(recordedSource(stated('agreement', { origin: 'licensed-book', agreement: 'MH-2026-014' }))).toMatchObject({ licence: 'agreement', agreement: 'MH-2026-014' });
    const pending = recordedSource(stated('agreement', { origin: 'licensed-book' }));
    expect(pending).toMatchObject({ licence: 'agreement', agreement: LEGAL_PENDING });
    expect(pending.stated).toBeUndefined();
    expect(recordedSource(stated('Publisher\'s letter of 3 Dec', { agreement: 'MH-2026-015' }))).toMatchObject({ licence: 'agreement', agreement: 'MH-2026-015', stated: 'Publisher\'s letter of 3 Dec' });
  });

  it('the words are kept as stated, trimmed, 120 characters at the most; an empty licence is asked for', () => {
    expect(recordedSource(stated('  CC BY 2.0  ')).stated).toBe('CC BY 2.0');
    expect(StatedSource.safeParse({ ...stated('x'), licence: ' ' }).success).toBe(false);
    expect(StatedSource.safeParse({ ...stated('x'), licence: 'x'.repeat(121) }).success).toBe(false);
    // A stated source never carries `stated` itself: the library derives it.
    expect(StatedSource.safeParse({ ...stated('x'), stated: 'CC BY 2.0' }).success).toBe(false);
  });
});

describe('a video as the content head states it', () => {
  const video = (source: Record<string, unknown>, more: Record<string, unknown> = {}) =>
    StatedVideo.parse({ provider: 'vimeo', ref: '123456789', title: 'TEE of a mitral vegetation', durationSec: 95, transcript: 'A mid-oesophageal view of the mitral valve, with a mobile vegetation.', captions: true, source: { title: 'TEE clip', credit: 'Dr A', retrievedAt: '2026-12-14', ...source }, ...more });

  it('a hosted video under any stated licence and origin is taken', () => {
    const open = ImportVideoBody.safeParse(recordedVideo(video({ origin: 'open-licence', licence: 'CC BY 4.0' })));
    expect(open.success).toBe(true);
    const other = ImportVideoBody.parse(recordedVideo(video({ origin: 'partner', licence: 'Shared by the department, permission by email' })));
    expect(other.source).toMatchObject({ licence: 'agreement', agreement: LEGAL_PENDING, stated: 'Shared by the department, permission by email' });
  });

  it('a YouTube video is recorded as YouTube\'s embed whatever its page states, and only a YouTube video is', () => {
    const yt = { provider: 'youtube', ref: '8XLDciuXxfs' };
    const plain = ImportVideoBody.parse(recordedVideo(video({ origin: 'youtube', licence: 'youtube-embed' }, yt)));
    expect(plain.source).toMatchObject({ origin: 'youtube', licence: 'youtube-embed' });
    expect(plain.source.stated).toBeUndefined();
    for (const words of ['Standard YouTube Licence', 'CC BY 4.0', 'Creative Commons Attribution licence (reuse allowed)']) {
      const r = ImportVideoBody.parse(recordedVideo(video({ origin: 'open-licence', licence: words }, yt)));
      expect(r.source, words).toMatchObject({ origin: 'youtube', licence: 'youtube-embed', stated: words });
      expect(r.source.agreement).toBeUndefined();
    }
    expect(ImportVideoBody.safeParse(recordedVideo(video({ origin: 'own', licence: 'youtube-embed' }))).success).toBe(false);
  });
});

describe('a whole record, said before confirm', () => {
  it('passes any licence; asks only for what makes the record whole', () => {
    expect(pictureSourceProblem(recordedSource(stated('CC BY 2.0')))).toBeNull();
    expect(pictureSourceProblem(recordedSource(stated('All rights reserved')))).toBeNull();
    expect(pictureSourceProblem(recordedSource(stated('CC BY 4.0', { agreement: 'MH-2026-014' })))).toMatch(/only an agreement licence/);
    expect(pictureSourceProblem(recordedSource(stated('CC BY 4.0', { origin: 'redrawn' })))).toMatch(/redrawn from/);
    expect(pictureSourceProblem(recordedSource(stated('CC BY 4.0', { origin: 'generated' })))).toMatch(/our own/);
  });

  it('a no-derivatives picture is not redrawn, whichever version its licence is', () => {
    for (const words of ['CC BY-ND 4.0', 'CC BY-ND 2.0', 'CC BY-NC-ND 2.5', 'Creative Commons Attribution-NoDerivs 2.0 Generic'])
      expect(pictureSourceProblem(recordedSource(stated(words, { origin: 'redrawn', redrawnFrom: 'Fig. 2' }))), words).toMatch(/no-derivatives/);
    expect(pictureSourceProblem(recordedSource(stated('CC BY-ND 2.0')))).toBeNull();
    expect(pictureSourceProblem(recordedSource(stated('Found on a blog, undated', { origin: 'redrawn', redrawnFrom: 'Fig. 2' })))).toBeNull();
  });
});

describe('sign-off holds a note to the agreement its picture was imported under', () => {
  const asset = { sha256: 'a'.repeat(64), width: 1000, height: 800 };
  const held = (agreement?: string) => ({ picture: () => ({ ...asset, licence: 'agreement', agreement, credit: 'Koya D et al.', tabletBytes: 1000 }) });
  const block = (agreement?: string) => [{ id: 'echo', type: 'image', asset, source: { licence: 'agreement', agreement, credit: 'Koya D et al.' } }];

  it('a picture held as LEGAL-PENDING cannot be credited under a cleared reference', () => {
    expect(mediaNotLiveYet(block('MH-2026-014'), held(LEGAL_PENDING))).toEqual([{ index: 0, message: '"echo" credits the picture under agreement MH-2026-014; it was imported under LEGAL-PENDING' }]);
    expect(mediaNotLiveYet(block(), held(LEGAL_PENDING))).toHaveLength(1);
  });

  it('the same reference passes, and a library one deploy behind (no agreement in its answer) is not held against the note', () => {
    expect(mediaNotLiveYet(block(LEGAL_PENDING), held(LEGAL_PENDING))).toEqual([]);
    expect(mediaNotLiveYet(block('MH-2026-014'), held('MH-2026-014'))).toEqual([]);
    expect(mediaNotLiveYet(block('MH-2026-014'), held(undefined))).toEqual([]);
  });
});
