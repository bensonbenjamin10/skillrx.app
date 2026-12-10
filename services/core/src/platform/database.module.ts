import { Global, Inject, Module, type OnApplicationShutdown } from '@nestjs/common';
import { createDb, type DbHandle } from '@skillrx/db';
import { ENV, type Env } from '../config/env';

export const DB = Symbol('DB');

/** One pool for the process. Only repositories inject DB. */
@Global()
@Module({
  providers: [{ provide: DB, inject: [ENV], useFactory: (env: Env): DbHandle => createDb(env.DATABASE_URL) }],
  exports: [DB],
})
export class DatabaseModule implements OnApplicationShutdown {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}
  async onApplicationShutdown(): Promise<void> {
    await this.handle.close();
  }
}
