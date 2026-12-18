import { ListenScriptResponse, TopicDocument } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import type { MediaLibrary } from '../repository/media';
import type { Topics } from '../repository/topics';
import { LISTEN_BUILD_STAMP, LISTEN_LEXICON_HASH, ListenScriptService } from './listen-script.service';

const source = { origin: 'own', title: 'Ours', licence: 'own', credit: 'SkillRx', retrievedAt: '2026-12-01' } as const;
const doc = TopicDocument.parse({
  schemaVersion: 2,
  topic: { slug: 'fuo', title: 'Fever of unknown origin', book: 'h21', chapter: 20, order: 1, highYield: true, segments: [{ segment: 'pg', minutes: 10 }, { segment: 'mbbs', minutes: 8 }] },
  source: { pages: { from: 1, to: 2 } },
  drafting: { model: 'editor', draftedAt: '2026-12-01T00:00:00Z' },
  blocks: [
    { type: 'heading', id: 'h-1', level: 1, text: 'What counts' },
    { type: 'text', id: 'b-1', content: 'Ask Rx when unsure.' },
    { type: 'text', id: 'b-deep', segments: ['pg'], content: 'Only for PG.' },
    { type: 'video', id: 'b-vid', title: 'Talk', video: { id: 'v-talk', sha256: 'a'.repeat(64) }, durationSec: 60, source, audioStandsAlone: true },
  ],
});
const live = { slug: 'fuo', version: { version: 4, signOff: { by: 'd' } }, document: doc };
const make = (found: unknown = live, provider = 'vimeo') => {
  const asked: string[][] = [];
  const media = { heldVideos: async (shas: string[]) => (asked.push(shas), shas.map((sha256) => ({ sha256, provider }))) } as unknown as MediaLibrary;
  return { service: new ListenScriptService({ live: async () => found } as unknown as Topics, media), asked };
};

describe('ListenScriptService: what Listen says for a live note', () => {
  it('gives the live version at the asked depth, in the wire shape, with the "Rx" places', async () => {
    const { service, asked } = make();
    const pg = ListenScriptResponse.parse(await service.script('fuo', 'pg'));
    expect([pg.version, pg.depth, pg.served, pg.rxSaid]).toEqual([4, 'pg', ['pg', 'mbbs'], ['b-1:1']]);
    expect(pg.sections[0]!.items.some((i) => i.kind === 'sentence' && i.block === 'b-deep')).toBe(true);
    expect(pg.sections[0]!.variants).toBe(2);
    expect(asked).toEqual([['a'.repeat(64)]]);
    const mbbs = await service.script('fuo', 'mbbs');
    expect(mbbs.sections[0]!.items.some((i) => i.kind === 'sentence' && i.block === 'b-deep')).toBe(false);
    expect(mbbs.sections[0]!.hash).not.toBe(pg.sections[0]!.hash);
  });

  it('a segment the note does not serve hears every block (depth null), shared with no served depth that hides one', async () => {
    const s = await make().service.script('fuo', 'resident');
    expect([s.depth, s.sections[0]!.depths]).toEqual([null, [null, 'pg']]);
  });

  it('a video’s sound plays alone only from a host that can play it alone', async () => {
    const media = async (provider: string) => (await make(live, provider).service.script('fuo', undefined)).sections[0]!.items.find((i) => i.kind === 'media');
    expect(await media('vimeo')).toMatchObject({ playable: true });
    expect(await media('youtube')).toMatchObject({ playable: false });
  });

  it('a note that is not live, or not signed off, is NOT_FOUND', async () => {
    await expect(make(null).service.script('fuo', undefined)).rejects.toMatchObject({ code: 'NOT_FOUND' });
    await expect(make({ ...live, version: { version: 1, signOff: null } }).service.script('fuo', undefined)).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });

  it('the lexicon file’s version is raised with every edit (a stored script is rebuilt only when its stamp rises)', () => {
    // Edited listen-lexicon.json? Raise its `version` by one, then put the new version and hash here. A changed file
    // under the same version would never reach the audio of notes already scripted (review H1).
    const pinned: Record<number, string> = { 1: 'ef853e2074e707f698529dd9254b2d34371332b28f86e03c4390b9d50c282c5f' };
    expect(LISTEN_LEXICON_HASH).toBe(pinned[LISTEN_BUILD_STAMP.lexiconVersion]);
  });
});
