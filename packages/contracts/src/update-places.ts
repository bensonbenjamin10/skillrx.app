import { z } from 'zod';
import { type UpdateBlock, UpdateDocument } from './update-doc';
import type { Scene } from './update-scene';

/**
 * Every place in an update that holds words, each with an address of its own (ADR-0043). A reviewing doctor changes the
 * words at an address, and a correction is shown as the words that stood there and those that stand there now. Parts
 * are named by their id, so an address says the same thing in two versions. No drawing and no quiz key can be changed so.
 */
export const UpdatePlace = z.object({
  /** "summary", "film.3.line", "b4.item.2". */
  at: z.string().min(1).max(120),
  /** Where a doctor finds it: "Film, scene 3". */
  where: z.string(),
  words: z.string(),
  max: z.number().int(),
});
export type UpdatePlace = z.infer<typeof UpdatePlace>;

export interface PlaceFound extends UpdatePlace {
  /** What is read together: a scene's two lines, a row of a table. */
  group: string;
  /** False: said for a screen reader, or kept for the check. */
  shown: boolean;
}
type Setting = PlaceFound & { set: (words: string) => void };

function walk(d: UpdateDocument): Setting[] {
  const out: Setting[] = [];
  const put = <K extends string>(on: { [k in K]?: string | undefined }, key: K, at: string, group: string, where: string, max: number, shown = true) => {
    const words = on[key];
    if (words !== undefined) out.push({ at, group, where, words, max, shown, set: (w) => void ((on as Record<string, string>)[key] = w) });
  };
  const texts = (s: Pick<Scene, 'layers'>, at: string, where: string) =>
    s.layers.forEach((l) => l.shapes.forEach((x, i) => x.kind === 'text' && put(x, 'say', `${at}.${l.id}.${i + 1}`, `${at}.${l.id}.${i + 1}`, where, 28)));
  const drawing = (s: Scene, at: string, where: string) => {
    texts(s, `${at}.drawn`, `${where}, on the picture`);
    put(s, 'alt', `${at}.alt`, `${at}.alt`, `${where}, said for the picture`, 200, false);
  };
  put(d, 'title', 'title', 'title', 'Title', 110);
  put(d, 'summary', 'summary', 'summary', 'Summary on the card', 240);
  put(d, 'change', 'change', 'change', 'What changes for you', 360);
  drawing(d.hero, 'hero', 'Top picture');
  if (d.film) {
    put(d.film, 'alt', 'film.alt', 'film.alt', 'Film, said for the whole of it', 200, false);
    d.film.scenes.forEach((s, i) => {
      const [at, where] = [`film.${i + 1}`, `Film, scene ${i + 1}`];
      put(s, 'title', `${at}.title`, at, `${where}, title`, 34);
      put(s, 'line', `${at}.line`, at, where, 64);
      put(s, 'say', `${at}.say`, `${at}.say`, `${where}, the sentence`, 180);
      texts(s, `${at}.drawn`, `${where}, on the picture`);
    });
  }
  for (const b of d.blocks) part(b, put, drawing);
  for (const n of d.notes) put(n, 'line', `note.${n.slug}`, `note.${n.slug}`, 'Under a note', 120, false);
  for (const c of d.claims) {
    put(c, 'text', `claim.${c.id}.text`, `claim.${c.id}`, 'The fact in this list', 240, false);
    if (c.quote !== null) put(c as { quote: string }, 'quote', `claim.${c.id}.quote`, `claim.${c.id}`, 'The words copied from the original', 600, false);
  }
  return out;
}

type Put = <K extends string>(on: { [k in K]?: string | undefined }, key: K, at: string, group: string, where: string, max: number, shown?: boolean) => void;

