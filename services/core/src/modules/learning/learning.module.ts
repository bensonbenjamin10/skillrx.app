import { Module } from '@nestjs/common';
import { ContentModule } from '../content';
import { LearningController } from './http/learning.controller';
import { ATTEMPTS } from './repository/attempts';
import { DrizzleAttempts } from './repository/attempts.repository';
import { POSITIONS } from './repository/positions';
import { DrizzlePositions } from './repository/positions.repository';
import { PROGRESS } from './repository/progress';
import { DrizzleProgress } from './repository/progress.repository';
import { LearningService } from './service/learning.service';
import { ProgressService } from './service/progress.service';
import { ReadingPlaceService } from './service/reading-place.service';

/** Owns reading positions, answers and finished topics (and, from R1-07, cards). Reads a topic's answer key through content's service; asks the reading gate (billing's meter, bound by the composition root) before it records progress, and tells the meter how far a doctor reached (ReadingPlaceService). */
@Module({
  imports: [ContentModule],
  controllers: [LearningController],
  providers: [
    LearningService,
    ProgressService,
    ReadingPlaceService,
    { provide: ATTEMPTS, useClass: DrizzleAttempts },
    { provide: POSITIONS, useClass: DrizzlePositions },
    { provide: PROGRESS, useClass: DrizzleProgress },
  ],
  exports: [ProgressService, ReadingPlaceService],
})
export class LearningModule {}
