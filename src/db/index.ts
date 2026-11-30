import "server-only";
import * as schema from "./schema";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { drizzle as drizzlePg } from "drizzle-orm/postgres-js";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";

type DB = PgDatabase<PgQueryResultHKT, typeof schema>;

const DEFAULT_AREAS: { city: string; area: string; visitFee: number }[] = [
  { city: "Lahore", area: "DHA", visitFee: 0 },
  { city: "Lahore", area: "Gulberg", visitFee: 0 },
  { city: "Lahore", area: "Johar Town", visitFee: 200 },
  { city: "Karachi", area: "Clifton", visitFee: 0 },
  { city: "Karachi", area: "DHA", visitFee: 0 },
  { city: "Islamabad", area: "F-7", visitFee: 0 },
  { city: "Islamabad", area: "E-11", visitFee: 200 },
];

const g = globalThis as unknown as { __pawDb?: Promise<DB> };

async function init(): Promise<DB> {
  const url = process.env.DATABASE_URL;
  let db: DB;
  if (url) {
    const postgres = (await import("postgres")).default;
    db = drizzlePg(postgres(url, { max: 5, prepare: false }) /* prepare:false works with pooled (pgbouncer) URLs such as Neon */, { schema }) as unknown as DB;
    // Production: create tables with `npm run db:push` (drizzle-kit push).
  } else {
    if (process.env.NODE_ENV === "production") throw new Error("DATABASE_URL is required in production (run `npm run db:push` once).");
    const { PGlite } = await import("@electric-sql/pglite");
    const client = new PGlite(process.env.PGLITE_DIR || "./.pglite");
    const pg = drizzlePglite(client, { schema });
    // Dev convenience: sync the schema into the embedded database.
    const { pushSchema } = await import("drizzle-kit/api");
    const { apply } = await pushSchema(schema, pg as never);
    await apply();
    db = pg as unknown as DB;
  }
  const existing = await db.select().from(schema.serviceAreas).limit(1);
  if (existing.length === 0) await db.insert(schema.serviceAreas).values(DEFAULT_AREAS);
  return db;
}

export function getDb(): Promise<DB> {
  return (g.__pawDb ??= init());
}
