import { db } from "../index";
import { posts, feedFollows } from "../schema";
import { eq, inArray, desc } from "drizzle-orm";

export async function createPost(
  feedId: string,
  title: string,
  url: string,
  description?: string,
  publishedAt?: Date
) {
  const existing = await db.select().from(posts).where(eq(posts.url, url)).limit(1);
  if (existing.length > 0) return existing[0];

  const [post] = await db.insert(posts)
    .values({ feedId, title, url, description, publishedAt })
    .returning();

  return post;
}

export async function getPostsForUser(userId: string, limit: number = 2) {
  const follows = await db.select({ feedId: feedFollows.feed_id })
    .from(feedFollows)
    .where(eq(feedFollows.user_id, userId));

  const feedIds = follows.map(f => f.feedId);
  if (feedIds.length === 0) return [];

  return await db
    .select()
    .from(posts)
    .where(inArray(posts.feedId, feedIds))
    .orderBy(desc(posts.publishedAt)) // ✅ استخدام desc() هنا
    .limit(limit);
}