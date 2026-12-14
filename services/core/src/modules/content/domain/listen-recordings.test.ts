import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { TopicDocument } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { chunkSentences, plannedRecordings, recordingKey } from './listen-recordings';
import { buildListenScript } from './listen-script';

const hash = (s: string) => createHash('sha256').update(s).digest('hex');
const aki = (): TopicDocument => TopicDocument.parse(JSON.parse(readFileSync(new URL('../../../../../../content/medicine/acute-kidney-injury.json', import.meta.url), 'utf8')));

describe('plannedRecordings: what a voice records for a note', () => {
  const doc = aki();
  const script = buildListenScript(doc, { hash });
  const rows = plannedRecordings(script, 'dev:silence:1', hash);

  it('the phrases first, then every distinct section variant in note order, then each question; each once', () => {
    const variants = script.sections.flatMap((s) => s.variants);
    expect(rows.map((r) => r.kind)).toEqual(['phrases', ...variants.map(() => 'section'), ...script.questions.map(() => 'question')]);
    expect(new Set(rows.map((r) => r.key)).size).toBe(rows.length);
    expect(rows[1]!.key).toBe(recordingKey(hash, 'section', variants[0]!.hash, 'dev:silence:1'));
    // A section's input is its sentences and our lines, in order: checks and media are not recorded.
    const first = variants[0]!.items.filter((i) => i.kind === 'sentence' || i.kind === 'line');
    expect(rows[1]!.input.sentences).toEqual(first.map((i) => ({ id: (i as { id: string }).id, spoken: (i as { spoken: string }).spoken })));
    expect(rows[1]!.inputChars).toBe(first.reduce((n, i) => n + (i as { spoken: string }).spoken.length, 0));
    // A question's file is its named segments: the stem, a confirm per option, a wrong line per wrong option.
    const q = rows.find((r) => r.kind === 'question')!;
    expect(q.input.sentences[0]!.id).toBe('stem');
  });

  it('keys follow the words and the voice: another voice key is another file; a republish with one changed section changes one key', () => {
    expect(plannedRecordings(script, 'google:en-IN-Neural2-B:1.0', hash).map((r) => r.key).some((k) => rows.some((r) => r.key === k))).toBe(false);
    const edited = structuredClone(doc);
    // A text block of the first section, which every depth hears alike (one variant).
    const block = edited.blocks.find((b) => b.type === 'text' && !b.segments)!;
    if (block.type !== 'text') throw new Error('a text block');
    block.content = [{ text: 'A sentence that was not there before. It changes this section only.' }];
    const after = plannedRecordings(buildListenScript(edited, { hash }), 'dev:silence:1', hash);
    const changed = after.filter((r) => !rows.some((x) => x.key === r.key));
    expect(changed.map((r) => r.kind)).toEqual(['section']);
  });
});

describe('chunkSentences: a voice call is whole sentences under its limits', () => {
  const s = (id: string, n: number, ch = 'a') => ({ id, spoken: ch.repeat(n) });

  it('cuts only between sentences, by characters and by UTF-8 bytes', () => {
    expect(chunkSentences([s('1', 40), s('2', 40), s('3', 40)], { chars: 100, bytes: 1000 }).map((c) => c.map((x) => x.id))).toEqual([['1', '2'], ['3']]);
    // "é" is two bytes: 30 of them are 60 bytes.
    expect(chunkSentences([s('1', 30, 'é'), s('2', 30, 'é')], { chars: 1000, bytes: 100 }).map((c) => c.length)).toEqual([1, 1]);
  });

  it('a sentence over the limit goes alone (the voice may refuse it); nothing in, nothing out', () => {
    expect(chunkSentences([s('1', 10), s('2', 500), s('3', 10)], { chars: 100, bytes: 1000 }).map((c) => c.map((x) => x.id))).toEqual([['1'], ['2'], ['3']]);
    expect(chunkSentences([], { chars: 100, bytes: 100 })).toEqual([]);
  });

  it('measures bytes the voice’s way when it says how (an escaped, marked sentence costs more than its text)', () => {
    // Each 10-character sentence costs 40 bytes in this voice's request: two fit in 100 bytes, not three.
    const cut = chunkSentences([s('1', 10), s('2', 10), s('3', 10)], { chars: 1000, bytes: 100 }, (spoken) => spoken.length * 4);
    expect(cut.map((c) => c.map((x) => x.id))).toEqual([['1', '2'], ['3']]);
  });
});
