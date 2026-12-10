export * from './errors';
export * from './route';
export * from './ops';
export * from './identity';
export * from './curriculum';
export * from './path';
export * from './dates';

import { identityRoutes } from './identity';
import { curriculumRoutes } from './curriculum';
import { opsRoutes } from './ops';
import { pathRoutes } from './path';

/** Every /v1 route, by context. services/core's routes test asserts each is served; the client maps over this. */
export const routes = { ops: opsRoutes, identity: identityRoutes, curriculum: curriculumRoutes, path: pathRoutes } as const;
