import { createHash } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { type ListenScriptResponse, type SegmentId, type TopicDocument, videoPins } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { canonicalJson } from '../domain/document';
import { depthIn } from '../domain/grounding-places';
import { LISTEN_LEXICON_DATA } from '../domain/listen-lexicon';
import { buildListenScript, LISTEN_RECORDING_VERSION, LISTEN_RULES_VERSION, type ListenScript, rxSaid, variantAt } from '../domain/listen-script';
import { MEDIA, type MediaLibrary } from '../repository/media';
import { TOPICS, type Topics } from '../repository/topics';

export const sha256 = (s: string | Uint8Array): string => createHash('sha256').update(s).digest('hex');
/** The lexicon's own hash: part of a script's version, never of a recording's key (v2 H3). */
export const LISTEN_LEXICON_HASH = sha256(canonicalJson(LISTEN_LEXICON_DATA));
/**
 * What a stored script was built with, compared in this order (review H1): a live note's script is rebuilt when the
 * running code's stamp is newer, never when it is older, so two replicas in a rolling deploy never flip-flop.
 */
export const LISTEN_BUILD_STAMP = { rulesVersion: LISTEN_RULES_VERSION, recordingVersion: LISTEN_RECORDING_VERSION, lexiconVersion: LISTEN_LEXICON_DATA.version } as const;
export type ListenBuildStamp = { rulesVersion: number; recordingVersion: number; lexiconVersion: number };

/**
 * Listen mode's script of a live note (R1-25 P1), for the admin's check before any voice costs money (the connector's
 * `listen_script`). Built from the live version on every read: nothing stored, no voice called. The recorder (P2a)
 * builds the same script with `build`.
 */
@Injectable()
export class ListenScriptService {
  constructor(
    @Inject(TOPICS) private readonly topics: Topics,
    @Inject(MEDIA) private readonly media: MediaLibrary,
  ) {}

  /** The whole script of a document, with its pinned videos' hosts (whether a video's sound can play alone). The recorder builds with this too. */
  async build(doc: TopicDocument): Promise<ListenScript> {
    const pins = [...new Set(videoPins(doc.blocks).map((v) => v.sha256))];
    const hosts = new Map((pins.length ? await this.media.heldVideos(pins) : []).map((h) => [h.sha256, h.provider] as const));
    return buildListenScript(doc, { hash: sha256, videoHost: (sha) => hosts.get(sha) });
  }

  async script(slug: string, segment: SegmentId | undefined): Promise<ListenScriptResponse> {
    const live = await this.topics.live(slug);
    if (!live || !live.version.signOff) throw new AppError('NOT_FOUND', 'This note is not live.');
    const doc = live.document;
    const script = await this.build(doc);
    const depth = depthIn(doc.topic.segments, segment ?? null) as SegmentId | null;
    return {
      slug: live.slug,
      title: doc.topic.title,
      version: live.version.version,
      rulesVersion: script.rulesVersion,
      recordingVersion: script.recordingVersion,
      lexiconHash: LISTEN_LEXICON_HASH,
      depth,
      served: doc.topic.segments.map((s) => s.segment),
      sections: script.sections.map((s) => {
        const v = variantAt(s, depth);
        return { id: s.id, title: s.title, hash: v.hash, depths: v.depths as Array<SegmentId | null>, variants: s.variants.length, chars: v.chars, items: v.items };
      }),
      questions: script.questions,
      phrases: script.phrases,
      chars: script.chars,
      rxSaid: rxSaid(doc, script),
    };
  }
}
