import { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import { feeds } from "../schema";

export async function up(db: PostgresJsDatabase) {
  await db.execute(`
    ALTER TABLE ${feeds.name}
    ADD COLUMN last_fetched_at TIMESTAMP NULL;
  `);
}

export async function down(db: PostgresJsDatabase) {
  await db.execute(`
    ALTER TABLE ${feeds.name}
    DROP COLUMN last_fetched_at;
  `);
}