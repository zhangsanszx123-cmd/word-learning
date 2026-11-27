export const MAX_IMPORT_BYTES = 30 * 1024 * 1024;
export type ImportedWord = { wordRank: number; headWord: string; bookId: string; content: Record<string, unknown> };
const object = (value: unknown): value is Record<string, unknown> => !!value && typeof value === "object" && !Array.isArray(value);
export function parseWordImport(source: string, bookId: string): ImportedWord[] {
  const text = source.replace(/^\uFEFF/, "").trim();
  if (!text) throw new Error("文件为空，请选择包含单词的文件。");
  let entries: { value: unknown; label: string }[];
  if (text.startsWith("[")) {
    let data: unknown;
    try { data = JSON.parse(text); } catch { throw new Error("JSON 数组格式错误，请检查逗号和括号。"); }
    if (!Array.isArray(data)) throw new Error("请上传 JSON 数组或每行一个 JSON 对象。");
    entries = data.map((value, i) => ({ value, label: `第 ${i + 1} 条` }));
  } else {
    entries = text.split(/\r?\n/).flatMap((line, i) => {
      if (!line.trim()) return [];
      try { return [{ value: JSON.parse(line) as unknown, label: `第 ${i + 1} 行` }]; }
      catch { throw new Error(`第 ${i + 1} 行 JSON 格式错误。`); }
    });
  }
  if (!entries.length) throw new Error("文件中没有单词。");
  if (entries.length > 50000) throw new Error("单次最多导入 50,000 条单词。");
  const ranks = new Set<number>();
  return entries.map(({ value: row, label }) => {
    if (!object(row)) throw new Error(`${label}必须是 JSON 对象。`);
    if (row.bookId !== bookId) throw new Error(`${label}的 bookId 与当前词书（${bookId}）不一致。`);
    if (typeof row.wordRank !== "number" || !Number.isInteger(row.wordRank) || row.wordRank < 1 || row.wordRank > 2147483647)
      throw new Error(`${label}的 wordRank 必须是正整数。`);
    if (ranks.has(row.wordRank)) throw new Error(`${label}的 wordRank（${row.wordRank}）重复。`);
    if (typeof row.headWord !== "string" || !row.headWord.trim() || row.headWord.length > 500)
      throw new Error(`${label}缺少有效的 headWord。`);
    if (!object(row.content) || !object(row.content.word) || !object(row.content.word.content))
      throw new Error(`${label}缺少 content.word.content 单词详情。`);
    ranks.add(row.wordRank);
    return { wordRank: row.wordRank, headWord: row.headWord.trim(), bookId, content: row.content };
  });
}
