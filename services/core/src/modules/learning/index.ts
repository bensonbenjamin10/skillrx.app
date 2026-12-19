// The learning context's public entry. Other contexts import only from here.
export { LearningModule } from './learning.module';
export { ProgressService, type FinishedTopic } from './service/progress.service';
export { StudyActivityService } from './service/study-activity.service';
export { ReadingPlaceService } from './service/reading-place.service';
export { ShelfService, type ShelfNote } from './service/shelf.service';
export { RecallService } from './service/recall.service';
export { ListeningTodayService } from './service/listening-today.service';
// Account deletion: this context's part of an erasure, bound into DOCTOR_ERASERS in app.module (platform/erasure.ts).
export { LearningEraser } from './repository/eraser.repository';
