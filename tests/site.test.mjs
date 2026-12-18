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

test('contact form', () => {
  const html = page('index.html');
  for (const s of ['action="/contact.php"', 'method="post"', 'name="nom"', 'name="email"',
    'type="email"', 'name="telephone"', 'name="sujet"', 'value="commercant"',
    'name="message"', 'maxlength="5000"', 'name="site_web"', 'Vous êtes commerçant'])
    assert.ok(html.includes(s), `manque : ${s}`);
});

test('phone pattern valid for browsers', () => {
  // les navigateurs compilent l'attribut pattern avec le drapeau « v »
  const p = page('index.html').match(/pattern="([^"]*)"/)[1];
  const re = new RegExp(`^(?:${p})$`, 'v');
  assert.ok(re.test('06 12 34 56 78'));
  assert.ok(re.test('+33 (0)6.12.34.56.78'));
  assert.ok(!re.test('06/12/34'));
});

test('merci page',() => assert.match(page('merci/index.html'), /Merci/));

test('erreur page shows phone', () => {
  const html = page('erreur/index.html');
  assert.match(html, /07 49 84 24 04/);
  assert.match(html, /href="\/#contact"/);
});

test('mentions legales', () => {
  const html = page('mentions-legales/index.html');
  for (const s of ['Alexis Vuadelle', 'particulier', 'basé à Clamart', 'o2switch',
    'miel@alexis-vuadelle.com', '07 49 84 24 04'])
    assert.ok(html.includes(s), `manque : ${s}`);
});

test('php copied to dist', () => {
  assert.ok(page('contact.php').includes('miel_handle'));
  assert.ok(page('contact-lib.php').includes('MIEL_TO'));
});
