export * from './errors';
export * from './route';
export * from './ops';
export * from './identity';
export * from './curriculum';
export * from './path';
export * from './content';
export * from './media';
export * from './media-video';
export * from './learning';
export * from './lesson-run';
export * from './recall';
export * from './recall-rx';
export * from './messaging';
export * from './billing';
export * from './checkout';
export * from './dates';
export * from './warmup';
export * from './ai';
export * from './search';
export * from './rx-ask';

import { identityRoutes } from './identity';
import { curriculumRoutes } from './curriculum';
import { opsRoutes } from './ops';
import { pathRoutes } from './path';
import { contentRoutes } from './content';
import { mediaRoutes } from './media';
import { learningRoutes } from './learning';
import { recallRoutes } from './recall';
import { recallRxRoutes } from './recall-rx';
import { messagingRoutes } from './messaging';
import { billingRoutes } from './billing';
import { aiRoutes } from './ai';
import { searchRoutes } from './search';
import { rxAskRoutes } from './rx-ask';

/** Every /v1 route, by context. services/core's routes test asserts each is served; the client maps over this. */
export const routes = { ops: opsRoutes, identity: identityRoutes, curriculum: curriculumRoutes, path: pathRoutes, content: contentRoutes, media: mediaRoutes, learning: learningRoutes, recall: recallRoutes, recallRx: recallRxRoutes, messaging: messagingRoutes, billing: billingRoutes, ai: aiRoutes, search: searchRoutes, rxAsk: rxAskRoutes } as const;
