import { MongoClient } from 'mongodb';
import { env } from './env';

/**
 * Live MongoDB connection (the documented exception to the "env reads live in
 * config/env.ts" rule — kept as-is since Better Auth's adapter needs the
 * `db` export at module load).
 *
 * Connection string precedence:
 *   1. MONGODB_URL      — full Atlas URI (matches web/.env.local)
 *   2. MONGODB_USER/PASS — legacy fallback, host + db name hardcoded below
 */
const MONGODB_DB_NAME = 'train-seba';

const connectionString =
  env.MONGODB_URL ??
  `mongodb+srv://${process.env.MONGODB_USER}:${process.env.MONGODB_PASS}@real-project.yh9wwfg.mongodb.net/`;

const client = new MongoClient(connectionString);

export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log('You successfully connected to MongoDB!');
    return client;
  } catch (err) {
    console.dir(err);
  }
}

export const db = client.db(MONGODB_DB_NAME);

// Call this only when your application terminates
export async function disconnectFromMongoDB() {
  await client.close();
}
