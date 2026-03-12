import { db } from "../index";
import { feeds,users } from "../schema";
import { eq ,sql } from "drizzle-orm";

export async function createFeed(name: string, url: string, userId: string) {
  const existing = await db.select().from(feeds).where(eq(feeds.url, url)).limit(1);
  if (existing.length > 0) return existing[0];

  const result = await db.insert(feeds)
    .values({ name, url, user_id: userId })
    .returning(); 

  const feed = result[0];
  if (!feed) throw new Error("Failed to create feed");

  return feed;
}

export async function getAllFeedsWithUsers() {
  return await db
    .select({
      feedName: feeds.name,
      feedUrl: feeds.url,
      userName: users.name,
      createdAt: feeds.createdAt,
      updatedAt: feeds.updatedAt,
    })
    .from(feeds)
    .leftJoin(users, eq(feeds.user_id, users.id));
}

export async function getFeedByURL(url: string) {
  const [feed] = await db.select().from(feeds).where(eq(feeds.url, url));
  return feed;
}

export async function markFeedFetched(feedId: string) {
  const now = new Date();
  await db.update(feeds)
    .set({ last_fetched_at: now, updatedAt: now })
    .where(eq(feeds.id, feedId));
}

export async function getNextFeedToFetch() {
  const [feed] = await db
    .select()
    .from(feeds)
    .orderBy(sql`feeds.last_fetched_at ASC NULLS FIRST`)
    .limit(1);
  return feed;
}

