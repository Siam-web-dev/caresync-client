import { MongoClient } from "mongodb";

function getDbName(connectionUri) {
  try {
    const parsed = new URL(connectionUri);
    const path = parsed.pathname.replace(/^\//, "").trim();
    return path || "caresync";
  } catch {
    return "caresync";
  }
}

const globalForMongo = globalThis;

export async function getAuthDb() {
  const uri = process.env.MONGODB_URL || process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URL is not configured in environment.");
  }

  if (!globalForMongo._caresyncMongoClientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10000,
    });
    globalForMongo._caresyncMongoClientPromise = client.connect();
  }

  const client = await globalForMongo._caresyncMongoClientPromise;
  return client.db(getDbName(uri));
}
