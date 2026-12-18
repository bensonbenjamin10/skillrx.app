import { Inject, Injectable } from '@nestjs/common';
import { watchMediaIn, watchMediaOf, type WatchMedia } from '../domain/watch-media';
import { TOPICS, type Topics } from '../repository/topics';

export type { WatchMedia };

/** The live note's videos and lessons, in reading order, with its version. */
export interface LiveWatchMedia {
  version: number;
  media: WatchMedia[];
}

/** `none`: the note is not live. `absent`: the live note has no such block. `notMedia`: it is neither a video nor a lesson. */
export type WatchMediaAnswer = { kind: 'found'; media: WatchMedia; version: number } | { kind: 'none' } | { kind: 'absent' } | { kind: 'notMedia' };

/**
 * What the learning context may know of a live note's videos and active lessons, to keep a doctor's Watch later (R1-25
 * P6): which blocks they are, their library ids, titles and lengths. Titles only: no note text crosses this seam, so
 * nothing here is reading and the meter is not asked. No depth: an item is the note's, as a save's is. Never a draft.
 */
@Injectable()
export class WatchMediaReadService {
  constructor(@Inject(TOPICS) private readonly topics: Topics) {}

  /** For an add: the block `blockId` of the live note. */
  async mediaAt(slug: string, blockId: string): Promise<WatchMediaAnswer> {
    const live = await this.topics.live(slug);
    if (!live || !live.version.signOff) return { kind: 'none' };
    const b = live.document.blocks.find((x) => x.id === blockId);
    if (!b) return { kind: 'absent' };
    const media = watchMediaOf(b);
    return media ? { kind: 'found', media, version: live.version.version } : { kind: 'notMedia' };
  }

  /** For her list: every video and lesson of the live note; null when it is not live. */
  async liveMedia(slug: string): Promise<LiveWatchMedia | null> {
    const live = await this.topics.live(slug);
    if (!live || !live.version.signOff) return null;
    return { version: live.version.version, media: watchMediaIn(live.document.blocks) };
  }
}
