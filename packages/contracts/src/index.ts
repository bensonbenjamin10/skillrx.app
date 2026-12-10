export * from './errors';
export * from './route';
export * from './ops';

import { opsRoutes } from './ops';

/** Every /v1 route, by context. The API's route test asserts each is served; the client is built from this map. */
export const routes = { ops: opsRoutes } as const;
