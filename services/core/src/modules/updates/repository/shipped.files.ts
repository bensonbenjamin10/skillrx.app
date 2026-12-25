import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { UpdateDocument } from '@skillrx/contracts';
import { log } from '../../../platform/log';
import type { ShippedUpdates } from './shipped';

const ROOT = fileURLToPath(new URL('../../../../../../content/updates', import.meta.url));

/** Read from the build's own folder. `pnpm content:validate` keeps a file that is no update out of a merge. */
export class FileShippedUpdates implements ShippedUpdates {
  constructor(private readonly root: string = ROOT) {}

  async all(): Promise<UpdateDocument[]> {
    const names = (await readdir(this.root)).filter((n) => n.endsWith('.json')).sort();
    const read = await Promise.all(names.map(async (n) => UpdateDocument.safeParse(JSON.parse(await readFile(join(this.root, n), 'utf8')))));
    return read.flatMap((r, i) => {
      if (r.success) return [r.data];
      log.error('UPDATE_SHIPPED_UNREADABLE', `content/updates/${names[i]}`);
      return [];
    });
  }
}
