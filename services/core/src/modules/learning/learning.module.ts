import { Module } from '@nestjs/common';
import { ContentModule } from '../content';
import { LearningController } from './http/learning.controller';
import { ATTEMPTS } from './repository/attempts';
import { DrizzleAttempts } from './repository/attempts.repository';
import { POSITIONS } from './repository/positions';
import { DrizzlePositions } from './repository/positions.repository';
import { LearningService } from './service/learning.service';

/** Owns reading positions and answers (and, from R1-07, cards). Reads a topic's answer key through content's service. */
@Module({
  imports: [ContentModule],
  controllers: [LearningController],
  providers: [LearningService, { provide: ATTEMPTS, useClass: DrizzleAttempts }, { provide: POSITIONS, useClass: DrizzlePositions }],
})
export class LearningModule {}
