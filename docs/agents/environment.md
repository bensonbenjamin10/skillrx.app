# Working in this repo: environment and traps

## Commands

| Need | Command |
| --- | --- |
| Install | `pnpm install` (pnpm 10, hoisted node_modules: one React 19 for Expo and Next) |
| Everything CI runs | `pnpm verify` (needs `TEST_DATABASE_URL`) |
| Rules only | `pnpm rules` |
| API locally | `DATABASE_URL=… pnpm --filter @skillrx/core dev` |
| Learner app | `pnpm --filter @skillrx/learner dev` |
| Console | `pnpm --filter @skillrx/console dev` (port 3001) |
| New migration | edit `packages/db/src/schema/*`, then `pnpm --filter @skillrx/db db:generate` |

## Traps

- **Nest DI needs `@Inject(Token)` on every constructor parameter.** The API runs on tsx/esbuild and tests on
  vitest/esbuild; neither emits decorator metadata, so an un-annotated parameter injects `undefined` at runtime while
  typecheck stays green.
- **Integration tests need a real disposable Postgres** in `TEST_DATABASE_URL`: a Neon branch, or in a cloud session a
  local one (`sudo pg_ctlcluster 16 main start`, then create a role and database). Never a production URL. Without
  it the run is red by design.
- **Cloud sessions cannot reach api.expo.dev.** Use `EXPO_OFFLINE=1` with `npx expo install` and `expo export`.
- **React Native picks fonts by family name, not weight.** Use the per-weight families in `@skillrx/tokens` `font` and
  never set `fontWeight` with them. A new family must also be loaded in `apps/learner/app/_layout.tsx` (a test checks).
- **Layout:** never `Dimensions.get()` or a magic width in a screen. Use `<Screen kind=…>` and `useLayout()`.
