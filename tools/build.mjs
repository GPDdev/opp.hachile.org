import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => readFileSync(join(root, file), 'utf8');
const json = file => JSON.parse(read(file));
const texts = json('data/translations.json');
const entries = json('data/opportunities.json');
const marks = json('assets/marks/sources.json');
const { checked } = json('data/metadata.json');
const languages = [
  ['', 'zh-Hans', '简体中文'], ['fz', 'zh-Hant', '繁體中文'],
  ['en', 'en', 'English'], ['ja', 'ja', '日本語'], ['ko', 'ko', '한국어'],
  ['de', 'de', 'Deutsch'], ['fr', 'fr', 'Français'], ['it', 'it', 'Italiano']
];
const origin = 'https://opp.hachile.org';
const route = slug => slug ? '/' + slug + '/' : '/';
const checkOnly = process.argv.includes('--check');
function output(file, value) {
  if (checkOnly) assert.equal(read(file).replaceAll('\r\n', '\n'), value, 'Regenerate ' + file);
  else writeFileSync(join(root, file), value);
}
function multilingual(values, label) {
  assert(values.length === languages.length && values.every(s => typeof s === 'string' && s.trim()), label);
}
assert.equal(read('CNAME').trim(), 'opp.hachile.org');
assert.equal(entries.length, new Set(entries.map(o => o.id)).size);
for (const [k, vs] of Object.entries(texts)) multilingual(vs, k);
for (const o of entries) {
  assert(/^[a-z0-9-]+$/.test(o.id) && ['intern', 'research', 'exchange'].includes(o.type));
  assert(texts[o.city] && texts[o.field], o.id);
  assert(existsSync(join(root, 'assets/marks', o.logo)) && marks[o.logo], o.logo);
  const url = new URL(o.url);
  assert(url.protocol === 'https:' && !/(^|\.)hachile\.org$/.test(url.hostname), o.url);
  for (const key of ['org', 'title', 'detail']) multilingual(o[key], o.id + ':' + key);
  for (const date of [o.opens, o.end, o.additionalDeadline, o.archive, o.season].filter(Boolean)) {
    assert(Number.isFinite(Date.parse(date)), o.id);
  }
  if (o.end?.length === 10) assert(/^[+-]\d\d:\d\d$/.test(o.offset), o.id);
  if (o.additionalDeadline) assert(o.additionalDeadline < o.end, o.id);
  if (o.opens) assert(o.opens < o.end, o.id);
}
const esc = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const toScript = v => JSON.stringify(v).replaceAll('<', '\\u003c');
const alternates = languages.map(([path, locale]) =>
  `<link rel="alternate" hreflang="${locale}" href="${origin}${route(path)}">`).join('\n');
const search = Object.fromEntries(entries.map(o => [
  o.id, [o.keywords, ...o.org, ...o.title, ...texts[o.type], ...texts[o.city], ...texts[o.field]].join(' ').normalize('NFKC').toLowerCase()
]));
output('assets/search.js', 'window.oppSearch = ' + toScript(search) + ';\n');

