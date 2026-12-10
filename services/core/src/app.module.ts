import { type DynamicModule, Module } from '@nestjs/common';
import { ENV, type Env } from './config/env';
import { OpsModule } from './modules/ops';
import { DatabaseModule } from './platform/database.module';

/** The composition root: every context module, and the env every provider reads. */
@Module({})
export class AppModule {
  static forRoot(env: Env): DynamicModule {
    return {
      module: AppModule,
      global: true,
      imports: [DatabaseModule, OpsModule],
      providers: [{ provide: ENV, useValue: env }],
      exports: [ENV],
    };
  }
}
