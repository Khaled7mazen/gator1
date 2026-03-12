import fs from "fs";
import os from "os";
import path from "path";

export type Config = {
  dbUrl: string;
  currentUserName?: string;
};


function getConfigFilePath(): string {
  return path.join(os.homedir(), ".gatorconfig.json");
}


export function readConfig(): Config {
  const filePath = getConfigFilePath();

  if (!fs.existsSync(filePath)) {
    const defaultConfig = {
      db_url: "postgres://postgres:postgres@localhost:5432/gator?sslmode=disable",
    };

    fs.writeFileSync(filePath, JSON.stringify(defaultConfig, null, 2));

    return {
      dbUrl: defaultConfig.db_url,
      currentUserName: undefined,
    };
  }

  const rawData = fs.readFileSync(filePath, "utf-8");
  const parsed = JSON.parse(rawData);

  return validateConfig(parsed);
}


function validateConfig(rawConfig: any): Config {
  if (!rawConfig.db_url) {
    throw new Error("Config missing db_url");
  }

  return {
    dbUrl: rawConfig.db_url,
    currentUserName: rawConfig.current_user_name,
  };
}


function writeConfig(cfg: Config): void {
  const filePath = getConfigFilePath();

  const data = {
    db_url: cfg.dbUrl,
    current_user_name: cfg.currentUserName,
  };

  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}


export function setUser(userName: string): void {
  const cfg = readConfig();
  cfg.currentUserName = userName;
  writeConfig(cfg);
}


