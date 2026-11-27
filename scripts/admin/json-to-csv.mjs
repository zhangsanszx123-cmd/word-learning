import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const columns = ["wordRank", "headWord", "content", "bookId"];

// Accept a JSON array, one object, JSONL, or adjacent pretty-printed objects.
function parseRecords(source) {
  const text = source.replace(/^\uFEFF/, "").trim();
  if (!text) throw new Error("The input file is empty.");
  if (text.startsWith("[")) return JSON.parse(text);

  const records = [];
  let start = -1;
  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (start === -1) {
      if (/\s/.test(char)) continue;
      if (char !== "{")
        throw new Error(`Expected a JSON object at character ${i + 1}.`);
      start = i;
    }
    if (inString) {
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === '"') inString = false;
      continue;
    }
    if (char === '"') inString = true;
    else if (char === "{") depth++;
    else if (char === "}") {
      depth--;
      if (depth === 0) {
        records.push(JSON.parse(text.slice(start, i + 1)));
        start = -1;
      }
    }
  }
  if (start !== -1) throw new Error("The last JSON object is incomplete.");
  return records;
}

// CSV escapes embedded quotes by doubling them, preserving the JSON cell.
function csvCell(value) {
  return `"${String(value).replaceAll('"', '""')}"`;
}

async function main() {
  if (process.argv.length > 3)
    throw new Error("Usage: node scripts/json-to-csv.mjs [input.json]");
  const inputPath = process.argv[2]
    ? path.resolve(process.argv[2])
    : fileURLToPath(new URL("../temp/PEPGaoZhong_9.json", import.meta.url));
  if (path.extname(inputPath).toLowerCase() !== ".json") {
    throw new Error("The input must have a .json extension.");
  }
  const outputPath = path.join(
    path.dirname(inputPath),
    `${path.parse(inputPath).name}.csv`,
  );
  const records = parseRecords(await readFile(inputPath, "utf8"));
  const rows = records.map((record, index) => {
    if (
      !record ||
      typeof record !== "object" ||
      Array.isArray(record) ||
      columns.some((column) => !Object.hasOwn(record, column))
    ) {
      throw new Error(
        `Record ${index + 1} must contain ${columns.join(", ")}.`,
      );
    }
    return columns
      .map((column) =>
        csvCell(
          column === "content"
            ? JSON.stringify(record.content)
            : record[column],
        ),
      )
      .join(",");
  });
  await writeFile(
    outputPath,
    [columns.join(","), ...rows, ""].join("\r\n"),
    "utf8",
  );
  console.log(`Converted ${records.length} records to ${outputPath}`);
}

main().catch((error) => {
  console.error(`Conversion failed: ${error.message}`);
  process.exitCode = 1;
});
