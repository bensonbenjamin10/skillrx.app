import { Module } from '@nestjs/common';
import { HealthController } from './http/health.controller';
import { DATABASE_PROBE } from './repository/database-probe';
import { DrizzleDatabaseProbe } from './repository/database-probe.repository';
import { HealthService } from './service/health.service';

@Module({
  controllers: [HealthController],
  providers: [HealthService, { provide: DATABASE_PROBE, useClass: DrizzleDatabaseProbe }],
})
export class OpsModule {}
