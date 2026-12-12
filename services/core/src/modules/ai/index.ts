// The ai context's public entry. Other contexts import only from here.
export { AiModule } from './ai.module';
export { AiService, type Structured, type StructuredAsk } from './service/ai.service';
export { GroundedAnswerService, type GroundedResult } from './service/grounded-answer.service';
export { AI, type AiFailureCode, type AiPort, type AiReply, type AiRequest, type AiUsage, EMBED_BATCH_MAX, EMBED_DIMENSIONS, type EmbedReply, type EmbedRequest } from './service/port';
export { EmbeddingService, type Embedded } from './service/embedding.service';
export type { Citation, Grounded, Passage } from './domain/grounding';
export { ASK_TIMEOUT_MS, type AskResult, GroundedAskService } from './service/grounded-ask.service';
export type { AskPassage, AskTurn, KeptAsk } from './domain/ask';
