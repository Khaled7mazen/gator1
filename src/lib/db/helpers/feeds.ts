import { feeds } from "../schema";
import { users } from "../schema";

export function printFeed(
  feed: typeof feeds.$inferSelect,
  user: typeof users.$inferSelect
) {
  console.log("Feed created:");
  console.log(`Name: ${feed.name}`);
  console.log(`URL: ${feed.url}`);
  console.log(`Added by: ${user.name}`);
  console.log(`Created at: ${feed.createdAt}`);
  console.log(`Updated at: ${feed.updatedAt}`);
}