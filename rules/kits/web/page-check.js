/* Page check: one run gives everything a web page's self-check needs, so nobody writes their own shots, audit,
   server or console scripts. Run it in place (no copy), from the shared tools folder your prompt names, where
   Playwright is installed once (`npm i playwright-core`; any installed Chrome or Edge is used when Playwright has no
   browser of its own):
     cd <shared tools folder> && node <kits>/web/page-check.js <url | folder | file.html> <out folder> [--widths 390,1440] [--no-shots]
   A folder or an .html file is served over local HTTP by the script itself (fonts and modules work as on a server).
   It prints a short summary and writes <out>/page-check.json. Per width (default 360, 390, 768, 1440, 1920):
     hscroll        the page scrolls sideways
     off-right      an element sticks out past the right edge (cut-off phone numbers, menus, images)
     text-overflow  a text is wider than its own box (big vw headlines on wide screens)
     overlap        a text covers an image, a card or another text it is not part of
     tight-edge     text closer than 16 px to the top or bottom edge of its section
     marquee-gap    a marquee row shorter than two screens
     broken-image   an image that did not load;  soft-image: shown larger than its file (blurry)
   Once for the page:
     console        errors of the page's own code and failed own requests (404 fonts, images, scripts)
     third-party    errors from other origins (a map or video widget): listed apart, not the page's bugs
     contrast       text below 4.5:1 (3:1 for large text) against its solid background; text on images is skipped
     fonts          font faces that failed to load
     hanging-word   a one- or two-letter word before a normal space in a heading: use &nbsp;
     reduced-motion with prefers-reduced-motion: texts still hidden without scrolling, endless animations running
     form           each form submitted empty: an error shows in the page and the focus goes to the first wrong field
     menu           on a phone the header's links are visible, or a menu button opens them
     focus          tabbing through the first controls: a visible focus ring of at least 3:1
   These cover what tasks used to write their own Playwright scripts for (a landing, 2026-12-15: those scripts were
   longer than the site). Write a script of your own only for a flow this does not do (a multi-step form, a login).
   Screenshots: viewport-sized frames down the page at 390 and 1440 (`<w>-<n>.png`, the sticky header as a visitor
   sees it), plus every other width's first screen. Look at them yourself. Every finding is a bug until shown otherwise;
   a designed overlap (text on a photo with a scrim) is fine: say so in the report.
   After a fix, re-run only the widths it touched: --widths 390. */
const fs = require('fs');
const path = require('path');
const http = require('http');

const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(n); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const noShots = args.includes('--no-shots'); if (noShots) args.splice(args.indexOf('--no-shots'), 1);
const widthsArg = flag('--widths');
const [target, outDir] = args;
if (!target || !outDir) { console.log('usage: node page-check.js <url | folder | file.html> <out folder> [--widths 390,1440] [--no-shots]'); process.exit(1); }
const WIDTHS = widthsArg ? widthsArg.split(',').map(Number).filter(Boolean) : [360, 390, 768, 1440, 1920];
const FRAMES = new Set([390, 1440]);

function loadPlaywright() {
  for (const name of ['playwright', 'playwright-core']) {
    try { return require(require.resolve(name, { paths: [process.cwd(), __dirname] })); } catch {}
  }
  console.log('Playwright not found: run `npm i playwright-core` in the shared tools folder and start this script from there.');
  process.exit(1);
}

async function launch(chromium) {
  const tries = [{}, { channel: 'chrome' }, { channel: 'msedge' }];
  for (const o of tries) { try { return await chromium.launch(o); } catch {} }
  console.log('No browser: install Chrome or Edge, or run `npx playwright install chromium` in the shared tools folder.');
  process.exit(1);
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.mp4': 'video/mp4', '.webm': 'video/webm' };
/** a folder or a file: a static server on a free port; returns the page URL */
function serve(p) {
  // the root is the project (the nearest folder with .git), so links like ../photos/ work as on the site
  const abs = path.resolve(p), isFile = fs.statSync(abs).isFile();
  let root = isFile ? path.dirname(abs) : abs;
  for (let d = root; ; d = path.dirname(d)) { if (fs.existsSync(path.join(d, '.git'))) { root = d; break; } if (path.dirname(d) === d) break; }
  const page = '/' + path.relative(root, abs).split(path.sep).filter(Boolean).map(encodeURIComponent).join('/') + (isFile ? '' : '/');
  const server = http.createServer((req, res) => {
    let rel = decodeURIComponent(req.url.split('?')[0]);
    let f = path.join(root, rel);
    if (!f.startsWith(root)) { res.writeHead(403); return res.end(); }
    try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); } catch {}
    fs.readFile(f, (e, data) => {
      if (e) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'content-type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream' });
      res.end(data);
    });
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => { server.unref(); r(`http://127.0.0.1:${server.address().port}${page}`); }));
}

