export * from './errors';
export * from './route';
export * from './ops';
export * from './identity';
export * from './curriculum';
export * from './path';
export * from './content';
export * from './learning';
export * from './messaging';
export * from './billing';
export * from './dates';

import { identityRoutes } from './identity';
import { curriculumRoutes } from './curriculum';
import { opsRoutes } from './ops';
import { pathRoutes } from './path';
import { contentRoutes } from './content';
import { learningRoutes } from './learning';
import { messagingRoutes } from './messaging';
import { billingRoutes } from './billing';

/** Every /v1 route, by context. services/core's routes test asserts each is served; the client maps over this. */
export const routes = { ops: opsRoutes, identity: identityRoutes, curriculum: curriculumRoutes, path: pathRoutes, content: contentRoutes, learning: learningRoutes, messaging: messagingRoutes, billing: billingRoutes } as const;
