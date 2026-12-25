import { Module } from '@nestjs/common';
import { AiModule } from '../ai';
import { CurriculumModule } from '../curriculum';
import { AdminSearchController } from './http/admin-search.controller';
import { AdminListenController } from './http/admin-listen.controller';
import { ListenScriptService } from './service/listen-script.service';
import { ListenRecorder } from './service/listen-recorder.service';
import { SpokenService } from './service/spoken.service';
import { ListenService } from './service/listen.service';
import { ListenOutlineService } from './service/listen-outline.service';
import { BucketCheckService } from './service/bucket-check.service';
import { ListenController } from './http/listen.controller';
import { SpokenFilesController } from './http/spoken-files.controller';
import { ListenFilesController } from './http/listen-files.controller';
import { LISTEN_STORE } from './repository/listen';
import { DrizzleListenStore } from './repository/listen.repository';
import { AdminCatalogueController } from './http/admin-catalogue.controller';
import { AdminContentsController } from './http/admin-contents.controller';
import { AdminMediaController } from './http/admin-media.controller';
import { MediaFilesController } from './http/media-files.controller';
import { MediaPassController } from './http/media-pass.controller';
import { MediaVideoController } from './http/media-video.controller';
import { AdminTopicsController } from './http/admin-topics.controller';
import { AdminPackController } from './http/admin-pack.controller';
import { ReaderController } from './http/reader.controller';
import { CATALOGUE } from './repository/catalogue';
import { BOOK_CONTENTS } from './repository/contents';
import { DrizzleBookContents } from './repository/contents.repository';
import { MEDIA } from './repository/media';
import { DrizzleMedia } from './repository/media.repository';
import { DrizzleCatalogue } from './repository/catalogue.repository';
import { SEARCH_INDEX } from './repository/search-index';
import { DrizzleSearchIndex } from './repository/search-index.repository';
import { TOPICS } from './repository/topics';
import { DrizzleTopics } from './repository/topics.repository';
import { AnswerKeyService } from './service/answer-key.service';
import { CardMaterialService } from './service/card-material.service';
import { BooksService } from './service/catalogue.service';
import { ContentsImportService } from './service/contents-import.service';
import { REVIEWED, reviewedContents } from './service/reviewed-contents';
import { CONTENT_PACK } from './repository/pack';
import { FileContentPack } from './repository/pack.files';
import { hashDocument } from './service/hash';
import { PackService } from './service/pack.service';
import { DraftsService } from './service/drafts.service';
import { MediaService } from './service/media.service';
import { VideoService } from './service/video.service';
import { PublishingService } from './service/publishing.service';
import { ReaderService } from './service/reader.service';
import { TopicMapService } from './service/topic-map.service';
import { VersionSummaryFill } from './service/version-summary-fill.service';
import { SearchIndexer } from './service/search-indexer.service';
import { SearchIndexService } from './service/search-index.service';
import { SearchProbeService } from './service/search-probe.service';
import { SearchReadService } from './service/search-read.service';
import { GroundingReadService } from './service/grounding-read.service';
import { PlaceReadService } from './service/place-read.service';
import { SavedReadService } from './service/saved-read.service';
import { WatchMediaReadService } from './service/watch-media-read.service';
import { SEARCH_READS } from './repository/search-reads';
import { DrizzleSearchReads } from './repository/search-reads.repository';
import { DOCUMENT_SCHEMA, documentSchemaFor } from './service/rules';
import { ConceptsService } from './service/concepts.service';
import { ConceptReadService } from './service/concept-read.service';
import { ConceptPlacesService } from './service/concept-places.service';
import { ConceptsController } from './http/concepts.controller';
import { CONCEPTS } from './repository/concepts';
import { DrizzleConcepts } from './repository/concepts.repository';

/** Owns topic notes: books and chapters, versions with provenance and sign-off, questions and cards, the media library, and the search index of live notes (ADR-0014; vectors through ai's EmbeddingService), and Listen mode (R1-25): its script, and its recordings by an in-process recorder behind the VOICES port (ADR-0028). */
@Module({
  imports: [CurriculumModule, AiModule],
  controllers: [ReaderController, AdminCatalogueController, AdminContentsController, AdminTopicsController, AdminPackController, AdminMediaController, MediaFilesController, MediaPassController, MediaVideoController, AdminSearchController, ConceptsController, AdminListenController, ListenController, ListenFilesController, SpokenFilesController],
  providers: [
    ReaderService,
    AnswerKeyService,
    CardMaterialService,
    TopicMapService,
    VersionSummaryFill,
    DraftsService,
    PackService,
    PublishingService,
    BooksService,
    ContentsImportService,
    MediaService,
    VideoService,
    SearchIndexer,
    SearchIndexService,
    SearchReadService,
    SearchProbeService,
    GroundingReadService,
    SavedReadService,
    WatchMediaReadService,
    PlaceReadService,
    ConceptsService,
    ConceptPlacesService,
    ConceptReadService,
    ListenScriptService,
    ListenRecorder,
    ListenService,
    SpokenService,
    ListenOutlineService,
    BucketCheckService,
    { provide: LISTEN_STORE, useClass: DrizzleListenStore },
    { provide: CONCEPTS, useClass: DrizzleConcepts },
    { provide: SEARCH_READS, useClass: DrizzleSearchReads },
    { provide: TOPICS, useClass: DrizzleTopics },
    { provide: SEARCH_INDEX, useClass: DrizzleSearchIndex },
    { provide: CATALOGUE, useClass: DrizzleCatalogue },
    { provide: BOOK_CONTENTS, useClass: DrizzleBookContents },
    { provide: REVIEWED, useFactory: reviewedContents },
    { provide: CONTENT_PACK, useFactory: () => new FileContentPack(hashDocument) },
    { provide: MEDIA, useClass: DrizzleMedia },
    { provide: DOCUMENT_SCHEMA, useFactory: () => documentSchemaFor() },
  ],
  exports: [MediaService, SpokenService, ListenOutlineService, ConceptReadService, AnswerKeyService, CardMaterialService, TopicMapService, SearchReadService, GroundingReadService, SavedReadService, PlaceReadService, WatchMediaReadService],
})
export class ContentModule {}
