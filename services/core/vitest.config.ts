import { defineConfig } from 'vitest/config';

// esbuild compiles decorators but emits no design-time metadata, so every injection names its token with @Inject.
export default defineConfig({ esbuild: { target: 'es2022' }, test: { setupFiles: ['reflect-metadata'] } });
