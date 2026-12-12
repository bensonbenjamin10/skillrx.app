import { z } from 'zod';

/**
 * An object schema maker, so one set of definitions yields both modes. Authoring (import, validate) is strict: an
 * unknown key is a mistake and is refused. Reading (a wire response a learner build parses) strips unknown keys
 * instead, so a field added later never breaks an older build (docs/domains/content.md, "Additive fields"). Both are
 * typed as strict on purpose: the parsed output is the same; only what happens to an unknown key differs.
 */
export type Obj = <S extends z.core.$ZodLooseShape>(shape: S) => z.ZodObject<z.core.util.Writeable<S>, z.core.$strict>;
export const strictObject: Obj = (shape) => z.strictObject(shape);
export const stripObject: Obj = <S extends z.core.$ZodLooseShape>(shape: S) =>
  z.object(shape) as unknown as z.ZodObject<z.core.util.Writeable<S>, z.core.$strict>;
