import { MongoClient, Db } from "mongodb";

const uri = process.env.MONGODB_URI || "mongodb://localhost:27017";
const dbName = process.env.MONGODB_DB || "learning_system";

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

if (!process.env.MONGODB_URI) {
  // it is okay to default to localhost local installation
  console.warn("MONGODB_URI environment variable is not set, defaulting to localhost");
}

if (process.env.NODE_ENV === "development") {
  // use a global variable in development to avoid creating multiple clients during HMR
  if (!globalThis._mongoClientPromise) {
    client = new MongoClient(uri);
    globalThis._mongoClientPromise = client.connect();
  }
  clientPromise = globalThis._mongoClientPromise;
} else {
  client = new MongoClient(uri);
  clientPromise = client.connect();
}

export async function createClient(): Promise<Db> {
  const mongoClient = await clientPromise;
  return mongoClient.db(dbName);
}
