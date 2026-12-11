import { Module } from '@nestjs/common';
import { ENV, type Env } from '../../config/env';
import { CurriculumModule } from '../curriculum';
import { AdminCatalogueController } from './http/admin-catalogue.controller';
import { AdminTopicsController } from './http/admin-topics.controller';
import { ReaderController } from './http/reader.controller';
import { CATALOGUE } from './repository/catalogue';
import { DrizzleCatalogue } from './repository/catalogue.repository';
import { TOPICS } from './repository/topics';
import { DrizzleTopics } from './repository/topics.repository';
import { AnswerKeyService } from './service/answer-key.service';
import { CardMaterialService } from './service/card-material.service';
import { BooksService } from './service/catalogue.service';
import { DraftsService } from './service/drafts.service';
import { PublishingService } from './service/publishing.service';
import { ReaderService } from './service/reader.service';
import { TopicMapService } from './service/topic-map.service';
import { DOCUMENT_SCHEMA, documentSchemaFor } from './service/rules';

/** Owns topic notes: books and chapters, versions with provenance and sign-off, questions and cards. */
@Module({
  imports: [CurriculumModule],
  controllers: [ReaderController, AdminCatalogueController, AdminTopicsController],
  providers: [
    ReaderService,
    AnswerKeyService,
    CardMaterialService,
    TopicMapService,
    DraftsService,
    PublishingService,
    BooksService,
    { provide: TOPICS, useClass: DrizzleTopics },
    { provide: CATALOGUE, useClass: DrizzleCatalogue },
    { provide: DOCUMENT_SCHEMA, useFactory: (env: Env) => documentSchemaFor(env), inject: [ENV] },
  ],
  exports: [AnswerKeyService, CardMaterialService, TopicMapService],
})
export class ContentModule {}
