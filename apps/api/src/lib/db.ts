/**
 * MongoDB access — lazy client with graceful lifecycle.
 * The API boots without a database (Phase 0); connections open on first use.
 *
 * NOTE: multi-document transactions require a replica set.
 * All transactional helpers are added in Phase 5 (booking engine).
 */
import { MongoClient, type Db } from 'mongodb';
import { env } from '../config/env';
import { logger } from './logger';

let client: MongoClient | null = null;

/** True when MONGODB_URI is configured. */
export function isDbConfigured(): boolean {
  return Boolean(env.MONGODB_URI);
}

/** Open (or reuse) the Mongo connection and return the database. */
export async function getDb(): Promise<Db> {
  if (!env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not configured (see apps/api/.env.example)');
  }
  if (!client) {
    client = new MongoClient(env.MONGODB_URI, { maxPoolSize: 10 });
    await client.connect();
    logger.info('MongoDB connected');
  }
  return client.db();
}

/** Lightweight readiness probe. Returns false when unconfigured or unreachable. */
export async function pingDb(): Promise<boolean> {
  if (!isDbConfigured()) return false;
  const db = await getDb();
  await db.command({ ping: 1 });
  return true;
}

/** Close the connection during graceful shutdown. */
export async function closeDb(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    logger.info('MongoDB connection closed');
  }
}
