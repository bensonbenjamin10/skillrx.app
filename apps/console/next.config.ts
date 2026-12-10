import type { NextConfig } from 'next';

// Workspace packages ship TypeScript source; Next compiles them.
const config: NextConfig = {
  transpilePackages: ['@skillrx/api-client', '@skillrx/contracts', '@skillrx/tokens'],
};
export default config;
