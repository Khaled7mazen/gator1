# Gator CLI RSS Feed Aggregator

Gator is a command-line tool to manage and fetch RSS feeds, follow/unfollow feeds, and browse the latest posts directly in your terminal.

---

## Requirements

- Node.js (version 18 or higher)
- npm
- PostgreSQL database

---

## Setup

1. Clone the repository:

```bash
git clone [https://github.com/your-username/gator.git](https://github.com/Khaled7mazen/gator1)
cd gator

2-Install dependencies:

npm install

3-Create a configuration file config.json in the project root with your database credentials:

{
  "databaseUrl": "postgres://username:password@localhost:5432/gator",
  "currentUserName": ""
}

Run database migrations:

npm run migrate

4- Commands

register <username> – Create a new user.

login <username> – Log in as a user.

addfeed <name> <url> – Add a feed and follow it.

feeds – List all feeds in the database.

follow <url> – Follow an existing feed.

unfollow <url> – Unfollow a feed.

following – List feeds you are following.

agg [interval] – Scrape RSS feeds periodically. Default interval: 1 minute. Examples: 10s, 5m, 1h.

browse [limit] – Show latest posts from feeds you follow. Default limit: 2 posts.

reset – Reset the database and delete all users.

