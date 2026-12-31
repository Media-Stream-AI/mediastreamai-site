import type { Pool } from "pg";
import type { MongoClient as MongoClientType, Db } from "mongodb";

/**
 * IMPORTANT:
 * Database connections MUST NOT be initialized during `next build`
 * (static generation and page-data collection). Guard against the build phase.
 */

const IS_BUILD = process.env.NEXT_PHASE === "phase-production-build";

let pgPool: Pool | null = null;
let mongoClient: MongoClientType | null = null;

export function getPostgres(): Pool {
  if (IS_BUILD) {
    throw new Error("Postgres is disabled during build");
  }

  if (!pgPool) {
    const { Pool } = require("pg");
    pgPool = new Pool({
      connectionString: process.env.POSTGRES_URL,
      ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
    });
  }

  return pgPool;
}

export async function getMongo(): Promise<MongoClientType> {
  if (IS_BUILD) {
    throw new Error("MongoDB is disabled during build");
  }

  if (!mongoClient) {
    const { MongoClient } = require("mongodb");
    mongoClient = new MongoClient(process.env.MONGODB_URI!);
    await mongoClient.connect();
  }

  return mongoClient;
}

export async function getMongoDb(): Promise<Db> {
  const client = await getMongo();
  return client.db();
}
