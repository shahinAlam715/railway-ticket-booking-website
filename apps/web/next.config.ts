import type { NextConfig } from 'next';

/**
 * Next.js configuration.
 *
 * BFF proxy: the browser talks to `/api/*` same-origin; Next rewrites forward
 * to the Express API (see docs/02-system-architecture.md §1). This keeps
 * Better Auth session cookies same-site and avoids credentialed-CORS pitfalls.
 */
const API_URL = process.env.API_URL ?? 'http://localhost:4000';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Compile the shared contracts package (ships as TypeScript source).
  transpilePackages: ['@railway/contracts'],
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${API_URL}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
