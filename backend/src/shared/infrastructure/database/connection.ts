import { drizzle } from 'drizzle-orm/node-postgres';
import { drizzle as drizzlePglite } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { migrate as migratePglite } from 'drizzle-orm/pglite/migrator';
import type { PgDatabase } from 'drizzle-orm/pg-core';
import { Pool } from 'pg';
import path from 'path';
import * as schema from './schema';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type DrizzleClient = PgDatabase<any, typeof schema>;

export async function createProductionClient(
  databaseUrl: string
): Promise<{ db: DrizzleClient; close: () => Promise<void> }> {
  const migrationsFolder = path.resolve(__dirname, 'migrations');
  const pool = new Pool({ connectionString: databaseUrl });
  const db = drizzle(pool, { schema });
  await migrate(db, { migrationsFolder });
  return {
    db,
    close: async () => {
      await pool.end();
    },
  };
}

export async function createTestClient(): Promise<{ db: DrizzleClient; close: () => Promise<void> }> {
  const migrationsFolder = path.resolve(__dirname, 'migrations');
  const { PGlite } = await import('@electric-sql/pglite');
  const client = new PGlite();
  const db = drizzlePglite(client, { schema });
  await migratePglite(db, { migrationsFolder });
  return {
    db,
    close: async () => {
      await client.close();
    },
  };
}
