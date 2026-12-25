import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { UpdateCorrection, UpdateDocument } from '@skillrx/contracts';
import type { z } from 'zod';
import { log } from '../../../platform/log';
import type { ShippedUpdates } from './shipped';

const ROOT = fileURLToPath(new URL('../../../../../../content/updates', import.meta.url));

const CORRECTION = '.correction.json';

/** Read from the build's own folder. `pnpm content:validate` keeps a file that is no update out of a merge. */
export class FileShippedUpdates implements ShippedUpdates {
  constructor(private readonly root: string = ROOT) {}

  all(): Promise<UpdateDocument[]> {
    return this.files(UpdateDocument, (n) => !n.endsWith(CORRECTION));
  }

  corrections(): Promise<UpdateCorrection[]> {
    return this.files(UpdateCorrection, (n) => n.endsWith(CORRECTION));
  }

  private async files<T>(schema: z.ZodType<T>, mine: (name: string) => boolean): Promise<T[]> {
    const found = await readdir(this.root).catch((): string[] => {
      log.error('UPDATE_SHIPPED_MISSING', 'content/updates is not in this build');
      return [];
    });
    const names = found.filter((n) => n.endsWith('.json') && mine(n)).sort();
    return (await Promise.all(names.map((n) => this.read(n, schema)))).flatMap((d) => (d ? [d] : []));
  }

  /** One bad file never hides the others. */
  private async read<T>(name: string, schema: z.ZodType<T>): Promise<T | null> {
    try {
      return schema.parse(JSON.parse(await readFile(join(this.root, name), 'utf8')));
    } catch (e) {
      log.error('UPDATE_SHIPPED_UNREADABLE', `content/updates/${name}`, { error: e instanceof Error ? e.name : 'unknown' });
      return null;
    }
  }
}
