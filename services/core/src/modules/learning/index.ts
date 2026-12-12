// The learning context's public entry. Other contexts import only from here.
export { LearningModule } from './learning.module';
export { ProgressService, type FinishedTopic } from './service/progress.service';
export { ReadingPlaceService } from './service/reading-place.service';
export { ShelfService, type ShelfNote } from './service/shelf.service';
export { RecallService } from './service/recall.service';
