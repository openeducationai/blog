import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const folder = path.join(root, 'src/content/blog');
const articles = fs.readdirSync(folder).filter(f => /\.mdx?$/.test(f));
const frontmatter = f => fs.readFileSync(path.join(folder, f), 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';

// The editorial reviews sign each article's exact bytes, so a tag added inside one breaks every review it touches.
test('school classes are kept beside the articles, never inside a reviewed source', () => {
  assert.deepEqual(articles.filter(f => /^classes:/m.test(frontmatter(f))), []);
});

test('every class tag names a real article and real school classes', () => {
  const classes = JSON.parse(fs.readFileSync(path.join(root, 'src/data/classes.json'), 'utf8'));
  const slugs = new Set(articles.map(f => f.replace(/\.mdx?$/, '')));
  for (const [slug, list] of Object.entries(classes)) {
    assert.ok(slugs.has(slug), `${slug} is not an article`);
    assert.ok(list.length > 0 && list.every(n => Number.isInteger(n) && n >= 1 && n <= 12), `${slug}: classes must be 1-12`);
  }
});
