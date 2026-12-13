import type { NextConfig } from 'next';

// Workspace packages ship TypeScript source; Next compiles them. The site holds no credential and reaches the API
// only through @skillrx/api-client's public routes, server-side (ADR-0020).
const config: NextConfig = {
  transpilePackages: ['@skillrx/api-client', '@skillrx/contracts', '@skillrx/tokens'],
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};
export default config;