// ---------------------------------------------------------------- in the page
function layout() {
  const W = innerWidth, out = [];
  const vis = el => { const s = getComputedStyle(el), r = el.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05 && r.width > 0 && r.height > 0; };
  const name = el => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  const text = el => (el.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 40);
  const clipped = el => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o !== 'visible') return p; } return null; };
  const add = (kind, el, detail) => out.push({ kind, el: name(el), text: text(el), detail });

  if (document.documentElement.scrollWidth > W + 1) out.push({ kind: 'hscroll', detail: `scrollWidth ${document.documentElement.scrollWidth} > ${W}` });
  const all = [...document.body.querySelectorAll('*')].filter(vis);
  for (const el of all) { const r = el.getBoundingClientRect(); if (r.right > W + 1 && !clipped(el)) add('off-right', el, `right ${Math.round(r.right)} > ${W}`); }

  const texts = all.filter(el => /^(H[1-6]|P|A|BUTTON|LI|LABEL|SPAN|STRONG|EM|SMALL|DT|DD|FIGCAPTION|BLOCKQUOTE|TD|TH)$/.test(el.tagName)
    && [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()));
  for (const el of texts) {
    const s = getComputedStyle(el);
    if (s.display.startsWith('inline') && el.tagName !== 'A' && el.tagName !== 'BUTTON') continue;
    if (el.closest('.marquee, [class*="marquee"], [class*="ticker"]')) continue;
    if (el.scrollWidth > el.clientWidth + 2 && s.overflowX === 'visible' && s.whiteSpace !== 'nowrap') add('text-overflow', el, `text ${el.scrollWidth}px in a ${el.clientWidth}px box`);
  }

  const ink = el => { const rg = document.createRange(); rg.selectNodeContents(el); return rg.getBoundingClientRect(); };
  const media = all.filter(el => /^(IMG|PICTURE|VIDEO|CANVAS|IFRAME)$/.test(el.tagName) || /(^|\s)(card|media|placeholder)(\s|$|--|__)/.test(typeof el.className === 'string' ? el.className : ''));
  const heads = texts.filter(el => /^(H[1-3]|P|A|BUTTON)$/.test(el.tagName));
  const hit = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 4 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 4;
  const fixed = el => { for (let p = el; p && p !== document.body; p = p.parentElement) { const pos = getComputedStyle(p).position; if (pos === 'fixed' || pos === 'sticky') return true; } return false; };
  for (const t of heads) {
    if (fixed(t)) continue; // a sticky header passes over everything while scrolling: not an overlap
    const a = ink(t);
    for (const m of [...media, ...heads]) {
      if (m === t || m.contains(t) || t.contains(m) || fixed(m)) continue;
      const tp = getComputedStyle(m).position;
      if (m.tagName === 'IMG' && (tp === 'absolute' || tp === 'fixed') && m.closest('section, header') === t.closest('section, header') && m.getBoundingClientRect().width >= W * 0.9) continue; // full-bleed backdrop
      if (hit(a, m.getBoundingClientRect())) { add('overlap', t, `covers ${name(m)}`); break; }
    }
  }

  for (const sec of document.querySelectorAll('section')) {
    if (!vis(sec) || sec.closest('.marquee, [class*="marquee"]') || /marquee|ticker/.test(sec.className)) continue;
    const sr = sec.getBoundingClientRect(); let top = Infinity, bottom = -Infinity;
    for (const t of texts) if (sec.contains(t)) { const r = ink(t); top = Math.min(top, r.top); bottom = Math.max(bottom, r.bottom); }
    if (bottom === -Infinity) continue;
    if (sr.bottom - bottom < 16) out.push({ kind: 'tight-edge', el: name(sec), detail: `last text ${Math.round(sr.bottom - bottom)}px above the section's bottom` });
    if (top - sr.top < 16 && sec !== document.querySelector('section')) out.push({ kind: 'tight-edge', el: name(sec), detail: `first text ${Math.round(top - sr.top)}px below the section's top` });
  }

  for (const tr of document.querySelectorAll('.marquee__track, [class*="marquee"] > *, [class*="ticker"] > *')) {
    if (getComputedStyle(tr).animationName === 'none') continue;
    if (tr.scrollWidth / 2 < W) add('marquee-gap', tr, `half the row ${Math.round(tr.scrollWidth / 2)}px < screen ${W}px: repeat the items more`);
  }

  for (const img of document.images) {
    if (!vis(img) || img.loading === 'lazy' && !img.complete) continue;
    if (img.complete && img.naturalWidth === 0) { add('broken-image', img, img.currentSrc || img.src); continue; }
    const r = img.getBoundingClientRect(), fit = getComputedStyle(img).objectFit;
    // the file must cover the box (object-fit: cover crops: compare the scale on the tighter side)
    const scale = fit === 'cover' ? Math.max(r.width / img.naturalWidth, r.height / img.naturalHeight) : r.width / img.naturalWidth;
    if (scale > 1.15) add('soft-image', img, `${img.naturalWidth}×${img.naturalHeight} file shown at ${Math.round(r.width)}×${Math.round(r.height)} (×${scale.toFixed(1)}): ${(img.currentSrc || img.src).split('/').pop()}`);
  }
  return out;
}

