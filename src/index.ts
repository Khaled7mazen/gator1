import {
  CommandsRegistry,
  registerCommand,
  runCommand,
  handlerLogin,
  handlerRegister,
  handlerReset ,
  handlerUsers,
  handlerAgg,
  handlerAddFeed,
  handlerFeeds,
  handlerFollow,
  handlerFollowing,
  handlerUnfollow,
  handlerBrowse
  
     
} from "./commands.js";
import { conn } from "./lib/db";
import { middlewareLoggedIn } from "./middleware";
async function  main() {
  const registry: CommandsRegistry = {};

  registerCommand(registry, "login", handlerLogin);
  registerCommand(registry, "register", handlerRegister);
  registerCommand(registry, "reset", handlerReset);
  registerCommand(registry, "users", handlerUsers);
  //registerCommand(registry, "addfeed", handlerAddFeed);
 registerCommand(
  registry,
  "addfeed",
  middlewareLoggedIn(handlerAddFeed)
);

registerCommand(
  registry,
  "unfollow",
  middlewareLoggedIn(handlerUnfollow)
);

registerCommand(registry, "addagg", handlerAgg);
registerCommand(registry, "feeds", handlerFeeds);

registerCommand(
  registry,
  "follow",
  middlewareLoggedIn(handlerFollow)
);

registerCommand(
  registry,
  "following",
  middlewareLoggedIn(handlerFollowing)
);

registerCommand(registry, "browse", middlewareLoggedIn(handlerBrowse));
registerCommand(registry, "agg", handlerAgg);
  //registerCommand(registry, "addagg", handlerAgg);
  registerCommand(registry, "feeds", handlerFeeds);
  //registerCommand(registry, "follow", handlerFollow);
  //registerCommand(registry, "following", handlerFollowing);
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.error("No command provided");
    process.exit(1);
  }

  const cmdName = args[0];
  const cmdArgs = args.slice(1);

  try {
   await runCommand(registry, cmdName, ...cmdArgs);
  } catch (err) {
    console.error((err as Error).message);
    process.exit(1);
  } finally {
    await conn.end();
    process.exit(0); 
  }
}

main();
