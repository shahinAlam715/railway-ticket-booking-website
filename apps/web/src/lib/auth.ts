import { createAuthClient } from 'better-auth/react';
import { adminClient } from 'better-auth/client/plugins';

/**
 * Better Auth React client.
 *
 * Requests go to same-origin `/api/auth/*`; the Next BFF rewrite
 * (next.config.ts) forwards them to the Express API, so session cookies stay
 * same-site — no CORS, no cross-site cookie handling in the browser.
 *
 * `adminClient()` mirrors the server's admin plugin: `user.role` in session
 * types plus admin actions (setUserRole, ban...) for the admin console.
 */
export const authClient = createAuthClient({
  basePath: '/api/auth',
  plugins: [adminClient()],
});
