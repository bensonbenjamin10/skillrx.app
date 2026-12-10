import { type DynamicModule, Module } from '@nestjs/common';
import { verificationProvider } from './adapters/verification.provider';
import { ENV, type Env } from './config/env';
import { IdentityModule } from './modules/identity';
import { OpsModule } from './modules/ops';
import { DatabaseModule } from './platform/database.module';

/** The composition root: every context module, and the env every provider reads. */
@Module({})
export class AppModule {
  static forRoot(env: Env): DynamicModule {
    return {
      module: AppModule,
      global: true,
      imports: [DatabaseModule, OpsModule, IdentityModule],
      providers: [{ provide: ENV, useValue: env }, verificationProvider],
      exports: [ENV, verificationProvider],
    };
  }
}
