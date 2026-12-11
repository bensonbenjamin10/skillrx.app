import { Module } from '@nestjs/common';
import { ContentModule } from '../content';
import { AdminCardReportsController } from './http/admin-card-reports.controller';
import { LearningController } from './http/learning.controller';
import { RecallController } from './http/recall.controller';
import { ATTEMPTS } from './repository/attempts';
import { CARD_REPORTS } from './repository/card-reports';
import { DrizzleCardReports } from './repository/card-reports.repository';
import { CARDS } from './repository/cards';
import { DrizzleCards } from './repository/cards.repository';
import { DrizzleAttempts } from './repository/attempts.repository';
import { POSITIONS } from './repository/positions';
import { DrizzlePositions } from './repository/positions.repository';
import { PROGRESS } from './repository/progress';
import { DrizzleProgress } from './repository/progress.repository';
import { CardsService } from './service/cards.service';
import { LearningService } from './service/learning.service';
import { ProgressService } from './service/progress.service';
import { ReadingPlaceService } from './service/reading-place.service';
import { RecallService } from './service/recall.service';

/** Owns reading positions, answers and finished topics cards and daily recall (R1-07). Reads a topic's answer key through content's service; asks the reading gate (billing's meter, bound by the composition root) before it records progress, and tells the meter how far a doctor reached (ReadingPlaceService). Cards read their material through content's CardMaterialService and the doctor's zone through the DOCTOR_ZONES port. */
@Module({
  imports: [ContentModule],
  controllers: [LearningController, RecallController, AdminCardReportsController],
  providers: [
    LearningService,
    ProgressService,
    ReadingPlaceService,
    CardsService,
    RecallService,
    { provide: CARDS, useClass: DrizzleCards },
    { provide: CARD_REPORTS, useClass: DrizzleCardReports },
    { provide: ATTEMPTS, useClass: DrizzleAttempts },
    { provide: POSITIONS, useClass: DrizzlePositions },
    { provide: PROGRESS, useClass: DrizzleProgress },
  ],
  exports: [ProgressService, ReadingPlaceService, RecallService],
})
export class LearningModule {}
