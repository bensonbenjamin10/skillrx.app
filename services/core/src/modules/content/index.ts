// The content context's public entry. Other contexts import only from here.
export { ContentModule } from './content.module';
export { AnswerKeyService, type LiveAnswerKey, type NoteFacts } from './service/answer-key.service';
export { type ListenOutline, ListenOutlineService } from './service/listen-outline.service';
export { TopicMapService } from './service/topic-map.service';
// The updates context pins library pictures too (ADR-0038): it asks here whether they are held.
export { type Spoken, SpokenService } from './service/spoken.service'; // Rx's voice for an update's film (ADR-0041)
export { MediaService } from './service/media.service';
export { CardMaterialService, type CardMaterial } from './service/card-material.service';
export { MEANING_FLOOR, type QueryVector, type SavedWithin, SearchReadService, type SearchScope, type SectionResult } from './service/search-read.service';
export {
  IMAGE_TOOLS,
  type ImageInfo,
  type ImageTools,
  ImageUnreadable,
  OBJECT_STORE,
  type ObjectStore,
  REMOTE_FILES,
  RemoteFileFailure,
  type RemoteFiles,
  StorageFailure,
  type StoredObject,
} from './service/media-ports';
export { BUCKET_SETUP, type BucketSetup, type CorsOutcome, type CorsRule, type RangeAnswer } from './service/bucket-ports';
export { type Synthesis, type SynthesisInput, type Voice, type VoiceMark, VoiceFailure, VOICES, type Voices } from './service/voice-ports';
export { VIDEO_HOSTS, type VideoFacts, type VideoHost, VideoHostFailure, type VideoHosts, type VideoPlayback } from './service/video-ports';
export { type Grounding, type GroundingPassage, GroundingReadService } from './service/grounding-read.service';
export { type AnchorAnswer, type SavedAnchor, type SavedAsk, type SavedNow, SavedReadService } from './service/saved-read.service';
export { type LiveWatchMedia, type WatchMedia, type WatchMediaAnswer, WatchMediaReadService } from './service/watch-media-read.service';
export { type InkBlocksAnswer, type PlaceAnswer, type PlaceAsk, PlaceReadService } from './service/place-read.service';
export { type InkBlock, INK_PRINT_SCHEME } from './domain/ink-print';
export type { MediaFacts, Place } from './domain/grounding-places';
export { type ConceptHome, ConceptReadService, type NoteConcept } from './service/concept-read.service';
