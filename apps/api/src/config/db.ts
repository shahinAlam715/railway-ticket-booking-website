import { MongoClient } from 'mongodb';
import 'dotenv/config';
const client = new MongoClient(`mongodb+srv://${process.env.MONGODB_USER}:${process.env.MONGODB_PASS}@real-project.yh9wwfg.mongodb.net/`);

export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
    console.dir(err);
  }
}

export const db = client.db("train-seba")

// Call this only when your application terminates
export async function disconnectFromMongoDB() {
  await client.close();
}