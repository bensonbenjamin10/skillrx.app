import { defineConfig } from 'vitest/config';

// esbuild compiles decorators but emits no design-time metadata, so every injection names its token with @Inject.
// Integration files share one database and each runs migrations, so they run one file at a time.
export default defineConfig({ esbuild: { target: 'es2022' }, test: { setupFiles: ['reflect-metadata'], fileParallelism: false } });
