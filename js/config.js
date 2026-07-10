import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// current file path
const __filename = fileURLToPath(import.meta.url);
// js folder
const __dirname = path.dirname(__filename);
// Autogram folder
const rootDir = path.resolve(__dirname, "..");

dotenv.config({
  path: path.join(rootDir, ".env"),
  quiet: true,
});

const requiredEnvVars = ["NOTION_TOKEN", "NOTION_DATABASE_ID"];

for (const key of requiredEnvVars) {
  if (!process.env[key]) {
    throw new Error(
      `[CONFIG ERROR] Missing required environment variable: ${key}`,
    );
  }
}

export const config = {
  rootDir,

  notionToken: process.env.NOTION_TOKEN,
  notionDatabaseId: process.env.NOTION_DATABASE_ID,

  linksFilePath: path.join(
    rootDir,
    process.env.LINKS_FILE_PATH || "data/links.txt",
  ),

  logsDir: path.join(rootDir, process.env.LOGS_DIR || "logs"),
};
