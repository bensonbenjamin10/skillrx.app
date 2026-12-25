import { Module } from '@nestjs/common';
import { AiModule } from '../ai';
import { ContentModule } from '../content';
import { AdminCardReportsController } from './http/admin-card-reports.controller';
import { AdminRxReportsController } from './http/admin-rx-reports.controller';
import { AskDemoController } from './http/ask-demo.controller';
import { AskRxController } from './http/ask-rx.controller';
import { LearningController } from './http/learning.controller';
import { RecallRxController } from './http/recall-rx.controller';
import { RecallController } from './http/recall.controller';
import { ConceptCardsController } from './http/concept-cards.controller';
import { ATTEMPTS } from './repository/attempts';
import { CARD_REPORTS } from './repository/card-reports';
import { DrizzleCardReports } from './repository/card-reports.repository';
import { CARDS } from './repository/cards';
import { DrizzleCards } from './repository/cards.repository';
import { DrizzleAttempts } from './repository/attempts.repository';
import { LESSON_RUNS } from './repository/lesson-runs';
import { LISTEN_PLACES } from './repository/listen-places';
import { DrizzleListenPlaces } from './repository/listen-places.repository';
import { ListenPlaceService } from './service/listen-place.service';
import { ListeningTodayService } from './service/listening-today.service';
import { DrizzleLessonRuns } from './repository/lesson-runs.repository';
import { POSITIONS } from './repository/positions';
import { DrizzlePositions } from './repository/positions.repository';
import { PROGRESS } from './repository/progress';
import { RECALL_RX } from './repository/recall-rx';
import { DrizzleRecallRx } from './repository/recall-rx.repository';
import { RX_ASKS } from './repository/rx-asks';
import { RX_DEMO } from './repository/rx-demo';
import { DrizzleRxDemo } from './repository/rx-demo.repository';
import { AskDemoScheduler } from './service/ask-demo.scheduler';
import { AskDemoService } from './service/ask-demo.service';
import { WebsiteKeyGuard } from '../../platform/website-key.guard';
import { DrizzleRxAsks } from './repository/rx-asks.repository';
import { AskRxService } from './service/ask-rx.service';
import { DrizzleProgress } from './repository/progress.repository';
import { CardNotesService } from './service/card-notes.service';
import { CardsService } from './service/cards.service';
import { ConceptCardsService } from './service/concept-cards.service';
import { ConceptStateService } from './service/concept-state.service';
import { LearningService } from './service/learning.service';
import { ProgressService } from './service/progress.service';
import { StudyActivityService } from './service/study-activity.service';
import { STUDY_ACTIVITY } from './repository/study-activity';
import { DrizzleStudyActivity } from './repository/study-activity.repository';
import { ReadingPlaceService } from './service/reading-place.service';
import { ShelfService } from './service/shelf.service';
import { RecallRxService } from './service/recall-rx.service';
import { RecallService } from './service/recall.service';
import { HighlightsController } from './http/highlights.controller';
import { InkController } from './http/ink.controller';
import { SectionNotesController } from './http/section-notes.controller';
import { SECTION_NOTES } from './repository/section-notes';
import { DrizzleSectionNotes } from './repository/section-notes.repository';
import { SectionNotesService } from './service/section-notes.service';
import { SectionNotesScheduler } from './service/section-notes.scheduler';
import { SavedLabelsController } from './http/saved-labels.controller';
import { KeptController } from './http/kept.controller';
import { KEPT } from './repository/kept';
import { DrizzleKept } from './repository/kept.repository';
import { KeptService } from './service/kept.service';
import { SavedController } from './http/saved.controller';
import { AdminNoteReportsController } from './http/admin-note-reports.controller';
import { NoteReportsController } from './http/note-reports.controller';
import { NOTE_REPORTS } from './repository/note-reports';
import { DrizzleNoteReports } from './repository/note-reports.repository';
import { NoteReportsService } from './service/note-reports.service';
import { OthersService } from './service/others.service';
import { SearchController } from './http/search.controller';
import { HIGHLIGHTS } from './repository/highlights';
import { DrizzleHighlights } from './repository/highlights.repository';
import { INK } from './repository/ink';
import { DrizzleInk } from './repository/ink.repository';
import { SAVED } from './repository/saved';
import { DrizzleSaved } from './repository/saved.repository';
import { HighlightsService } from './service/highlights.service';
import { InkService } from './service/ink.service';
import { SavedLabelsService } from './service/saved-labels.service';
import { SavedService } from './service/saved.service';
import { SearchService } from './service/search.service';
import { LearningEraser } from './repository/eraser.repository';
import { WatchLaterController } from './http/watch-later.controller';
import { WATCH_LATER } from './repository/watch-later';
import { DrizzleWatchLater } from './repository/watch-later.repository';
import { WatchLaterService } from './service/watch-later.service';

