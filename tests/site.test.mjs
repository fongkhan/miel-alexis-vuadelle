import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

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
  // texte visible de <main> seulement (le <title> contient déjà plusieurs de ces mots),
  // balises retirées : les communes sont découpées en <span> insécables
  const texte = html.slice(html.indexOf('<main'), html.indexOf('</main>')).replace(/<[^>]+>/g, '');
  for (const s of ['Miel d’abeilles noires',
    '500 g', '15 €', 'soit 24,00 € le kilo', '950 g', '25 €', 'soit 21,05 € le kilo',
    'Vente exclusivement en espèces', 'Provenance du miel', 'Ardennes',
    'Villers-Semeuse, Les Ayvelles & Saint-Marceau',
    'Christian & Gilles Adnet', 'Récolte de printemps & été'])
    assert.ok(texte.includes(s), `manque : ${s}`);
  assert.ok(html.includes('id="contact"'));
  assert.equal((html.match(/<details/g) || []).length, 5);
});

test('logo is an image named for screen readers', () => {
  // les polices du logo sont payantes : le logo de l'affiche est servi en image
  assert.match(page('index.html'), /<h1[^>]*>\s*<img[^>]*alt="Lez’abeilles du Père Adnet"/);
});

test('logo stays sharp on 3x phones', () => {
  const img = page('index.html').match(/<h1[^>]*>\s*(<img[^>]*>)/)[1];
  const widths = [...img.match(/srcset="([^"]*)"/)[1].matchAll(/(\d+)w/g)].map((m) => +m[1]);
  // téléphone de 430 px en densité 3 : environ 1170 px de logo
  assert.ok(widths.length && Math.max(...widths) >= 1170, img);
  assert.match(img, /\ssizes="/);
});

test('laurel 1x file is not upscaled on desktop', () => {
  // affiché à 7.5rem (120 px) sur ordinateur
  const img = page('index.html').match(/<img[^>]*class="deco rameau"[^>]*>/)[0];
  assert.ok(+img.match(/\swidth="(\d+)"/)[1] >= 120, img);
});

test('banner titles are headings', () => {
  // le bandeau remplace la section « D’où il vient » : il garde des titres pour la navigation au lecteur d'écran
  const titres = (page('index.html').match(/<h2[^>]*>[^<]*<\/h2>/g) || []).join(' ');
  assert.match(titres, /Provenance du miel/);
  assert.match(titres, /Vente exclusivement en espèces/);
});

test('every image has an alt', () => {
  const imgs = page('index.html').match(/<img\b[^>]*>/g) || [];
  assert.ok(imgs.length >= 10, `seulement ${imgs.length} images`);
  // Astro écrit alt="" sous la forme « alt » seul : c'est équivalent en HTML (image décorative)
  for (const img of imgs) assert.match(img, /\salt(="[^"]*")?[\s>]/, img);
});

test('no script font shipped', () => {
  // le logo est une image : Great Vibes ne sert plus
  const files = readdirSync(new URL('../dist/_astro/', import.meta.url));
  assert.ok(!files.some((f) => f.includes('great-vibes')), 'police Great Vibes encore livrée');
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
  const p = page('index.html').match(/name="telephone"[^>]*pattern="([^"]*)"/)[1];
  const re = new RegExp(`^(?:${p})$`, 'v');
  assert.ok(re.test('06 12 34 56 78'));
  assert.ok(re.test('+33 (0)6.12.34.56.78'));
  assert.ok(!re.test('06/12/34'));
});

test('email pattern requires a domain with a dot', () => {
  // PHP refuse zoe@gmail : le navigateur doit le bloquer avant l'envoi
  const p = page('index.html').match(/name="email"[^>]*pattern="([^"]*)"|pattern="([^"]*)"[^>]*name="email"/);
  assert.ok(p, 'pas de pattern sur le champ e-mail');
  const re = new RegExp(`^(?:${p[1] ?? p[2]})$`, 'v');
  assert.ok(re.test('zoe@gmail.com'));
  assert.ok(!re.test('zoe@gmail'));
});

test('erreur retry goes back to keep the typed message', () => {
  assert.match(page('erreur/index.html'), /onclick="[^"]*history\.back\(\)/);
});

test('https redirect', () => {
  const h = page('.htaccess');
  assert.match(h, /RewriteCond %\{HTTPS\} off/);
  assert.match(h, /R=301/);
});

test('form field borders use the dark gold (contrast 3:1)', () => {
  const dir = new URL('../dist/_astro/', import.meta.url);
  const css = readdirSync(dir).filter((f) => f.endsWith('.css'))
    .map((f) => readFileSync(new URL(f, dir), 'utf8')).join('');
  const rule = css.match(/\.form[^{}]*textarea[^{}]*\{([^}]*)\}/);
  assert.ok(rule, 'règle des champs introuvable');
  assert.match(rule[1], /border:2px solid var\(--or\)(;|$)/);
});

test('merci page', () => assert.match(page('merci/index.html'), /Merci/));

test('erreur page shows phone', () => {
  const html = page('erreur/index.html');
  assert.match(html, /07 49 84 24 04/);
  assert.match(html, /href="\/#contact"/);
});

test('mentions legales', () => {
  const html = page('mentions-legales/index.html');
  for (const s of ['Alexis Vuadelle', 'particulier', 'basé à Clamart', 'o2switch',
    'miel@alexis-vuadelle.com', '07 49 84 24 04', 'Cloudflare, qui le protège, peut déposer un cookie'])
    assert.ok(html.includes(s), `manque : ${s}`);
});

test('php copied to dist', () => {
  assert.ok(page('contact.php').includes('miel_handle'));
  assert.ok(page('contact-lib.php').includes('MIEL_TO'));
});
