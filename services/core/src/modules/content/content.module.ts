import { Module } from '@nestjs/common';
import { CurriculumModule } from '../curriculum';
import { AdminCatalogueController } from './http/admin-catalogue.controller';
import { AdminTopicsController } from './http/admin-topics.controller';
import { ReaderController } from './http/reader.controller';
import { CATALOGUE } from './repository/catalogue';
import { DrizzleCatalogue } from './repository/catalogue.repository';
import { TOPICS } from './repository/topics';
import { DrizzleTopics } from './repository/topics.repository';
import { BooksService } from './service/catalogue.service';
import { DraftsService } from './service/drafts.service';
import { PublishingService } from './service/publishing.service';
import { ReaderService } from './service/reader.service';

/** Owns topic notes: books and chapters, versions with provenance and sign-off, questions and cards. */
@Module({
  imports: [CurriculumModule],
  controllers: [ReaderController, AdminCatalogueController, AdminTopicsController],
  providers: [
    ReaderService,
    DraftsService,
    PublishingService,
    BooksService,
    { provide: TOPICS, useClass: DrizzleTopics },
    { provide: CATALOGUE, useClass: DrizzleCatalogue },
  ],
})
export class ContentModule {}
