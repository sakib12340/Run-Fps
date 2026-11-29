import fs from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';

const mirror = JSON.parse(fs.readFileSync('src/data/blog-dates.json', 'utf8'));

test('blog date mirror matches content frontmatter', () => {
  const files = fs.readdirSync('src/content/blog').filter(name => name.endsWith('.md'));
  assert.equal(files.length, 4);
  for (const file of files) {
    const source = fs.readFileSync(`src/content/blog/${file}`, 'utf8');
    const date = source.match(/^dateModified:\s*"([^"]+)"/m)?.[1];
    const slug = file.replace(/\.md$/, '');
    assert.ok(date, `${file} has no dateModified`);
    assert.equal(mirror[slug], date, `${file} date differs from blog-dates.json`);
  }
  assert.equal(Object.keys(mirror).length, files.length);
});
