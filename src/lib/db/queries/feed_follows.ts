import { db } from "../index";
import { feedFollows, feeds, users } from "../schema";
import { eq, and } from "drizzle-orm";


export async function deleteFeedFollow(
  userId: string,
  feedId: string
) {
  await db
    .delete(feedFollows)
    .where(
      and(
        eq(feedFollows.user_id, userId),
        eq(feedFollows.feed_id, feedId)
      )
    );
}

export async function createFeedFollow(userId: string, feedId: string) {
  const existing = await db
    .select()
    .from(feedFollows)
    .where(
      and(
        eq(feedFollows.user_id, userId),
        eq(feedFollows.feed_id, feedId)
      )
    )
    .limit(1);

  if (existing.length === 0) {
    await db.insert(feedFollows).values({
      user_id: userId,
      feed_id: feedId,
    });
  }

  const [follow] = await db
    .select({
      id: feedFollows.id,
      createdAt: feedFollows.createdAt,
      userName: users.name,
      feedName: feeds.name,
    })
    .from(feedFollows)
    .innerJoin(users, eq(feedFollows.user_id, users.id))
    .innerJoin(feeds, eq(feedFollows.feed_id, feeds.id))
    .where(
      and(
        eq(feedFollows.user_id, userId),
        eq(feedFollows.feed_id, feedId)
      )
    );

  if (!follow) throw new Error("Failed to create feed follow");

  return follow;
}

export async function getFeedFollowsForUser(userId: string) {
  return await db
    .select({
      feedName: feeds.name,
    })
    .from(feedFollows)
    .innerJoin(feeds, eq(feedFollows.feed_id, feeds.id))
    .where(eq(feedFollows.user_id, userId));
}