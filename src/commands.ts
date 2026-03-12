import { setUser ,readConfig  } from "./config.js";
import { createUser, getUserByName ,deleteAllUsers ,getUsers,   } from "./lib/db/queries/users";
import { fetchFeed } from "./lib/rss.js";
import { createFeed ,getAllFeedsWithUsers ,getFeedByURL  } from "./lib/db/queries/feeds";
import { printFeed } from "./lib/db/helpers/feeds";
import { createFeedFollow ,getFeedFollowsForUser } from "./lib/db/queries/feed_follows";
import { deleteFeedFollow } from "./lib/db/queries/feed_follows";
import { users } from "./lib/db/schema";
import { scrapeFeeds } from "./lib/rss/aggregator";
import { getPostsForUser } from "./lib/db/queries/posts";

export type CommandHandler = (cmdName: string, ...args: string[]) =>Promise<void>;
type User = typeof users.$inferSelect;
export type CommandsRegistry = Record<string, CommandHandler>;


export async function handlerUnfollow(
  cmdName: string,
  user: User,
  ...args: string[]
) {
  const url = args[0];

  if (!url) {
    throw new Error("Feed URL is required");
  }

  const feed = await getFeedByURL(url);

  if (!feed) {
    throw new Error("Feed not found");
  }

  await deleteFeedFollow(user.id, feed.id);

  console.log(`${user.name} unfollowed ${feed.name}`);
}

export async function handlerFollowing() {
  const config = readConfig();
  if (!config.currentUserName) throw new Error("Login first");

  const user = await getUserByName(config.currentUserName);
  const follows = await getFeedFollowsForUser(user.id);

  for (const f of follows) {
    console.log(f.feedName);
  }
}

export async function handlerFollow(
  cmdName: string,
  user: User,
  ...args: string[]
) {
  const url = args[0];
  if (!url) throw new Error("Feed URL is required");

  const feed = await getFeedByURL(url);

  if (!feed) throw new Error("Feed not found");

  const follow = await createFeedFollow(user.id, feed.id);

  console.log(`${follow.userName} is now following ${follow.feedName}`);
}

export async function handlerFeeds(cmdName: string, ...args: string[]) {
  const allFeeds = await getAllFeedsWithUsers();

  if (allFeeds.length === 0) {
    console.log("No feeds found in the database.");
    return;
  }

  for (const feed of allFeeds) {
    console.log(`Name: ${feed.feedName}`);
    console.log(`URL: ${feed.feedUrl}`);
    console.log(`Added by: ${feed.userName}`);
    console.log(`Created at: ${feed.createdAt}`);
    console.log(`Updated at: ${feed.updatedAt}`);
    console.log("----------------------------");
  }
}

export async function handlerAddFeed(
  cmdName: string,
  user: User,
  ...args: string[]
) {
  const [name, url] = args;

  if (!name || !url) {
    throw new Error("Usage: addfeed <name> <url>");
  }

  const feed = await createFeed(name, url, user.id);

  const follow = await createFeedFollow(user.id, feed.id);

  console.log(`${follow.userName} is now following ${follow.feedName}`);
}



export async function handlerReset(cmdName: string, ...args: string[]) {
  try {
    await deleteAllUsers();
    setUser("");
    console.log("All users have been deleted. Database is reset.");
  } catch (err) {
    console.error("Failed to reset database:", (err as Error).message);
    process.exit(1); 
  }
}


function parseDuration(durationStr: string): number {
  const regex = /^(\d+)(ms|s|m|h)$/;
  const match = durationStr.match(regex);

  if (!match) throw new Error("Invalid duration format");

  const value = parseInt(match[1]);
  const unit = match[2];

  switch (unit) {
    case "ms": return value;
    case "s": return value * 1000;
    case "m": return value * 60 * 1000;
    case "h": return value * 60 * 60 * 1000;
    default: throw new Error("Unknown duration unit");
  }

}

export async function handlerBrowse(cmdName: string, user: User, ...args: string[]) {
  const limit = parseInt(args[0] ?? "2", 10);
  const posts = await getPostsForUser(user.id, limit);

  for (const post of posts) {
    console.log(`Title: ${post.title}`);
    console.log(`URL: ${post.url}`);
    console.log(`Published at: ${post.publishedAt}`);
    console.log("--------------------");
  }
}

export async function handlerAgg(cmdName: string, ...args: string[]) {
  const durationStr = args[0] ?? "1m";
  const intervalMs = parseDuration(durationStr);

  console.log(`Collecting feeds every ${durationStr}`);

  const runLoop = async () => {
    try {
      await scrapeFeeds();
    } catch (err) {
      console.error("Error fetching feeds:", (err as Error).message);
    }
  };

  await runLoop(); 

  const intervalId = setInterval(runLoop, intervalMs);

  await new Promise<void>((resolve) => {
    process.on("SIGINT", () => {
      console.log("Shutting down feed aggregator...");
      clearInterval(intervalId);
      resolve();
    });
  });
}

// export function registerAggCommand(registry: CommandsRegistry) {
//   registry["agg"] = handlerAgg;
// }

export async function handlerUsers(cmdName: string, ...args: string[]) {
  const allUsers = await getUsers();
  const config = readConfig();

  for (const user of allUsers) {
    if (user.name === config.currentUserName) {
      console.log(`* ${user.name} (current)`);
    } else {
      console.log(`* ${user.name}`);
    }
  }
}

export   function registerCommand(
  registry: CommandsRegistry,
  cmdName: string,
  handler: CommandHandler
) {
  registry[cmdName] = handler;
}


export async  function runCommand(
  registry: CommandsRegistry,
  cmdName: string,
  ...args: string[]
) {
  const handler = registry[cmdName];

  if (!handler) {
    throw new Error(`Unknown command: ${cmdName}`);
  }

  await  handler(cmdName, ...args);
}

export async function handlerLogin(cmdName: string, ...args: string[]) {
  const username = args[0];

  if (!username) {
    throw new Error("Username is required");
  }

  const user = await getUserByName(username);

  if (!user) {
    throw new Error("User does not exist");
  }

  setUser(username);

  console.log(`Logged in as ${username}`);
}


export async function handlerRegister(cmdName: string, ...args: string[]) {
  const name = args[0];

  if (!name) {
    throw new Error("Username is required");
  }

  const existing = await getUserByName(name);
  if (existing) {
    throw new Error("User already exists");
  }

  const user = await createUser(name);

  setUser(name);

  console.log("User created:");
  console.log(user);
}