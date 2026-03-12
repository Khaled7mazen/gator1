import { XMLParser } from "fast-xml-parser";

export type RSSItem = {
  title: string;
  link: string;
  description: string;
  pubDate: string;
};

export type RSSFeed = {
  channel: {
    title: string;
    link: string;
    description: string;
    item: RSSItem[];
  };
};

export async function fetchFeed(feedURL: string): Promise<RSSFeed> {

    const res = await fetch(feedURL, { headers: { "User-Agent": "gator" } });
  const xml = await res.text();

  
  const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "" });
  const parsed = parser.parse(xml);

  
  if (!parsed.rss || !parsed.rss.channel) {
    throw new Error("Invalid RSS feed: missing channel field");
  }

  const channel = parsed.rss.channel;

  
  const title = channel.title ?? "";
  const link = channel.link ?? "";
  const description = channel.description ?? "";

  
  let items: RSSItem[] = [];
  if (channel.item) {
    items = Array.isArray(channel.item) ? channel.item : [channel.item];
    items = items
      .filter(i => i.title && i.link && i.description && i.pubDate)
      .map(i => ({
        title: i.title,
        link: i.link,
        description: i.description,
        pubDate: i.pubDate,
      }));
  }

  return { channel: { title, link, description, item: items } };
}