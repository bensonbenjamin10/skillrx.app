import { Module } from '@nestjs/common';
import { AiService } from './service/ai.service';
import { GroundedAnswerService } from './service/grounded-answer.service';

/**
 * Owns Rx's model calls (canon 01: drafting, review, explanation). No tables and no routes yet: other contexts call its
 * services. The AI port is provided by the composition root (app.module), which picks the adapter from the env.
 */
@Module({ providers: [AiService, GroundedAnswerService], exports: [AiService, GroundedAnswerService] })
export class AiModule {}
