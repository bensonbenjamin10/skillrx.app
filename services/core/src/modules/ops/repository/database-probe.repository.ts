import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { DatabaseProbe } from './database-probe';

const TIMEOUT_MS = 2000;

@Injectable()
export class DrizzleDatabaseProbe implements DatabaseProbe {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async ping(): Promise<boolean> {
    let timer: NodeJS.Timeout | undefined;
    const timeout = new Promise<boolean>((resolve) => { timer = setTimeout(() => resolve(false), TIMEOUT_MS); });
    try {
      return await Promise.race([this.handle.db.execute(sql`select 1`).then(() => true, () => false), timeout]);
    } finally {
      clearTimeout(timer);
    }
  }
}
