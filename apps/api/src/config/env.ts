/**
 * Environment configuration — the ONLY place that reads process.env.
 * Parsed and validated with Zod at boot: the process fails fast with a clear
 * message instead of crashing later on a missing secret.
 */
import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  CORS_ORIGINS: z.string().default('http://localhost:3000'),
  TRUST_PROXY: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
  WEB_URL: z.url().default('http://localhost:3000'),
  // Optional until Phase 5; validated as a URL shape when present.
  MONGODB_URI: z.url().optional(),
  // Primary Atlas connection string (also documented in web/.env.local).
  // mongodb+srv:// is a valid WHATWG URL, so z.url() accepts it.
  MONGODB_URL: z.url().optional(),
  // Better Auth (Phase 2). Secret defaults are fine in dev; set both in prod.
  BETTER_AUTH_SECRET: z.string().min(32).optional(),
  BETTER_AUTH_URL: z.url().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // eslint-disable-next-line no-console -- fail fast before the logger exists
  console.error('❌ Invalid environment configuration:');
  for (const issue of parsed.error.issues) {
    // eslint-disable-next-line no-console
    console.error(`   - ${issue.path.join('.') || '(root)'}: ${issue.message}`);
  }
  process.exit(1);
}

export const env = parsed.data;

/** Comma-separated CORS allowlist → array. */
export const corsOrigins: string[] = env.CORS_ORIGINS.split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

export const isProduction = env.NODE_ENV === 'production';