function pageWide() {
  const out = [];
  const name = el => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  for (const h of document.querySelectorAll('h1, h2, h3')) {
    const m = h.textContent.match(/(^|[\s«(—])([А-Яа-яЁёA-Za-z]{1,2}) (?=\S)/);
    if (m) out.push({ kind: 'hanging-word', el: name(h), detail: `«${m[2]} » before a normal space` });
  }
  // contrast: own text nodes against the first solid background up the tree; text over an image or gradient is skipped
  const rgb = s => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p[3] ?? 1]; };
  const lum = ([r, g, b]) => { const f = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const blend = (top, bot) => [0, 1, 2].map(i => top[i] * top[3] + bot[i] * (1 - top[3]));
  const seen = new Set();
  for (const el of document.body.querySelectorAll('*')) {
    if (![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
    const s = getComputedStyle(el), r = el.getBoundingClientRect();
    if (s.visibility === 'hidden' || s.display === 'none' || r.width === 0 || +s.opacity < 0.05) continue;
    if (el.closest('[aria-hidden="true"], .sr-only, .visually-hidden')) continue;
    let bg = null, overImage = false, layers = [];
    for (let p = el; p; p = p.parentElement) {
      const ps = getComputedStyle(p);
      if (ps.backgroundImage !== 'none') { overImage = true; break; }
      const c = rgb(ps.backgroundColor);
      if (c && c[3] > 0) { layers.push(c); if (c[3] >= 1) { bg = c; break; } }
    }
    if (overImage) continue;
    let base = bg ?? [255, 255, 255, 1];
    for (let i = layers.length - (bg ? 2 : 1); i >= 0; i--) base = [...blend(layers[i], base), 1];
    const fg = rgb(s.color); if (!fg) continue;
    const c = blend(fg, base), L1 = lum(c), L2 = lum(base), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const size = parseFloat(s.fontSize), bold = +s.fontWeight >= 700, large = size >= 24 || (bold && size >= 18.66);
    const need = large ? 3 : 4.5;
    if (ratio < need) {
      const k = `${name(el)}|${s.color}|${base.join()}`; if (seen.has(k)) continue; seen.add(k);
      out.push({ kind: 'contrast', el: name(el), text: el.textContent.trim().replace(/\s+/g, ' ').slice(0, 40), detail: `${ratio.toFixed(2)}:1 < ${need} (${s.color} on rgb(${base.slice(0, 3).map(Math.round).join(', ')}), ${size}px)` });
    }
  }
  return out;
}

function motionLeft() {
  const out = [];
  const name = el => el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  // without scrolling, every text must be visible: reveal effects are off under reduced motion
  for (const el of document.body.querySelectorAll('h1, h2, h3, p, li, a, button')) {
    const s = getComputedStyle(el), r = el.getBoundingClientRect();
    if (s.display === 'none' || r.width === 0 || el.closest('[aria-hidden="true"], [hidden]')) continue;
    let o = 1; for (let p = el; p; p = p.parentElement) o *= +getComputedStyle(p).opacity;
    if (o < 0.1) out.push({ kind: 'reduced-motion', el: name(el), detail: `hidden (opacity ${o.toFixed(2)}) until scrolled: show it under reduced motion` });
  }
  for (const a of document.getAnimations()) {
    const t = a.effect?.getTiming?.();
    if (a.playState === 'running' && t && t.iterations === Infinity) out.push({ kind: 'reduced-motion', el: name(a.effect.target ?? document.body), detail: `endless animation ${a.animationName ?? ''} still runs` });
  }
  return out.slice(0, 20);
}

// ---------------------------------------------------------------- interaction (what agents used to script themselves)
/** each visible form, submitted empty: an error must show and the focus must move to a field (S1-T4 of a landing,
    2026-12-15: an empty submit showed nothing, the review missed it, the tester found it) */
async function forms(page) {
  const out = [];
  const n = await page.evaluate(() => document.querySelectorAll('form').length);
  for (let i = 0; i < Math.min(n, 3); i++) {
    const before = await page.evaluate(i => {
      const f = document.querySelectorAll('form')[i]; if (!f) return null;
      const r = f.getBoundingClientRect(); if (!r.width || getComputedStyle(f).display === 'none') return null;
      f.scrollIntoView({ block: 'center' });
      const btn = f.querySelector('button[type=submit], input[type=submit], button:not([type])');
      return { text: f.innerText.replace(/\s+/g, ' ').trim(), url: location.href, name: f.id ? '#' + f.id : (f.getAttribute('name') || `form ${i + 1}`), has: !!btn };
    }, i);
    if (!before || !before.has) continue;
    await page.locator('form').nth(i).locator('button[type=submit], input[type=submit], button:not([type])').first().click({ timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(500);
    const after = await page.evaluate(([i, text0]) => {
      const f = document.querySelectorAll('form')[i]; if (!f) return { gone: true };
      const a = document.activeElement;
      const invalid = [...f.querySelectorAll('input, select, textarea')].filter(x => x.matches(':invalid') || x.getAttribute('aria-invalid') === 'true').length;
      const alert = [...document.querySelectorAll('[role=alert], [aria-live]')].some(x => x.innerText.trim());
      const first = [...f.querySelectorAll('input, select, textarea')].find(x => x.matches(':invalid') || x.getAttribute('aria-invalid') === 'true');
      return { changed: f.innerText.replace(/\s+/g, ' ').trim() !== text0 || alert, invalid,
        focusField: !!a && (a === first || (!first && f.contains(a) && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName))), native: !f.noValidate && invalid > 0 };
    }, [i, before.text]);
    if (after.gone || page.url() !== before.url) continue; // it went somewhere: a real submit, nothing to judge empty
    if (!after.changed && !after.native) out.push({ kind: 'form', el: before.name, detail: 'an empty submit shows nothing: no error text, no invalid field' });
    else if (!after.changed && after.native) out.push({ kind: 'form', el: before.name, detail: 'only the browser\'s own bubbles: show errors in the page (text next to the field)' });
    if (after.invalid && !after.focusField) out.push({ kind: 'form', el: before.name, detail: 'after a failed submit the focus is not on the first wrong field' });
    await page.reload({ waitUntil: 'load' }).catch(() => {});
  }
  return out;
}

/** a phone: the header's links are visible, or a menu button shows them */
async function phoneMenu(page) {
  const st = await page.evaluate(() => {
    const vis = el => { const s = getComputedStyle(el), r = el.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0; };
    const head = document.querySelector('header'); if (!head) return null;
    const links = [...head.querySelectorAll('nav a, a[href^="#"]')];
    if (links.length < 3) return null;
    const shown = links.filter(vis).length;
    const btn = [...head.querySelectorAll('button, [role=button]')].find(b => vis(b) && (b.hasAttribute('aria-expanded') || b.hasAttribute('aria-controls') || /menu|burger|nav|toggle|меню/i.test(b.className + ' ' + b.getAttribute('aria-label') + ' ' + b.textContent)));
    if (btn) btn.setAttribute('data-page-check-menu', '');
    return { total: links.length, shown, btn: !!btn };
  });
  if (!st || st.shown >= Math.min(3, st.total)) return [];
  if (!st.btn) return [{ kind: 'menu', detail: `${st.total - st.shown} of ${st.total} header links hidden on a phone and no menu button` }];
  const btn = page.locator('[data-page-check-menu]').first();
  await btn.click({ timeout: 3000 }).catch(() => {});
  await page.waitForTimeout(400);
  const open = await page.evaluate(() => [...document.querySelectorAll('header nav a, nav a, [role=dialog] a')].filter(a => { const r = a.getBoundingClientRect(), s = getComputedStyle(a); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && r.top < innerHeight; }).length);
  return open >= 3 ? [] : [{ kind: 'menu', detail: 'the menu button does not show the links' }];
}

/** Tab through the first controls: each shows a focus ring of at least 3:1 against what is around it */
async function focusRings(page) {
  const out = [], seen = new Set();
  await page.evaluate(() => scrollTo(0, 0));
  for (let i = 0; i < 18; i++) {
    await page.keyboard.press('Tab');
    const f = await page.evaluate(() => {
      const a = document.activeElement; if (!a || a === document.body) return null;
      const s = getComputedStyle(a);
      const name = a.tagName.toLowerCase() + (a.id ? '#' + a.id : '') + (typeof a.className === 'string' && a.className.trim() ? '.' + a.className.trim().split(/\s+/)[0] : '');
      const ring = s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0 ? s.outlineColor : s.boxShadow !== 'none' ? 'shadow' : null;
      const rgb = x => { const m = x && x.match(/rgba?\(([^)]+)\)/); return m ? m[1].split(/[ ,/]+/).filter(Boolean).map(Number) : null; };
      const lum = ([r, g, b]) => { const c = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b); };
      // what is under the ring on screen (a skip link sits over the header, not over its parent): the stack at the
      // control's edge, without the control itself, then up from there to the first solid background
      const r = a.getBoundingClientRect();
      const under = document.elementsFromPoint(Math.max(0, r.left - 3), r.top + r.height / 2).find(x => x !== a && !a.contains(x)) ?? a.parentElement;
      let bg = null; for (let p = under; p && !bg; p = p.parentElement) { const c = rgb(getComputedStyle(p).backgroundColor); if (c && (c[3] ?? 1) > 0.9) bg = c; }
      bg = bg ?? [255, 255, 255];
      const oc = ring && ring !== 'shadow' ? rgb(ring) : null;
      const ratio = oc ? (Math.max(lum(oc), lum(bg)) + 0.05) / (Math.min(lum(oc), lum(bg)) + 0.05) : null;
      return { name, ring, ratio };
    });
    if (!f || seen.has(f.name)) continue;
    seen.add(f.name);
    if (!f.ring) out.push({ kind: 'focus', el: f.name, detail: 'no visible focus ring when tabbed to' });
    else if (f.ratio != null && f.ratio < 3) out.push({ kind: 'focus', el: f.name, detail: `focus ring ${f.ratio.toFixed(2)}:1 against its background (< 3:1)` });
  }
  return out;
}

// ---------------------------------------------------------------- run
(async () => {
  const { chromium } = loadPlaywright();
  const url = /^(https?|file):/.test(target) ? target : await serve(target);
  fs.mkdirSync(outDir, { recursive: true });
  const origin = new URL(url).origin;
  const browser = await launch(chromium);
  const report = { url, page: [], widths: {}, shots: [] };
  const own = u => { try { return new URL(u).origin === origin; } catch { return true; } };
  const consoleSeen = new Set();
  const note = (kind, detail) => { const k = kind + detail; if (!consoleSeen.has(k)) { consoleSeen.add(k); report.page.push({ kind, detail }); } };

  const open = async (w, opts = {}) => {
    const page = await browser.newPage({ viewport: { width: w, height: w < 800 ? 800 : 900 }, ...opts });
    page.on('pageerror', e => note('console', String(e.message || e).slice(0, 300)));
    // «Failed to load resource» repeats what the response handler reports with the URL
    page.on('console', m => { if (m.type() !== 'error' || /^Failed to load resource/.test(m.text())) return; const at = m.location()?.url || ''; note(own(at) || !at ? 'console' : 'third-party', `${m.text().slice(0, 240)}${at ? ' @ ' + at.slice(0, 100) : ''}`); });
    page.on('response', r => { if (r.status() >= 400) note(own(r.url()) ? 'console' : 'third-party', `HTTP ${r.status()} ${r.url().slice(0, 160)}`); });
    page.on('requestfailed', r => { const why = r.failure()?.errorText ?? ''; if (/ERR_ABORTED/.test(why)) return; note(own(r.url()) ? 'console' : 'third-party', `failed ${why} ${r.url().slice(0, 160)}`); });
    await page.goto(url, { waitUntil: 'load', timeout: 60000 });
    await page.waitForLoadState('networkidle', { timeout: 2500 }).catch(() => {}); // map or chat widgets never go idle
    await page.evaluate(() => document.fonts.ready);
    return page;
  };

  // all widths at once (each is its own page); the reduced-motion pass runs alongside
  const one = async (w) => {
    const page = await open(w);
    // scroll through: reveal effects finish; frames are taken on the way down
    const frames = FRAMES.has(w) && !noShots;
    const H = await page.evaluate(() => innerHeight);
    let n = 0;
    for (let y = 0; ; y += frames ? H : H / 2) {
      const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      await page.evaluate(v => scrollTo(0, v), Math.min(y, max));
      await page.waitForTimeout(frames ? 300 : 120);
      if (frames && n < 12) { const f = path.join(outDir, `${w}-${n++}.png`); await page.screenshot({ path: f }); report.shots.push(f); }
      if (y >= max) break;
    }
    if (!frames && !noShots) { await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(300); const f = path.join(outDir, `${w}-0.png`); await page.screenshot({ path: f }); report.shots.push(f); }
    report.widths[w] = await page.evaluate(layout);
    if (w === WIDTHS[WIDTHS.length - 1]) {
      report.page.push(...await page.evaluate(pageWide));
      const failed = await page.evaluate(() => [...document.fonts].filter(f => f.status === 'error').map(f => `${f.family} ${f.weight} ${f.style}`));
      for (const f of failed) report.page.push({ kind: 'fonts', detail: `failed to load: ${f}` });
    }
    await page.close();
  };
  // reduced motion: a phone, no scrolling
  const still = async () => {
    const rm = await open(Math.min(...WIDTHS), { reducedMotion: 'reduce' });
    await rm.waitForTimeout(800);
    report.page.push(...await rm.evaluate(motionLeft));
    await rm.close();
  };
  // clicks and keys: forms and focus on a desktop page, the menu on a phone
  const act = async () => {
    if (!WIDTHS.some(w => w >= 1024) && !WIDTHS.some(w => w < 600)) return;
    if (WIDTHS.some(w => w >= 1024)) { const pg = await open(1440); report.page.push(...await forms(pg).catch(e => [{ kind: 'form', detail: 'check failed: ' + e.message.slice(0, 120) }]), ...await focusRings(pg).catch(e => [{ kind: 'focus', detail: 'check failed: ' + e.message.slice(0, 120) }])); await pg.close(); }
    if (WIDTHS.some(w => w < 600)) { const pg = await open(390); report.page.push(...await phoneMenu(pg).catch(e => [{ kind: 'menu', detail: 'check failed: ' + e.message.slice(0, 120) }])); await pg.close(); }
  };
  await Promise.all([...WIDTHS.map(one), still(), act()]);
  report.shots.sort((x, y) => x.localeCompare(y, 'en', { numeric: true }));
  report.widths = Object.fromEntries(WIDTHS.map(w => [w, report.widths[w]]));
  await browser.close();

  fs.writeFileSync(path.join(outDir, 'page-check.json'), JSON.stringify(report, null, 1));
  const count = (xs, k) => xs.filter(i => i.kind === k).length;
  const own_ = report.page.filter(i => i.kind !== 'third-party');
  const lines = [];
  const fmt = i => `${i.kind} ${i.el ?? ''} ${i.text ? '«' + i.text + '» ' : ''}${i.detail ?? ''}`;
  // a finding seen at every width is printed once
  const ws = Object.keys(report.widths), key = i => `${i.kind}|${i.el}|${i.text}|${i.kind === 'broken-image' || i.kind === 'soft-image' ? i.detail : ''}`;
  const hits = new Map();
  for (const w of ws) for (const k of new Set(report.widths[w].map(key))) hits.set(k, (hits.get(k) ?? 0) + 1);
  const every = new Set(ws.length > 1 ? [...hits].filter(([, n]) => n === ws.length).map(([k]) => k) : []);
  if (every.size) lines.push(`every width: ${[...new Map(report.widths[ws[0]].filter(i => every.has(key(i))).map(i => [key(i), i])).values()].map(fmt).join('\n        ')}`);
  for (const w of ws) { const xs = report.widths[w].filter(i => !every.has(key(i))); lines.push(`${w}px: ${xs.length ? xs.map(fmt).join('\n        ') : 'clean'}`); }
  lines.push(`page: ${own_.length ? own_.map(fmt).join('\n      ') : 'clean'}`);
  const tp = count(report.page, 'third-party');
  if (tp) lines.push(`third-party (other sites' widgets, not the page's code): ${tp}, see page-check.json`);
  if (report.shots.length) lines.push(`screenshots (${report.shots.length}): ${outDir}`);
  console.log(lines.join('\n'));
  process.exit(0);
})().catch(e => { console.log('page-check failed: ' + (e.stack || e)); process.exit(1); });
