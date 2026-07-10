import { config } from "./config.js";

console.log("[OK] Config loaded successfully.");
console.log("Root directory:", config.rootDir);
console.log("Links file path:", config.linksFilePath);
console.log("Logs directory:", config.logsDir);
console.log("Notion database ID:", config.notionDatabaseId);

// Không nên in API key thật ra console.
// Chỉ kiểm tra nó có tồn tại hay không.
console.log("Notion API key exists:", Boolean(config.notionToken));
