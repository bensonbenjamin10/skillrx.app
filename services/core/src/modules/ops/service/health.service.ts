import { Inject, Injectable } from '@nestjs/common';
import type { HealthResponse } from '@skillrx/contracts';
import { ENV, type Env } from '../../../config/env';
import { log } from '../../../platform/log';
import { DATABASE_PROBE, type DatabaseProbe } from '../repository/database-probe';

@Injectable()
export class HealthService {
  constructor(
    @Inject(DATABASE_PROBE) private readonly probe: DatabaseProbe,
    @Inject(ENV) private readonly env: Pick<Env, 'RAILWAY_GIT_COMMIT_SHA'>,
  ) {}

  /** Degraded, not failed, when the database is down: the process is alive and says what is wrong. */
  async check(): Promise<HealthResponse> {
    const up = await this.probe.ping();
    if (!up) log.warn('DB_UNREACHABLE', 'health check could not reach the database');
    return {
      status: up ? 'ok' : 'degraded',
      database: up ? 'up' : 'down',
      version: this.env.RAILWAY_GIT_COMMIT_SHA?.slice(0, 7) ?? 'dev',
    };
  }
}
