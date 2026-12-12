import { Module } from '@nestjs/common';
import { CurriculumModule } from '../curriculum';
import { AdminCatalogueController } from './http/admin-catalogue.controller';
import { AdminMediaController } from './http/admin-media.controller';
import { MediaFilesController } from './http/media-files.controller';
import { MediaPassController } from './http/media-pass.controller';
import { MediaVideoController } from './http/media-video.controller';
import { MediaLessonController } from './http/media-lesson.controller';
import { ActiveFilesController } from './http/active-files.controller';
import { AdminTopicsController } from './http/admin-topics.controller';
import { ReaderController } from './http/reader.controller';
import { CATALOGUE } from './repository/catalogue';
import { MEDIA } from './repository/media';
import { DrizzleMedia } from './repository/media.repository';
import { DrizzleCatalogue } from './repository/catalogue.repository';
import { TOPICS } from './repository/topics';
import { DrizzleTopics } from './repository/topics.repository';
import { AnswerKeyService } from './service/answer-key.service';
import { CardMaterialService } from './service/card-material.service';
import { BooksService } from './service/catalogue.service';
import { DraftsService } from './service/drafts.service';
import { MediaService } from './service/media.service';
import { VideoService } from './service/video.service';
import { ActiveLessonService } from './service/active-lesson.service';
import { PublishingService } from './service/publishing.service';
import { ReaderService } from './service/reader.service';
import { TopicMapService } from './service/topic-map.service';
import { DOCUMENT_SCHEMA, documentSchemaFor } from './service/rules';

/** Owns topic notes: books and chapters, versions with provenance and sign-off, questions and cards, and the media library. */
@Module({
  imports: [CurriculumModule],
  controllers: [ReaderController, AdminCatalogueController, AdminTopicsController, AdminMediaController, MediaFilesController, MediaPassController, MediaVideoController, MediaLessonController, ActiveFilesController],
  providers: [
    ReaderService,
    AnswerKeyService,
    CardMaterialService,
    TopicMapService,
    DraftsService,
    PublishingService,
    BooksService,
    MediaService,
    VideoService,
    ActiveLessonService,
    { provide: TOPICS, useClass: DrizzleTopics },
    { provide: CATALOGUE, useClass: DrizzleCatalogue },
    { provide: MEDIA, useClass: DrizzleMedia },
    { provide: DOCUMENT_SCHEMA, useFactory: () => documentSchemaFor() },
  ],
  exports: [AnswerKeyService, CardMaterialService, TopicMapService],
})
export class ContentModule {}
