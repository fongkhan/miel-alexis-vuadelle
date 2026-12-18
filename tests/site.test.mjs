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

test('home content', () => {
  const html = page('index.html').replaceAll('&amp;', '&');
  for (const s of ['Lez’abeilles', 'Père Adnet', 'Miel d’abeilles noires · Ardennes',
    '500 g', '15 €', 'soit 24,00 € le kilo', '950 g', '25 €', 'soit 21,05 € le kilo',
    'Paiement en espèces uniquement', 'Villers-Semeuse, Les Ayvelles & Saint-Marceau',
    'Christian & Gilles Adnet', 'Récolte de printemps & été', 'id="contact"'])
    assert.ok(html.includes(s), `manque : ${s}`);
  assert.equal((html.match(/<details/g) || []).length, 5);
});
