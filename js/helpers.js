import axios from "axios";
import * as cheerio from "cheerio";
import fs from "fs/promises";
import { Client } from "@notionhq/client";
import { config } from "./config.js";

// ----------------------   SINGLE HELPERS  -------------------------

export function normalizeUrl(input) {
  const trimmed = input.trim(); // cắt khoảng trắng đầu/cuối

  try {
    // new URL sẽ cố phân tích cái trimmed thành các phần đầy đủ của một url.
    // Nếu không phải là link thì trả về lỗi. Và lỗi thì qua catch chạy
    const url = new URL(trimmed); // đã là link hoàn chỉnh
    return url.href;
  } catch {
    try {
      const url = new URL(`https://${trimmed}`); // gắn thêm https rồi thử lại giống c1
      return url.href;
    } catch {
      throw new Error("Invalid link"); // không phải link hợp lệ
    }
  }
}

export async function checkUrlExists(url) {
  try {
    const response = await axios.get(url, {
      timeout: 10000,
      maxRedirects: 5,
      validateStatus: (status) => status >= 200 && status < 400,
      headers: {
        "User-Agent": "Mozilla/5.0",
      },
    });

    return response;
  } catch {
    throw new Error("Link does not exist or is unable to access");
  }
}

// ----------------------   BATCH HELPERS    -------------------------

export async function readLinksFromFile(filePath) {
  /* 
- Đọc file .txt
- Tách từng dòng
- Xóa dòng trống
- Bỏ qua dòng comment bắt đầu bằng #
- Trả về danh sách link
*/
  try {
    const fileContent = await fs.readFile(filePath, "utf-8");

    const links = fileContent
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
      .filter((line) => !line.startsWith("#"));

    return links;
  } catch (error) {
    throw new Error(`Cannot read file: ${filePath}`);
  }
}

// Sau khi lưu link theo batch, xóa link thành công và để lại link thất bại
export async function extractFailedLinks(filePath, results) {
  const failedLinks = results
    .filter((item) => !item.success)
    .map((item) => item.input);

  await fs.writeFile(filePath, failedLinks.join("\n"), "utf-8");
}

// ----------------------   NOTION HELPERS   -------------------------

const notion = new Client({
  auth: config.notionToken,
});

export async function addToNotion({ url, desc }) {
  const pageName =
    typeof desc === "string" && desc.trim() !== "" ? desc.trim() : "none";

  try {
    const page = await notion.pages.create({
      parent: {
        type: "data_source_id",
        data_source_id: config.notionDatabaseId,
      },

      properties: {
        Name: {
          type: "title",
          title: [
            {
              type: "text",
              text: {
                content: pageName,
              },
            },
          ],
        },

        "File / Link": {
          type: "files",
          files: [
            {
              type: "external",
              name: url,
              external: {
                url,
              },
            },
          ],
        },
      },
    });

    return page;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    throw new Error(`Cannot add page to Notion: ${message}`);
  }
}
