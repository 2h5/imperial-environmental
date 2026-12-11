// Builds dist/: only the files the site actually uses, ready to upload to Cloudflare Pages.
//
//   node build.mjs
//
// Starts from the six pages, follows every local src/href in the HTML and every url() in the CSS,
// and copies just those files. Raw photo folders (11_6_imgs, 10-26_roofing), _brief, docs and
// unused spare images are left out. No dependencies.

import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync, rmSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, extname, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, 'dist');
const PAGES = ['index.html', 'services.html', 'power-washing.html', 'regulatory-resources.html', 'about.html', 'contact.html'];

// The live address, no trailing slash, e.g. 'https://www.example.com'. Leave empty until it is known.
// When set, each page in dist/ gets a canonical link and og:url, and its sharing image becomes a full
// address (link previews on most sites ignore a relative one). The project files are not changed.
const SITE_URL = 'https://ny-ies.com';

function withSiteUrl(page, html) {
  if (!SITE_URL) return html;
  // Cloudflare Pages 308-redirects /about.html to /about, so the canonical is the clean address
  const url = SITE_URL + '/' + (page === 'index.html' ? '' : page.replace(/\.html$/, ''));
  const eol = html.includes('\r\n') ? '\r\n' : '\n';
  return html
    .replace(/(<meta property="og:image" content=")(?![a-z]+:)([^"]+)(")/i, (m, a, ref, c) => a + SITE_URL + '/' + ref + c)
    .replace(/([ \t]*)(<meta property="og:type")/i, (m, pad, tag) =>
      `${pad}<link rel="canonical" href="${url}">${eol}${pad}<meta property="og:url" content="${url}">${eol}${pad}${tag}`);
}

// local references only: skip external URLs, mail/phone links, data URIs and pure #anchors
const isLocal = (ref) => ref && !/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(ref);
const clean = (ref) => decodeURI(ref.split('#')[0].split('?')[0]);

function refsIn(file, text) {
  const ext = extname(file).toLowerCase();
  const found = [];
  if (ext === '.html') {
    for (const m of text.matchAll(/\s(?:src|href|poster)\s*=\s*["']([^"']+)["']/gi)) found.push(m[1]);
    for (const m of text.matchAll(/\ssrcset\s*=\s*["']([^"']+)["']/gi))
      for (const part of m[1].split(',')) found.push(part.trim().split(/\s+/)[0]);
    // the sharing image is only named in a meta tag
    for (const m of text.matchAll(/<meta\s+property=["']og:image["']\s+content=["']([^"']+)["']/gi)) found.push(m[1]);
  }
  if (ext === '.html' || ext === '.css') {
    for (const m of text.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) found.push(m[1]);
  }
  return found.filter(isLocal).map(clean).filter(Boolean);
}

if (existsSync(OUT)) {
  // safety: only ever delete the dist folder inside this project
  if (resolve(OUT) !== resolve(ROOT, 'dist')) throw new Error('Refusing to clear ' + OUT);
  rmSync(OUT, { recursive: true, force: true });
}

const queue = [...PAGES];
const done = new Set();
const missing = [];
let bytes = 0;

while (queue.length) {
  const rel = queue.shift();
  if (done.has(rel)) continue;
  done.add(rel);
  const src = join(ROOT, rel);
  if (!existsSync(src) || !statSync(src).isFile()) { missing.push(rel); continue; }
  const dest = join(OUT, rel);
  mkdirSync(dirname(dest), { recursive: true });
  if (PAGES.includes(rel)) writeFileSync(dest, withSiteUrl(rel, readFileSync(src, 'utf8')), 'utf8');
  else copyFileSync(src, dest);
  bytes += statSync(src).size;
  if (/\.(html|css)$/i.test(rel)) {
    const base = posix.dirname(rel.split('\\').join('/'));
    for (const ref of refsIn(rel, readFileSync(src, 'utf8'))) {
      const next = posix.normalize(posix.join(base, ref));
      if (next.startsWith('..')) { missing.push(ref + ' (outside the project)'); continue; }
      if (!done.has(next)) queue.push(next);
    }
  }
}

const list = [...done].filter((f) => !missing.includes(f)).sort();
console.log(`dist/ built: ${list.length} files, ${(bytes / 1048576).toFixed(1)} MB`);
for (const f of list) console.log('  ' + f);
if (/formspree\.io\/f\/YOUR_FORM_ID/.test(readFileSync(join(ROOT, 'contact.html'), 'utf8'))) console.log('\nNote: the contact form still has the placeholder Formspree ID (YOUR_FORM_ID in contact.html), so it sends nothing. Set it before launch.');
if (!SITE_URL) console.log('\nNote: SITE_URL in build.mjs is empty, so pages have no canonical link or og:url and the sharing image address is relative. Set it once the domain is known.');
if (missing.length) {
  console.error('\nReferenced but not found:');
  for (const f of missing) console.error('  ' + f);
  process.exitCode = 1;
}
