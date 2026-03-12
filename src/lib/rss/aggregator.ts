import { fetchFeed } from "../rss";
import { getNextFeedToFetch, markFeedFetched } from "../db/queries/feeds";
import { createPost } from "../db/queries/posts";


export async function scrapeFeeds() {
  const feed = await getNextFeedToFetch();
  if (!feed) return console.log("No feeds to fetch.");

  const rss = await fetchFeed(feed.url);

  for (const item of rss.channel.item) {
    await createPost(feed.id, item.title, item.link, item.description, new Date(item.pubDate));
  }

  await markFeedFetched(feed.id);
}