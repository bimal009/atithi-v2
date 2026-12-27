import "server-only";

import { Pool, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import { config } from "dotenv";
import ws from "ws";
import { relations } from "./schema/relations";

config({ path: ".env" });

neonConfig.webSocketConstructor = ws;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL!,
  max: 10,
  idleTimeoutMillis: 10_000,
  connectionTimeoutMillis: 10_000,
});

pool.on("error", (err: Error) => {
  console.error({ err }, "idle database client error");
});

export const db = drizzle({ client: pool, relations });

export type TransactionClient = Parameters<
  Parameters<typeof db.transaction>[0]
>[0];
