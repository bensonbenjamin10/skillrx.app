import { describe, expect, it } from 'vitest';
import { MediaSource } from './content-media';
import { knownLicence, LEGAL_PENDING, needsClearance, recordedSource, StatedSource } from './media-licence';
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

  it('a YouTube video is still recorded as YouTube\'s embed, and only it', () => {
    expect(ImportVideoBody.safeParse(recordedVideo(video({ origin: 'youtube', licence: 'youtube-embed' }, { provider: 'youtube', ref: '8XLDciuXxfs' }))).success).toBe(true);
    expect(ImportVideoBody.safeParse(recordedVideo(video({ origin: 'youtube', licence: 'CC BY 4.0' }, { provider: 'youtube', ref: '8XLDciuXxfs' }))).success).toBe(false);
    expect(ImportVideoBody.safeParse(recordedVideo(video({ origin: 'own', licence: 'youtube-embed' }))).success).toBe(false);
  });
});