function part(b: UpdateBlock, put: Put, drawing: (s: Scene, at: string, where: string) => void): void {
  const at = b.id;
  const each = (list: string[], name: string, where: string, max: number) => list.forEach((_, i) => put(list as unknown as Record<string, string>, String(i), `${at}.${name}.${i + 1}`, `${at}.${name}.${i + 1}`, where, max));
  switch (b.type) {
    case 'heading':
      return put(b, 'text', at, at, 'Heading', 80);
    case 'para':
      return put(b, 'text', at, at, 'Text', 700);
    case 'list':
      return each(b.items, 'item', 'List', 220);
    case 'drawing':
      put(b, 'caption', `${at}.caption`, at, 'Under a drawing', 200);
      return drawing(b.scene, at, 'Drawing');
    case 'animation':
    case 'film':
      if (b.type === 'film') {
        put(b, 'title', `${at}.title`, at, 'Short film, title', 80);
        put(b, 'caption', `${at}.caption`, at, 'Under a short film', 200);
      }
      b.steps.forEach((s, i) => {
        const step = `${at}.step.${i + 1}`;
        put(s, 'title', `${step}.title`, step, `Animation, step ${i + 1}, title`, 60);
        put(s, 'line', `${step}.line`, `${step}.line`, `Animation, step ${i + 1}`, 150);
        s.at.forEach((m) => put(m, 'say', `${step}.${m.layer}`, `${step}.${m.layer}`, `Animation, step ${i + 1}, on the picture`, 28));
      });
      return drawing(b.scene, at, 'Animation');
    case 'table':
      each(b.columns, 'column', 'Table, top row', 40);
      return b.rows.forEach((r, i) => {
        const row = `${at}.row.${i + 1}`;
        put(r, 'label', `${row}.label`, row, `Table, row ${i + 1}, name`, 40);
        r.cells.forEach((_, k) => put(r.cells as unknown as Record<string, string>, String(k), `${row}.cell.${k + 1}`, row, `Table, row ${i + 1}, ${b.columns[k]}`, 120));
      });
    case 'picture':
      put(b, 'caption', `${at}.caption`, at, 'Under a picture', 200);
      return put(b, 'alt', `${at}.alt`, `${at}.alt`, 'Said for a picture', 200, false);
    case 'number':
      put(b, 'value', `${at}.value`, at, 'The number to keep', 14);
      put(b, 'unit', `${at}.unit`, at, 'The number to keep, its unit', 18);
      return put(b, 'line', `${at}.line`, at, 'Under the number to keep', 140);
    case 'chart':
      put(b, 'title', `${at}.title`, at, 'Chart, title', 80);
      put(b, 'unit', `${at}.unit`, at, 'Chart, what it counts', 60);
      return b.bars.forEach((x, i) => {
        const bar = `${at}.bar.${i + 1}`;
        put(x, 'group', `${bar}.group`, bar, `Chart, bar ${i + 1}, group`, 40);
        put(x, 'label', `${bar}.label`, bar, `Chart, bar ${i + 1}, name`, 28);
        // A bar is drawn from its number, so it is as long as it says.
        const drawn = { get shown() { return x.shown; }, set shown(w: string) { x.shown = w; x.value = Number(/\d+(?:[.,]\d+)*/.exec(w)?.[0].replace(/,/g, '') ?? 0); } };
        put(drawn, 'shown', `${bar}.shown`, bar, `Chart, bar ${i + 1}, number`, 18);
      });
    case 'check':
      put(b, 'question', `${at}.question`, at, 'Quick check, question', 240);
      b.options.forEach((_, i) => put(b.options as unknown as Record<string, string>, String(i), `${at}.option.${i + 1}`, i === b.right ? at : `${at}.option.${i + 1}`, `Quick check, answer ${i + 1}${i === b.right ? ' (right)' : ''}`, 90));
      return put(b, 'why', `${at}.why`, `${at}.why`, 'Quick check, why', 240);
  }
}

/** Every place, in reading order. */
export const updatePlaces = (d: UpdateDocument): PlaceFound[] => walk(d).map(({ set: _, ...p }) => p);

/** The update with these words at these places, or what stands in the way, in words a doctor reads. */
export function rewordUpdate(d: UpdateDocument, changes: ReadonlyArray<{ at: string; words: string }>): { ok: true; document: UpdateDocument } | { ok: false; why: string } {
  const next = JSON.parse(JSON.stringify(d)) as UpdateDocument;
  const places = new Map(walk(next).map((p) => [p.at, p]));
  for (const c of changes) {
    const p = places.get(c.at);
    if (!p) return { ok: false, why: 'A line you changed is no longer there. Open the draft again.' };
    const words = c.words.trim();
    if (words.length > p.max) return { ok: false, why: `${p.where}: at most ${p.max} letters. It has ${words.length}.` };
    p.set(words);
  }
  const whole = UpdateDocument.safeParse(next);
  if (whole.success) return { ok: true, document: whole.data };
  // One at a time over the old words, so that what is said names the line.
  for (const c of changes.length > 1 ? changes : []) {
    const alone = rewordUpdate(d, [c]);
    if (!alone.ok) return alone;
  }
  const issue = whole.error.issues[0]!;
  return { ok: false, why: `${places.get(changes[0]!.at)!.where}: ${issue.code === 'too_small' ? 'too short. A few words must stay' : issue.message}.` };
}

/** `was` or `now` is empty where words were only added, or only taken away. */
export const UpdateChange = z.object({ where: z.string(), was: z.string(), now: z.string() });
export type UpdateChange = z.infer<typeof UpdateChange>;
/** More than this many changes is another update, not a corrected one: the doctor's own line then says it all. */
export const CHANGES_MAX = 12;

/** A part of the page: the words at the top, the film, or one block. */
const partOf = (p: PlaceFound): string => (['title', 'summary', 'change', 'hero'].includes(p.at.split('.')[0]!) ? 'head' : p.at.split('.')[0]!);

/**
 * What a doctor who read the old version finds changed on the page. Within a part that kept its shape, place by place.
 * In one that gained or lost a line, a place's number means nothing: what is gone and what is new are told apart.
 */
export function changesBetween(was: UpdateDocument, now: UpdateDocument): UpdateChange[] {
  const parts = (d: UpdateDocument) => {
    const out = new Map<string, PlaceFound[]>();
    for (const p of updatePlaces(d)) if (p.shown) out.set(partOf(p), [...(out.get(partOf(p)) ?? []), p]);
    return out;
  };
  const [old, fresh] = [parts(was), parts(now)];
  const out = [...new Set([...fresh.keys(), ...old.keys()])].flatMap((key): UpdateChange[] => {
    const [a, b] = [old.get(key) ?? [], fresh.get(key) ?? []];
    const [before, after] = [new Set(a.map((p) => p.words)), new Set(b.map((p) => p.words))];
    const moved = a.length === b.length && a.every((p) => after.has(p.words)) && b.every((p) => before.has(p.words));
    if (moved) return [];
    if (a.length === b.length && a.every((p, i) => p.at === b[i]!.at)) return b.flatMap((p, i) => (p.words === a[i]!.words ? [] : [{ where: p.where, was: a[i]!.words, now: p.words }]));
    return [...a.filter((p) => !after.has(p.words)).map((p) => ({ where: p.where, was: p.words, now: '' })), ...b.filter((p) => !before.has(p.words)).map((p) => ({ where: p.where, was: '', now: p.words }))];
  });
  return out.length > CHANGES_MAX ? [] : out;
}
