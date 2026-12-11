import { Module } from '@nestjs/common';
import { AiProbeController } from './http/ai-probe.controller';
import { AiService } from './service/ai.service';
import { GroundedAnswerService } from './service/grounded-answer.service';
import { AiProbeService } from './service/probe.service';

/**
 * Owns Rx's model calls (canon 01: drafting, review, explanation). No tables. Other contexts call its services; its
 * one route is the admins' probe. The AI port is provided by the composition root (app.module) from the env.
 */
@Module({ controllers: [AiProbeController], providers: [AiService, GroundedAnswerService, AiProbeService], exports: [AiService, GroundedAnswerService] })
export class AiModule {}
