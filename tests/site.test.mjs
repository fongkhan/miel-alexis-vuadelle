import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = (path) => readFileSync(new URL(`../dist/${path}`, import.meta.url), 'utf8');

test('base layout', () => {
  const html = page('index.html');
  assert.match(html, /<html lang="fr"/);
  assert.match(html, /href="tel:\+33749842404"/);
  assert.match(html, /mailto:miel@alexis-vuadelle\.com/);
  assert.match(html, /href="\/mentions-legales\/"/);
  assert.doesNotMatch(html, /fonts\.googleapis|fonts\.gstatic/);
});
