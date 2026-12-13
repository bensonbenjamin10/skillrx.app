import { Inject, Injectable } from '@nestjs/common';
import { sectionAt, sectionTitle } from '@skillrx/contracts';
import { TOPICS, type SavedAsk, type Topics } from '../repository/topics';

export type { SavedAsk };

/** The longest title a saved item carries: a question's stem is cut here, on a word, with an ellipsis. */
export const SAVED_TITLE_MAX = 300;

/** What a save pins: the section or question it is about, its words, and the live note it was read in. */
export interface SavedAnchor {
  /** A section: its level-1 heading's block id ('' for the note's opening). A question: its id. */
  anchorId: string;
  title: string;
  topicTitle: string;
  version: number;
}

/** `none`: the note is not live. `absent`: the live note has no such block or question. */
export type AnchorAnswer = { kind: 'found'; anchor: SavedAnchor } | { kind: 'none' } | { kind: 'absent' };

/** A saved thing as the live note has it today; `title` null: the live note no longer has it. */
export interface SavedNow extends SavedAsk {
  topicTitle: string;
  title: string | null;
}

/** Spans (or a plain string) as one line of text, cut to the title's length on a word. */
export function titleOf(words: unknown): string {
  const text = (typeof words === 'string' ? words : Array.isArray(words) ? words.map((s: { text?: unknown }) => (typeof s?.text === 'string' ? s.text : '')).join('') : '')
    .replace(/\s+/g, ' ')
    .trim();
  // Counted and cut in characters, as the database counts them, never through the middle of one (an emoji is two code units).
  const chars = Array.from(text);
  if (chars.length <= SAVED_TITLE_MAX) return text;
  const cut = chars.slice(0, SAVED_TITLE_MAX - 1).join('');
  const word = cut.lastIndexOf(' ');
  return `${(word > cut.length / 2 ? cut.slice(0, word) : cut).trimEnd()}…`;
}

/**
 * What the learning context may know of live notes to keep a doctor's saved sections and questions (R1-22): where a
 * save lands, and whether a saved thing is still in the note. Titles and stems only: no note text crosses this seam,
 * so nothing here is reading and the meter is not asked. Never a draft.
 */
@Injectable()
export class SavedReadService {
  constructor(@Inject(TOPICS) private readonly topics: Topics) {}

  /**
   * For a save: the section that holds `block` (any block of the live note), or the question `questionId`. No depth
   * check: a save keeps a title, not the block, and the app only offers what the doctor has on screen.
   */
  async anchorFor(slug: string, at: { block: string } | { questionId: string }): Promise<AnchorAnswer> {
    const live = await this.topics.live(slug);
    if (!live || !live.version.signOff) return { kind: 'none' };
    const d = live.document;
    const pinned = (anchorId: string, title: string): AnchorAnswer => ({
      kind: 'found',
      anchor: { anchorId, title: titleOf(title) || titleOf(d.topic.title), topicTitle: d.topic.title, version: live.version.version },
    });
    if ('block' in at) {
      const section = sectionAt(d.blocks, at.block, d.topic.title);
      return section ? pinned(section.id, section.title) : { kind: 'absent' };
    }
    const q = d.questions.find((x) => x.id === at.questionId);
    return q ? pinned(q.id, titleOf(q.stem)) : { kind: 'absent' };
  }

  /** For the saved list, one query: each saved thing of a live note, with its title or stem now. A note that is not live is left out. */
  async savedFacts(asks: ReadonlyArray<SavedAsk>): Promise<SavedNow[]> {
    const facts = await this.topics.savedFacts(asks);
    return facts.map(({ found, ...f }) => {
      if (found === null) return { ...f, title: null };
      const title = f.kind === 'section' && f.anchorId !== '' ? sectionTitle(titleOf(found)) : titleOf(found);
      return { ...f, title: title || f.topicTitle };
    });
  }
}