/** Owns reading positions, answers and finished topics cards and daily recall (R1-07), and Rx in recall (R1-26) through the ai context's AiService. Reads a topic's answer key through content's service; asks the reading gate (billing's meter, bound by the composition root) before it records progress, and tells the meter how far a doctor reached (ReadingPlaceService). Cards read their material through content's CardMaterialService, as the doctor's reader shows the note at her depth (CardNotesService, with her segment from the DOCTOR_STUDY port), and the doctor's zone through the DOCTOR_ZONES port. Search (R1-23) reads content's index through its SearchReadService, embeds the query through ai's EmbeddingService, and scopes to the doctor's textbook and depth through the DOCTOR_STUDY port. Ask Rx (R1-21) reads what Rx may answer from through content's GroundingReadService, asks ai's GroundedAskService, and keeps each ask and the day's count in its own rx_asks. Saved (R1-22) keeps a doctor's saved sections and questions and their labels, and reads where a save lands and whether the live note still has it through content's SavedReadService. Highlights (R1-51) keeps a doctor's highlights as places in a note, and asks content's PlaceReadService whether the live note has a place and for a fingerprint of the words there. The website's Ask Rx demo (ADR-0021) answers a visitor's question about one line of one note through the same two services, reading that note alone, and keeps only its day's counts in rx_demo_counts. Watch later (R1-25 P6) keeps a doctor's videos and lessons to come back to, per note, and reads which blocks are videos and lessons through content's WatchMediaReadService. How others answered (R1-271) counts first answers from its own attempts, each kept with a resident's year from the DOCTOR_STUDY port; errors doctors report in a note are its note_reports. Kept (R1-281) counts what a doctor saved, marked and got wrong, by note, for their page. */
@Module({
  imports: [ContentModule, AiModule],
  controllers: [LearningController, RecallController, RecallRxController, AdminCardReportsController, SearchController, AskRxController, AskDemoController, AdminRxReportsController, SavedController, SavedLabelsController, KeptController, HighlightsController, InkController, SectionNotesController, ConceptCardsController, WatchLaterController, NoteReportsController, AdminNoteReportsController],
  providers: [
    LearningService,
    ProgressService,
    ReadingPlaceService,
    ShelfService,
    CardNotesService,
    CardsService,
    ConceptCardsService,
    ConceptStateService,
    RecallService,
    RecallRxService,
    SearchService,
    AskRxService,
    AskDemoService,
    AskDemoScheduler,
    WebsiteKeyGuard,
    SavedService,
    SavedLabelsService,
    KeptService,
    { provide: KEPT, useClass: DrizzleKept },
    HighlightsService,
    InkService,
    SectionNotesService,
    SectionNotesScheduler,
    WatchLaterService,
    OthersService,
    NoteReportsService,
    { provide: NOTE_REPORTS, useClass: DrizzleNoteReports },
    { provide: CARDS, useClass: DrizzleCards },
    { provide: CARD_REPORTS, useClass: DrizzleCardReports },
    { provide: ATTEMPTS, useClass: DrizzleAttempts },
    { provide: POSITIONS, useClass: DrizzlePositions },
    { provide: LESSON_RUNS, useClass: DrizzleLessonRuns },
    { provide: LISTEN_PLACES, useClass: DrizzleListenPlaces },
    ListenPlaceService,
    ListeningTodayService,
    { provide: PROGRESS, useClass: DrizzleProgress },
    StudyActivityService,
    { provide: STUDY_ACTIVITY, useClass: DrizzleStudyActivity },
    { provide: RECALL_RX, useClass: DrizzleRecallRx },
    { provide: RX_ASKS, useClass: DrizzleRxAsks },
    { provide: RX_DEMO, useClass: DrizzleRxDemo },
    { provide: SAVED, useClass: DrizzleSaved },
    { provide: HIGHLIGHTS, useClass: DrizzleHighlights },
    { provide: INK, useClass: DrizzleInk },
    { provide: SECTION_NOTES, useClass: DrizzleSectionNotes },
    { provide: WATCH_LATER, useClass: DrizzleWatchLater },
    LearningEraser,
  ],
  exports: [ProgressService, StudyActivityService, ReadingPlaceService, ShelfService, RecallService, ListeningTodayService, LearningEraser],
})
export class LearningModule {}
