import Database from "better-sqlite3";
import fs from "fs";
import path from "path";

const configuredPath = process.env.MARKET_DB_PATH;
const candidates = [
  configuredPath,
  path.resolve(process.cwd(), "database", "market.db"),
  path.resolve(process.cwd(), "..", "engine", "database", "market.db"),
  path.resolve(process.cwd(), "packages", "engine", "database", "market.db"),
].filter((candidate): candidate is string => Boolean(candidate));

const dbPath = candidates.find((candidate) => fs.existsSync(candidate));

if (!dbPath) {
  throw new Error(
    `Market database not found. Checked: ${candidates.join(", ")}. Set MARKET_DB_PATH to override.`,
  );
}

const db = new Database(dbPath);

export default db;
