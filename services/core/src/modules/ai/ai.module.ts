import { Module } from '@nestjs/common';
import { AiProbeController } from './http/ai-probe.controller';
import { AiService } from './service/ai.service';
import { EmbeddingService } from './service/embedding.service';
import { GroundedAnswerService } from './service/grounded-answer.service';
import { GroundedAskService } from './service/grounded-ask.service';
import { AiProbeService } from './service/probe.service';

/**
 * Owns Rx's model calls (canon 01: drafting, review, explanation). No tables. Other contexts call its services; its
 * one route is the admins' probe. The AI port is provided by the composition root (app.module) from the env.
 */
@Module({ controllers: [AiProbeController], providers: [AiService, GroundedAnswerService, GroundedAskService, EmbeddingService, AiProbeService], exports: [AiService, GroundedAnswerService, GroundedAskService, EmbeddingService] })
export class AiModule {}