languages.forEach(([slug, locale, name], i) => {
  const t = Object.fromEntries(Object.entries(texts).map(([k, values]) => [k, values[i]]));
  const items = entries.map(({keywords, org, title, detail, ...o}) =>
    ({ ...o, org: org[i], title: title[i], detail: detail[i] }));
  const nav = ['explore', 'calendar', 'saved'].map(key =>
    `<a href="?view=${key}" data-view="${key}"><span data-icon="${key}"></span>${t[key]}${key === 'saved' ? '<span id="count" hidden></span>' : ''}</a>`).join('\n');
  const options = languages.map(([path, lang, label]) =>
    `<a href="${route(path)}" lang="${lang}" hreflang="${lang}"${lang === locale ? ' aria-current="page"' : ''}>${label}${lang === locale ? '<span data-icon="check"></span>' : ''}</a>`).join('\n');
  const categories = ['all','research','intern','exchange'].map(key =>
    `<button type="button" data-category="${key}"><span data-icon="${key}"></span>${t[key]}</button>`).join('\n');
  const select = (prop, label) => `<label>${t[label]}<select name="${prop}"><option value="">${t.any}</option>${Array.from(new Set(items.map(o => o[prop]))).sort((a,b)=>t[a].localeCompare(t[b], locale)).map(k=>`<option value="${k}">${esc(t[k])}</option>`).join('')}</select></label>`;
  const html = `<!doctype html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${t.brand} | ${t.research} / ${t.intern} / ${t.exchange}</title>
<meta name="description" content="${esc(t.sub)}">
<meta name="theme-color" content="#ffffff">
<link rel="canonical" href="${origin}${route(slug)}">
${alternates}
<link rel="alternate" hreflang="x-default" href="${origin}/">
<link rel="icon" type="image/svg+xml" href="/assets/plane.svg">
<link rel="stylesheet" href="/assets/site.css">
<link rel="preload" as="image" href="/assets/campus.webp">
<script defer src="/assets/search.js"></script>
<script type="module" src="/assets/app.js"></script>
</head>
<body>
<header><div class="wrap bar">
  <a class="brand" href="${route(slug)}"><img alt="" width="38" height="38" src="/assets/plane.svg">${t.brand}</a>
  <nav>${nav}</nav>
  <div class="locale menu">
    <button type="button" id="locale" aria-label="${t.language} — ${name}" aria-expanded="false" aria-controls="languages"><span data-icon="exchange"></span>${name}<span data-icon="down"></span></button>
    <div class="pop" id="languages" hidden>${options}</div>
  </div>
</div>
<div id="unigun" class="wrap"></div>
</header>
<main>
  <section class="hero">
    <div class="wrap hero-in">
      <h1>${t.headline}<em>${t.accent}</em></h1>
      <p>${t.sub}</p>
      <form id="search" role="search">
        <span data-icon="search"></span><input type="search" name="q" placeholder="${t.placeholder}" aria-label="${t.placeholder}" maxlength="120" autocomplete="off">
        <button class="primary">${t.search}</button>
      </form>
    </div>
  </section>
  <div class="wrap content">
    <div id="intro" hidden><h2></h2><p></p></div>
    <div class="tools">
      <div class="types">${categories}</div>
      <div class="options">
        <div class="menu">
          <button id="filter" class="box" aria-expanded="false" aria-controls="filters"><span data-icon="filter"></span>${t.filter}<span id="badge" hidden></span></button>
          <form id="filters" class="pop" hidden>
            ${select('city','where')}${select('field','subject')}
            <label class="check"><input type="checkbox" name="dated">${t.only}</label>
            <div><button id="reset" type="button">${t.reset}</button><button class="primary">${t.apply}</button></div>
          </form>
        </div>
        <label class="box sort"><span data-icon="sort"></span><select aria-label="${t.sort}" id="sort"><option value="default">${t.default}</option><option value="soon">${t.soon}</option></select><span data-icon="down"></span></label>
      </div>
    </div>
    <div id="active" hidden></div>
    <div id="results" aria-live="polite"></div>
  </div>
</main>
<footer><div class="wrap"><span>${t.disclaimer}</span><span>${t.checked} <time datetime="${checked}">${checked}</time></span></div></footer>
<dialog aria-labelledby="detail-title"></dialog>
<div id="toast" role="status" hidden>${t.unavailable}</div>
<script type="application/json" id="catalog">${toScript({ t, items })}</script>
  <script defer src="https://site.hachile.org/guide/embed-v1.js" integrity="sha384-Jwi9i9OC1APZ2h+zSwaFtfD6y4o9ZO8B/gTj1KJpLCWQmmEM4Kt9HVjHb44LIB/c" crossorigin="anonymous" referrerpolicy="origin"></script>
</body>
</html>
`;
  if (!checkOnly && slug) mkdirSync(join(root, slug), {recursive:true});
  output(join(slug,'index.html'),html);
});
console.log(`${languages.length} languages, ${entries.length} opportunities. ${checkOnly ? 'All current.' : 'Generated.'}`);
