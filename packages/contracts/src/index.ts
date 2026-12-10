export * from './errors';
export * from './route';
export * from './ops';
export * from './identity';

import { identityRoutes } from './identity';
import { opsRoutes } from './ops';

/** Every /v1 route, by context. services/core's routes test asserts each is served; the client maps over this. */
export const routes = { ops: opsRoutes, identity: identityRoutes } as const;
