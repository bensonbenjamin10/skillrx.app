import { z } from 'zod';
import { Slug } from './content-blocks';
import { UpdateBlock, UpdateDocument } from './update-doc';
import { FilmLayer } from './update-film';

/**
 * A person's correction of an update that is live, kept in the repository (`content/updates/<slug>.correction.json`,
 * ADR-0041 §9): only what changes, over the one version it was written for. It waits for a doctor's sign-off like any draft.
 */
export const UpdateCorrection = z
  .object({
    slug: Slug,
    /** The hash of the live version it corrects; over any other it does nothing. */
    corrects: z.string().regex(/^[0-9a-f]{64}$/),
    /** What was wrong, for whoever reads the file. */
    why: z.string().trim().min(10).max(600),
    title: z.string().optional(),
    summary: z.string().optional(),
    change: z.string().optional(),
    /** Parts to put in the place of those with their ids. */
    blocks: z.array(UpdateBlock).max(30).default([]),
    /** Film scenes by their place, from 1. `layers` are the whole new picture, `replace` only those layers of it. */
    scenes: z
      .array(z.object({ scene: z.number().int().min(1).max(6), title: z.string().optional(), line: z.string().optional(), say: z.string().optional(), layers: z.array(FilmLayer).optional(), replace: z.array(FilmLayer).optional() }).strict())
      .max(6)
      .default([]),
  })
  .strict();
export type UpdateCorrection = z.infer<typeof UpdateCorrection>;

const given = <T extends object>(o: T): Partial<T> => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as Partial<T>;

/** The update with the correction over it, or null: a part it names is not there, or the whole is no longer an update. */
export function correctUpdate(d: UpdateDocument, c: UpdateCorrection): UpdateDocument | null {
  const { title, summary, change } = c;
  const scenes = d.film?.scenes.slice() ?? [];
  for (const { scene, layers, replace = [], ...words } of c.scenes) {
    const was = scenes[scene - 1];
    if (!was || replace.some((r) => !was.layers.some((l) => l.id === r.id))) return null;
    scenes[scene - 1] = { ...was, ...given(words), layers: layers ?? was.layers.map((l) => replace.find((r) => r.id === l.id) ?? l) };
  }
  if (c.blocks.some((b) => !d.blocks.some((x) => x.id === b.id))) return null;
  const next = UpdateDocument.safeParse({
    ...d,
    ...given({ title, summary, change }),
    ...(d.film ? { film: { ...d.film, scenes } } : {}),
    blocks: d.blocks.map((b) => c.blocks.find((x) => x.id === b.id) ?? b),
  });
  return next.success ? next.data : null;
}
