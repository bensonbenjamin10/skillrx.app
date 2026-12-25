// The updates context's public entry. Other contexts import only from here.
export { UpdatesModule } from './updates.module';
export { UpdatesEraser } from './repository/eraser.repository';
export { UpdatesEngineService } from './service/engine.service';
export { UpdatesQuestionsService } from './service/questions.service';
export { UpdatesReviewService } from './service/review.service';
// The engine's sources, implemented by adapters/news and wired in app.module.
export { NEWS_FEEDS, type NewsFeeds, ORIGINALS, type Originals } from './service/ports';
export type { FoundItem } from './domain/model';
