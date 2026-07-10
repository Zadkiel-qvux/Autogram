import path from "path";
import { fileURLToPath } from "url";

import { config } from "./config.js";
import * as helpers from "./helpers.js";

// --------------------------   SINGLE   -------------------------

function getNotionPageTitle(notionPage) {
  const properties = notionPage?.properties;

  if (!properties || typeof properties !== "object") {
    return "Untitled";
  }

  const titleProperty = Object.values(properties).find(
    (property) => property?.type === "title",
  );

  return titleProperty?.title?.[0]?.plain_text ?? "Untitled";
}

async function processSingleLink(inputLink, inputDesc = "none") {
  console.log("--------------------------------");
  console.log("Input Link:", inputLink);
  console.log("Input Description:", inputDesc);

  try {
    if (typeof inputLink !== "string" || inputLink.trim() === "") {
      throw new Error("Input link must be a non-empty string.");
    }

    const url = helpers.normalizeUrl(inputLink);

    const desc =
      typeof inputDesc === "string" && inputDesc.trim()
        ? inputDesc.trim()
        : "none";

    console.log("Checking whether the link exists...");

    await helpers.checkUrlExists(url);

    console.log("Link exists. Adding it to the Notion database...");
    console.log("--------------------------------");

    const notionPage = await helpers.addToNotion({
      url,
      desc,
    });

    if (!notionPage || typeof notionPage !== "object") {
      throw new Error("Notion returned an invalid page response.");
    }

    const pageName = getNotionPageTitle(notionPage);

    console.log("Notion page URL:", notionPage.url ?? "Unavailable");
    console.log("Page name:", pageName);
    console.log('[SUCCESS] New page added to "Unsorted".');

    return {
      inputLink,
      inputDesc: desc,
      url,
      success: true,
      notionPageUrl: notionPage.url ?? null,
      notionPageName: pageName,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);

    console.error("[ERROR]", errorMessage);

    return {
      inputLink,
      inputDesc,
      success: false,
      error: errorMessage,
    };
  }
}

// --------------------------   BATCH  -------------------------

const DEFAULT_LINKS_FILE = config.linksFilePath;

async function processBatchFromFile(filePath = "default") {
  console.log("================================");
  console.log("[PROCESS] Starting batch processing...");

  const results = [];

  try {
    if (typeof filePath !== "string" || filePath.trim() === "") {
      throw new Error("File path must be a non-empty string.");
    }

    filePath = filePath.trim();

    if (filePath.toLowerCase() === "default") {
      filePath = DEFAULT_LINKS_FILE;
      console.log(`[PROCESS] Using default links file: ${filePath}`);
    } else {
      console.log(`[PROCESS] Using links file: ${filePath}`);
    }

    const links = await helpers.readLinksFromFile(filePath);

    if (!Array.isArray(links)) {
      throw new Error("readLinksFromFile() must return an array.");
    }

    if (links.length === 0) {
      console.log("[COMPLETE] No links found. The file is empty.");

      return {
        filePath,
        totalCount: 0,
        successCount: 0,
        failCount: 0,
        results: [],
      };
    }

    console.log(
      `[PROCESS] Found ${links.length} link(s). Processing independently...`,
    );

    for (let index = 0; index < links.length; index += 1) {
      const link = links[index];

      console.log("--------------------------------");
      console.log(`[PROCESS] Link ${index + 1}/${links.length}`);

      let result;

      try {
        result = await processSingleLink(link);
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : String(error);

        console.error(
          `[ERROR] Unexpected error while processing link: ${errorMessage}`,
        );

        result = {
          inputLink: link,
          success: false,
          error: errorMessage,
        };
      }

      results.push(result);

      const isLastLink = index === links.length - 1;

      if (!isLastLink) {
        await delay(500);
      }
    }

    const successCount = results.filter(
      (result) => result?.success === true,
    ).length;

    const failCount = results.filter(
      (result) => result?.success !== true,
    ).length;

    console.log("================================");
    console.log(`[COMPLETE] Total: ${results.length}`);
    console.log(`[COMPLETE] Added to "Unsorted": ${successCount}`);
    console.log(`[COMPLETE] Failed: ${failCount}`);

    await helpers.extractFailedLinks(filePath, results);

    if (failCount === 0) {
      console.log(
        `[COMPLETE] All links were added successfully. "${filePath}" has been cleared.`,
      );
    } else {
      console.log(
        `[COMPLETE] "${filePath}" now contains only the ${failCount} failed link(s).`,
      );
    }

    return {
      filePath,
      totalCount: results.length,
      successCount,
      failCount,
      results,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);

    console.error(`[BATCH ERROR] ${errorMessage}`);

    return {
      filePath,
      totalCount: results.length,
      successCount: results.filter((result) => result?.success === true).length,
      failCount: results.filter((result) => result?.success !== true).length,
      results,
      error: errorMessage,
    };
  }
}

function delay(milliseconds) {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

// --------------------------   MAIN   -------------------------

async function main() {
  try {
    const mode = process.argv[2]; // single or batch
    const input = process.argv[3]; // raw link or .txt path
    const desc = process.argv[4]; // notion page name

    if (!mode || !input) {
      console.log("[INSTRUCTIONS]");
      console.log("  node index.js single <url>");
      console.log("  node index.js batch <file-path>");
      console.log("");
      console.log("Examples:");
      console.log("  node index.js single https://example.com");
      console.log("  node index.js batch links.txt");
      process.exit(1);
    }

    if (desc === "") {
      console.log(
        "Description is empty. Notion page name will be set automatically",
      );
    }

    if (mode === "single") {
      await processSingleLink(input, desc);
      return;
    }

    if (mode === "batch") {
      await processBatchFromFile(input, desc);
      return;
    }

    console.error(
      "[ERROR] Invalid mode provided. Please use either 'single' or 'batch'",
    );
    process.exit(1);
  } catch (error) {
    console.error("[ERROR]", error.message);
    process.exit(1);
  }
}

main();
