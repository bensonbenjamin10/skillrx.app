/**
 * Alpha's active lesson package v1 and bridge v1 (Alpha ADR-0050; ours ADR-0008 §6), copied from `@alpha/content`
 * `src/active/` at Alpha commit ebf68a9 (12 Dec 2026), ported to zod 4. A copy, not a dependency, so the two products
 * release apart (ADR-0008 §6); `active.test.ts` pins it to Alpha's real signed export. Both formats are one-way doors:
 * a change on Alpha's side is a new version number, and this copy keeps reading v1.
 */
export {
  ACTIVE_FORMAT_VERSION,
  ACTIVE_MOMENT_KINDS,
  ACTIVE_OUTCOMES,
  ACTIVE_EXTENSIONS,
  ACTIVE_MAX_FILES,
  ACTIVE_MAX_BYTES,
  ACTIVE_MAX_MOMENTS,
  ACTIVE_MAX_TARGETS,
  ACTIVE_ENTRY,
  ACTIVE_CONTENT_TYPES,
  ACTIVE_RUNTIME_MAJORS,
  activeContentType,
  activeRuntimeSupported,
  ActiveId,
  MistakeTag,
  Sha256Hex,
  ActiveRuntime,
  ActiveFile,
  ActiveMoment,
  ActiveTarget,
  ActiveManifest,
  ActiveTutorMoment,
  ActiveTutorPack,
  ActiveProof,
  ActiveSignature,
  activePathProblem,
  proofIsClean,
} from './schema';
export type { ActiveMomentKind, ActiveOutcome } from './schema';
export { ACTIVE_DOC_MAX_BYTES, activeContentHashInput, activeCanonicalText, storedManifest, checkActivePackage } from './package';
export type { ActivePackageCheck } from './package';
export {
  BRIDGE_VERSION,
  BRIDGE_MAX_BYTES,
  BRIDGE_MAX_PER_SECOND,
  LESSON_MESSAGE_TYPES,
  LessonMessage,
  LessonReady,
  LessonState,
  LessonVoice,
  LessonMoment,
  LessonHelp,
  LessonStuck,
  LessonProgress,
  LessonDone,
  LessonError,
  HostMessage,
  HostInit,
  HostInsets,
  HostPause,
  HostResume,
  HostDuck,
  HostPoint,
  HostShowMe,
  HostReplay,
  parseLessonMessage,
  lessonMessageFits,
  hostCommandFits,
} from './bridge';
export type { BridgeParse, RunPosition } from './bridge';
