import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { parseWordImport } from '../../lib/admin/word-import.ts';
const word = { wordRank: 1, headWord: 'hello', bookId: 'test', content: { word: { content: { trans: [{ tranCn: '你好' }] } } } };
test('parses full supplied JSONL file without losing nested data', { skip: !existsSync(new URL('../../admin-nextjs/CET4luan_1.json', import.meta.url)) }, () => {
 const text = readFileSync(new URL('../../admin-nextjs/CET4luan_1.json', import.meta.url), 'utf8');
 const expected = text.trim().split(/\r?\n/).map(JSON.parse);
 const actual = parseWordImport(text, 'CET4luan_1');
 assert.equal(actual.length, expected.length);
 assert.deepEqual(actual, expected);
});
test('accepts array, UTF-8 BOM, blank lines and CRLF', () => {
 assert.deepEqual(parseWordImport('\uFEFF'+JSON.stringify([word]), 'test'), [word]);
 assert.deepEqual(parseWordImport('\r\n'+JSON.stringify(word)+'\r\n\r\n', 'test'), [word]);
});
test('identifies malformed line before import', () => {
 assert.throws(() => parseWordImport(JSON.stringify(word)+'\n{', 'test'), /第 2 行/);
});
test('rejects mixed books, including a later row', () => {
 assert.throws(() => parseWordImport(JSON.stringify([word,{...word,wordRank:2,bookId:'other'}]), 'test'), /bookId/);
});
test('rejects duplicate ranks instead of silently overwriting', () => {
 assert.throws(() => parseWordImport(JSON.stringify([word,word]), 'test'), /重复/);
});
test('rejects invalid ranks and missing details', () => {
 for (const wordRank of [0,-1,1.2,'1',2147483648]) assert.throws(() => parseWordImport(JSON.stringify([{...word,wordRank}]), 'test'), /wordRank/);
 assert.throws(() => parseWordImport(JSON.stringify([{...word,content:{}}]), 'test'), /content/);
 assert.throws(() => parseWordImport(JSON.stringify([{...word,headWord:' '}]), 'test'), /headWord/);
});
test('rejects empty inputs', () => {
 for (const text of ['', '[]', ' \n ']) assert.throws(() => parseWordImport(text,'test'));
});
