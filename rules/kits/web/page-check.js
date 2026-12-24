/* Run from shared tools. See README for --pages, --serve, --flow and exit codes. */
const { spawn, execFile } = require('child_process');
const { setTimeout: delay } = require('timers/promises');
const fs = require('fs');
const path = require('path');
const http = require('http');

const args = process.argv.slice(2);
function flag(name) {
  const i = args.indexOf(name);
  if (i < 0) return null;
  if (!args[i + 1] || args[i + 1].startsWith('--')) return null; // leave invalid flags for usage
  return args.splice(i, 2)[1];
}
const noShots = args.includes('--no-shots'); if (noShots) args.splice(args.indexOf('--no-shots'), 1);
const win = process.platform === 'win32';
const local = p => win ? p.replace(/^\/([a-z])\//i, '$1:/') : p;
const staticRoot = flag('--root');
const command = flag('--serve'), address = flag('--url'), pages = flag('--pages'), flow = flag('--flow');
const WIDTHS = [...new Set((flag('--widths') ?? '360,390,768,1440,1920').split(',').map(Number))];
const FRAMES = new Set([390, 1440]);
const [target, output, extra] = address ? [address, ...args] : args;
const outDir = local(output || '.');
const reportPath = path.join(outDir, 'page-check.json');

function loadPlaywright() {
  for (const name of ['playwright', 'playwright-core']) {
    try { return require(require.resolve(name, { paths: [process.cwd(), __dirname, path.join(require('os').tmpdir(), 'ai-slop-tools', 'shared')] })); } catch {}
  }
  throw Error('Playwright not found: run npm i playwright-core in the shared tools folder.');
}

async function launch(chromium) {
  for (const o of [{}, { channel: 'chrome' }, { channel: 'msedge' }]) {
    try { return await chromium.launch(o); } catch {}
  }
  throw Error('No browser: install Chrome or Edge, or run npx playwright install chromium.');
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.mp4': 'video/mp4', '.webm': 'video/webm' };
/** a folder or a file: a static server on a free port; returns the page URL */
async function serve(p, cleanup) {
  // the root is the project (the nearest folder with .git), so links like ../photos/ work as on the site
  const abs = await fs.promises.realpath(p), isFile = fs.statSync(abs).isFile();
  let root = isFile ? path.dirname(abs) : abs;
  if (staticRoot) {
    root = await fs.promises.realpath(local(staticRoot));
    const rel = path.relative(root, abs);
    if (!fs.statSync(root).isDirectory() || rel === '..' || rel.startsWith('..' + path.sep) || path.isAbsolute(rel))
      throw Error('--root must be a directory containing the target');
  } else for (let d = root; ; d = path.dirname(d)) { if (fs.existsSync(path.join(d, '.git'))) { root = d; break; } if (path.dirname(d) === d) break; }
  const rel = path.relative(root, abs).split(path.sep).filter(Boolean).map(encodeURIComponent).join('/');
  const server = http.createServer(async (req, res) => {
    try {
      let f = path.join(root, decodeURIComponent(req.url.split('?')[0]));
      if ((await fs.promises.stat(f)).isDirectory()) f = path.join(f, 'index.html');
      const relative = path.relative(root, await fs.promises.realpath(f));
      if (path.isAbsolute(relative) || relative === '..' || relative.startsWith('..' + path.sep)) return res.writeHead(403).end();
      const data = await fs.promises.readFile(f);
      res.writeHead(200, { 'content-type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream' });
      res.end(data);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  cleanup.push(() => { server.close(); server.closeAllConnections(); });
  return 'http://127.0.0.1:' + server.address().port + '/' + rel + (rel && !isFile ? '/' : '');
}

async function startProject(cleanup) {
  if (!/^https?:\/\//i.test(address)) throw Error('Expected an HTTP(S) --url');
  if (await probe(address)) throw Error('--url already responds before --serve: ' + address);
  const child = spawn(command, { shell: true, detached: !win, windowsHide: true, stdio: 'ignore' });
  await new Promise((resolve, reject) => child.once('error', reject).once('spawn', resolve));
  cleanup.push(async () => {
    if (win) {
      if (child.exitCode === null && !child.signalCode)
        await require('util').promisify(execFile)('taskkill.exe', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true });
    } else {
      try { process.kill(-child.pid, 'SIGKILL'); } catch (e) { if (e.code !== 'ESRCH') throw e; }
    }
  });
  return child;
}

async function probe(url) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(800), redirect: 'manual' });
    await response.body?.cancel();
    return response.status;
  } catch { return 0; }
}

async function ready(url, child) {
  const until = Date.now() + (child ? 10000 : 2000);
  do {
    if (child && (child.exitCode !== null || child.signalCode)) throw Error('--serve exited before responding at ' + url);
    const status = await probe(url);
    if (status && (!child || status < 400)) return;
    await delay(150);
  } while (Date.now() < until);
  throw Error('Server did not become ready at ' + url);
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

function pageWide(within) {
  const out = [], root = (within && document.querySelector(within)) || document.body;
  const name = el => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  for (const h of root.querySelectorAll('h1, h2, h3')) {
    // Look ahead so consecutive short words share a separator. Show invisible spaces explicitly.
    const text = h.textContent.trim();
    const gap = /(?<=(?:^|[\s«(—])[А-Яа-яЁёA-Za-z]{1,2}) (?=\S)/g;
    const at = text.search(gap);
    if (at >= 0) {
      const start = Math.max(0, at - 32);
      const sample = s => s.slice(start, start + 96).replaceAll('\u00a0', '&nbsp;');
      out.push({ kind: 'hanging-word', el: name(h), text: sample(text),
        detail: 'Use NBSP after short words: ' + sample(text.replace(gap, '\u00a0')) });
    }
  }
  // contrast: own text nodes against the first solid background up the tree; text over an image or gradient is skipped
  const rgb = s => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p[3] ?? 1]; };
  const lum = ([r, g, b]) => { const f = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const blend = (top, bot) => [0, 1, 2].map(i => top[i] * top[3] + bot[i] * (1 - top[3]));
  const seen = new Set();
  for (const el of root.querySelectorAll('*')) {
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

/** motion the browser repaints on every frame instead of moving a layer: it lags on ordinary laptops while the agent's
    headless check looks fine (a landing's hero, 2026-12-20: SMIL comets with drop-shadow, a 900px blurred glow and a
    sticky backdrop-filter header) */
function heavyMotion() {
  const out = [];
  const name = el => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  const seen = new Set();
  const add = (el, detail) => { const k = name(el) + detail; if (!seen.has(k)) { seen.add(k); out.push({ kind: 'heavy-motion', el: name(el), detail }); } };
  const smil = document.querySelectorAll('animate, animateMotion, animateTransform, set');
  if (smil.length) add(smil[0].closest('svg') ?? smil[0], `${smil.length} SVG (SMIL) animation(s): repainted on the CPU every frame; use CSS transform/opacity`);
  const cheap = new Set(['transform', 'opacity', 'translate', 'rotate', 'scale', 'offset', 'computedOffset', 'easing', 'composite']);
  for (const a of document.getAnimations()) {
    const el = a.effect?.target; if (!el || a.playState !== 'running' || !a.effect.getKeyframes) continue;
    const props = [...new Set(a.effect.getKeyframes().flatMap(k => Object.keys(k)).filter(p => !cheap.has(p)).map(p => p.replace(/[A-Z]/g, c => '-' + c.toLowerCase())))];
    const t = a.effect.getTiming(), long = t.iterations === Infinity || +t.duration * (t.iterations || 1) >= 1000;
    if (props.length && long) add(el, `animates ${props.join(', ')} (${a.animationName ?? 'script'}): only transform and opacity stay off the main thread`);
    const f = getComputedStyle(el).filter;
    if (/blur|drop-shadow/.test(f) && t.iterations === Infinity) add(el, `endless animation on an element with filter ${f.slice(0, 60)}: the filter is redrawn every frame`);
  }
  for (const el of document.body.querySelectorAll('*')) {
    const s = getComputedStyle(el), r = el.getBoundingClientRect();
    if (/blur/.test(s.backdropFilter || s.webkitBackdropFilter || '') && /sticky|fixed/.test(s.position))
      add(el, `${s.position} with backdrop-filter ${s.backdropFilter}: the page under it is re-blurred on every scroll frame; use a solid or translucent background`);
    const m = s.filter.match(/blur\((\d+(?:\.\d+)?)px\)/);
    if (m && +m[1] >= 8 && r.width * r.height > 250000 && el.getAnimations({ subtree: true }).length)
      add(el, `filter ${m[0]} on a ${Math.round(r.width)}×${Math.round(r.height)} area that animates: use a pre-blurred image or a soft radial-gradient`);
  }
  return out.slice(0, 12);
}

function motionLeft() {
  const out = [];
  const name = el => el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  // without scrolling, every text must be visible: reveal effects are off under reduced motion
  for (const el of document.body.querySelectorAll('h1, h2, h3, p, li, a, button')) {
    const s = getComputedStyle(el), r = el.getBoundingClientRect();
    if (s.display === 'none' || r.width === 0 || el.closest('[aria-hidden="true"], [hidden]')) continue;
    if (el.tagName === 'BUTTON' && !el.innerText.trim()) continue; // an icon button that shows on hover, not a text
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
      // Measure newly displayed error text before reload, including nowrap and clipped wrappers.
      const messages = [...f.querySelectorAll('*'), ...document.querySelectorAll('[role=alert], [aria-live]')];
      const overflow = messages.some(el => {
        if (!el.getClientRects().length) return false;
        return [...el.childNodes].some(node => {
          if (node.nodeType !== 3 || !node.textContent.trim() || text0.includes(node.textContent.trim().replace(/\s+/g, ' '))) return false;
          const range = document.createRange();
          range.selectNodeContents(node);
          const r = range.getBoundingClientRect();
          if (r.left < -2 || r.right > innerWidth + 2) return true;
          for (let box = el; box && box !== document.body; box = box.parentElement) {
            const s = getComputedStyle(box), b = box.getBoundingClientRect();
            if (s.display === 'inline' || !b.width) continue;
            if (r.left < b.left - 2 || r.right > b.right + 2) return true;
            if (s.overflowY !== 'visible' && (r.top < b.top - 2 || r.bottom > b.bottom + 2)) return true;
          }
          return false;
        });
      });
      return { overflow, changed: f.innerText.replace(/\s+/g, ' ').trim() !== text0 || alert, invalid,
        // a real field hidden under its own look (controls.js) hands the focus to the visible one beside it
        focusField: !!a && (a === first || (!!first && first.getBoundingClientRect().width < 4 && first.parentElement !== f && first.parentElement.contains(a)) || (!!first && first.nextElementSibling?.contains(a)) || (!first && f.contains(a) && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName))), native: !f.noValidate && invalid > 0 };
    }, [i, before.text]);
    if (after.gone || page.url() !== before.url) continue; // it went somewhere: a real submit, nothing to judge empty
    if (after.overflow) out.push({ kind: 'form', el: before.name, detail: 'validation message does not fit its field' });
    if (!after.changed && !after.native) out.push({ kind: 'form', el: before.name, detail: 'an empty submit shows nothing: no error text, no invalid field' });
    else if (!after.changed && after.native) out.push({ kind: 'form', el: before.name, detail: 'only the browser\'s own bubbles: show errors in the page (text next to the field)' });
    if (after.invalid && !after.focusField) out.push({ kind: 'form', el: before.name, detail: 'after a failed submit the focus is not on the first wrong field' });
    await page.reload({ waitUntil: 'load' }).catch(() => {});
  }
  return out;
}

/** the fields' open part: what a screenshot of a resting page never shows (owner, 2026-12-24: designed fields, but every
    list and calendar the browser's own). `native`: report what the browser draws itself */
async function controls(page, width, native, shots) {
  const out = [];
  if (native) out.push(...await page.evaluate(() => {
    const said = new Map();
    for (const el of document.querySelectorAll('select, input[type=date], input[type=time], input[type=datetime-local], input[type=month], input[type=week], input[list], input[type=checkbox], input[type=radio]')) {
      const s = getComputedStyle(el), r = el.getBoundingClientRect();
      let o = 1; for (let p = el; p; p = p.parentElement) o *= +getComputedStyle(p).opacity;
      if (s.visibility === 'hidden' || r.width < 4 || r.height < 4 || o < 0.05 || (s.clipPath !== 'none' && /absolute|fixed/.test(s.position))) continue;
      const tick = /^(checkbox|radio)$/.test(el.type);
      if (tick ? s.appearance === 'none' || s.accentColor !== 'auto' : s.appearance === 'base-select') continue;
      const what = el.tagName === 'SELECT' ? 'select' : el.list ? 'input with a datalist' : 'input type=' + el.type;
      const where = el.id ? '#' + el.id : el.name ? '[name=' + el.name + ']' : ''; said.set(what, [...(said.get(what) ?? []), where].filter(Boolean));
    }
    return [...said].map(([what, at]) => ({ kind: 'native-control', el: what, detail: (/checkbox|radio/.test(what) ? 'default browser look' : 'the browser draws its open part') + (at.length ? ' (' + at.slice(0, 5).join(', ') + (at.length > 5 ? ', …' : '') + ')' : '') + ': design it (kits/web/controls.js, controls.css)' }));
  }));
  const n = await page.evaluate(() => {
    const vis = el => { const s = getComputedStyle(el), r = el.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05 && r.width > 3 && r.height > 3; };
    const all = [...document.querySelectorAll('[role=combobox], [aria-haspopup=listbox], [aria-haspopup=grid], [aria-haspopup=dialog]')].filter(el => el.tagName !== 'SELECT' && vis(el) && !el.disabled
      && (el.getAttribute('aria-haspopup') !== 'dialog' || el.getAttribute('role') === 'combobox' || !!el.parentElement.querySelector('input')));
    all.slice(0, 6).forEach((el, i) => el.setAttribute('data-page-check-ctl', i));
    return Math.min(all.length, 6);
  });
  for (let i = 0; i < n; i++) {
    const at = `[data-page-check-ctl="${i}"]`;
    await page.evaluate(s => document.querySelector(s)?.scrollIntoView({ block: 'center', behavior: 'instant' }), at);
    const name = await page.evaluate(s => { const el = document.querySelector(s); if (!el) return null; const label = (el.getAttribute('aria-labelledby') ?? '').split(/\s+/).map(x => x && document.getElementById(x)?.textContent.trim()).filter(Boolean).join(' ') || el.getAttribute('aria-label') || el.innerText || ''; return el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (label ? ' «' + label.trim().replace(/\s+/g, ' ').slice(0, 40) + '»' : ''); }, at);
    if (!name) continue;
    const add = (kind, detail) => out.push({ kind, el: name, detail: width + 'px: ' + detail });
    await page.evaluate(() => { window.__openBefore = new Set([...document.querySelectorAll('[role=listbox], [role=dialog], [role=grid], dialog[open]')].filter(x => x.getClientRects().length)); });
    const clicked = await page.locator(at).click({ timeout: 2000 }).then(() => true, () => false);
    if (!clicked) { add('control', 'cannot be clicked: something covers it'); continue; }
    await page.waitForTimeout(350);
    const st = await page.evaluate(s => {
      const el = document.querySelector(s); if (!el) return null;
      const vis = x => { const c = getComputedStyle(x), r = x.getBoundingClientRect(); return c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > 0.05 && r.width > 3 && r.height > 3; };
      const ids = ((el.getAttribute('aria-controls') ?? '') + ' ' + (el.getAttribute('aria-owns') ?? '')).split(/\s+/).filter(Boolean);
      const pop = [...ids.map(x => document.getElementById(x)), ...document.querySelectorAll('[role=listbox], [role=dialog], [role=grid], dialog[open]')].filter((x, i) => i < ids.length || !window.__openBefore?.has(x)).find(x => x && x !== el && vis(x));
      if (!pop) return { none: true };
      document.querySelectorAll('[data-page-check-pop]').forEach(x => x.removeAttribute('data-page-check-pop')); pop.setAttribute('data-page-check-pop', '');
      const r = pop.getBoundingClientRect(), d = 12;
      const cut = [[r.left + d, r.top + d], [r.right - d, r.top + d], [r.left + d, r.bottom - d], [r.right - d, r.bottom - d]]
        .filter(([x, y]) => x > 0 && x < innerWidth && y > 0 && y < innerHeight).some(([x, y]) => { const hit = document.elementFromPoint(x, y); return !hit || !(pop.contains(hit) || hit.contains(pop) && getComputedStyle(pop).pointerEvents === 'none'); });
      return { off: r.left < -1 || r.right > innerWidth + 1, cut };
    }, at);
    if (!st || st.none) { add('control', 'a click opens no visible list or calendar (aria-controls, role=listbox / dialog)'); continue; }
    if (shots) { const f = path.join(shots.dir, `${width}-open-${i}.png`); await page.screenshot({ path: f }); shots.list.push(f); }
    if (st.off) add('control', 'the open part goes off the side of the screen');
    if (st.cut) add('control', 'the open part is cut off or covered');
    for (const f of (await page.evaluate(pageWide, '[data-page-check-pop]')).filter(f => f.kind === 'contrast')) out.push({ ...f, detail: 'open ' + name + ': ' + f.detail });
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    const after = await page.evaluate(() => { const p = document.querySelector('[data-page-check-pop]'); const c = p && getComputedStyle(p); return { open: !!p && c.display !== 'none' && c.visibility !== 'hidden' && +c.opacity > 0.05 && p.getBoundingClientRect().height > 3, lost: document.activeElement === document.body }; });
    if (after.open) { add('control', 'Esc does not close the open part'); await page.mouse.click(2, 2); await page.waitForTimeout(200); }
    else if (after.lost) add('control', 'after Esc the focus is lost instead of going back to the field');
  }
  if (n) await page.reload({ waitUntil: 'load' }).catch(() => {});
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
      let s = getComputedStyle(a);
      // an input inside a composed field: the ring may be on the field around it
      const line = x => x.outlineStyle !== 'none' && parseFloat(x.outlineWidth) > 0 && !/^(transparent|rgba\(.*, 0\))$/.test(x.outlineColor);
      const has = x => line(x) || x.boxShadow !== 'none';
      if (a.tagName === 'INPUT' && !has(s)) for (let p = a.parentElement, n = 0; p && n < 2 && p.tagName !== 'FORM'; p = p.parentElement, n++) if (has(getComputedStyle(p)) && p.matches(':focus-within')) { s = getComputedStyle(p); break; }
      const name = a.tagName.toLowerCase() + (a.id ? '#' + a.id : '') + (typeof a.className === 'string' && a.className.trim() ? '.' + a.className.trim().split(/\s+/)[0] : '');
      let ring = line(s) ? s.outlineColor : s.boxShadow !== 'none' ? 'shadow' : null;
      // a field may answer in its own way (a line that runs, a plate that clears): compare it with itself at rest
      if (!ring) {
        const near = []; for (let p = a; p && near.length < 4 && p.tagName !== 'FORM' && p !== document.body; p = p.parentElement) near.push(p);
        const look = () => near.flatMap(el => ['', '::before', '::after'].map(x => { const c = getComputedStyle(el, x); return [c.borderColor, c.borderWidth, c.backgroundColor, c.backgroundSize, c.backgroundImage, c.boxShadow, c.transform, c.scale, c.opacity, c.width].join(); })).join('|');
        const css = document.createElement('style'); css.textContent = '*, *::before, *::after { transition: none !important; animation: none !important }'; document.head.append(css);
        const on = look(); a.blur(); const off = look(); a.focus({ preventScroll: true, focusVisible: true }); css.remove();
        if (on !== off) ring = 'shadow';
      }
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
async function runFlow(browser, base, steps) {
  const page = await browser.newPage({ viewport: { width: WIDTHS[0], height: 800 } });
  page.setDefaultTimeout(4000);
  const errors = [], shots = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const locate = s => s.role ? page.getByRole(s.role, { name: s.name })
    : s.text ? page.getByText(s.text) : page.locator(s.selector);
  const shot = async n => {
    const file = path.join(outDir, '_flow', n + '.png');
    await page.screenshot({ path: file, timeout: 3000 });
    shots.push(file);
    return file;
  };
  for (const [i, s] of steps.entries()) {
    try {
      switch (s.action) {
        case 'open': {
          if (!s.url) throw Error('Missing URL');
          const response = await page.goto(new URL(s.url, base).href);
          if (response && !response.ok()) throw Error('HTTP ' + response.status());
          break;
        }
        case 'click': await locate(s).click(); break;
        case 'fill': await locate(s).fill(s.value); break;
        case 'select': await locate(s).selectOption(s.value); break;
        case 'press': await (s.selector ? locate(s) : page.keyboard).press(s.key); break;
        case 'wait': await locate(s).waitFor({ state: 'visible' }); break;
        case 'expect':
          if (s.url) await page.waitForURL(new URL(s.url, base).href);
          if (s.text || s.selector || s.role) await locate(s).waitFor({ state: 'visible' });
          if (s.noConsoleErrors && errors.length) throw Error(errors.join(' | '));
          if (!(s.url || s.text || s.selector || s.role || s.noConsoleErrors)) throw Error('Missing expectation');
          break;
        case 'shot': await shot(i + 1); break;
        default: throw Error('Unknown action');
      }
    } catch (e) {
      const screenshot = await shot('error-' + (i + 1)).catch(err => 'unavailable: ' + err.message);
      const body = await page.locator('body').innerText({ timeout: 500 }).catch(() => '');
      const detail = 'Step ' + (i + 1) + ' expected ' + JSON.stringify(s) + ', saw ' + page.url() + ' ' +
        body.replace(/\s+/g, ' ').slice(0, 180) + ' (' + e.message.slice(0, 300) + '), screenshot: ' + screenshot;
      return { file: flow, shots, step: i + 1, error: detail, screenshot };
    }
  }
  return { file: flow, shots, steps: steps.length };
}

async function audit(browser, url, outDir) {
  const origin = new URL(url).origin;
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
    await page.goto(url, { waitUntil: 'load', timeout: 15000 });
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
      report.page.push(...await page.evaluate(pageWide), ...await page.evaluate(heavyMotion));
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
  // Use the selected phone and desktop widths for empty submits.
  const act = async () => {
    if (!WIDTHS.some(w => w >= 1024) && !WIDTHS.some(w => w < 600)) return;
    const desktop = WIDTHS.includes(1440) ? 1440 : WIDTHS.find(w => w >= 1024);
    const phone = WIDTHS.includes(390) ? 390 : WIDTHS.find(w => w < 600);
    await Promise.all([desktop, phone].filter(Boolean).map(async width => {
      const pg = await open(width);
      report.page.push(...await controls(pg, width, width === desktop, noShots ? null : { dir: outDir, list: report.shots }).catch(e => [{ kind: 'control', detail: 'check failed: ' + e.message.slice(0, 120) }]));
      const errors = await forms(pg).catch(e => [{ kind: 'form', detail: 'check failed: ' + e.message.slice(0, 120) }]);
      for (const error of errors) report.page.push({ ...error, width, detail: width + 'px: ' + error.detail });
      if (width === desktop) report.page.push(...await focusRings(pg).catch(e => [{ kind: 'focus', detail: 'check failed: ' + e.message.slice(0, 120) }]));
      await pg.close();
    }));
    if (WIDTHS.some(w => w < 600)) { const pg = await open(WIDTHS.find(w => w < 600)); report.page.push(...await phoneMenu(pg).catch(e => [{ kind: 'menu', detail: 'check failed: ' + e.message.slice(0, 120) }])); await pg.close(); }
  };
  await Promise.all([...WIDTHS.map(one), still(), act()]);
  report.shots.sort((x, y) => x.localeCompare(y, 'en', { numeric: true }));
  report.widths = Object.fromEntries(WIDTHS.map(w => [w, report.widths[w]]));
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
  report.findings = own_.length + Object.values(report.widths).flat().length;
  console.log(url + ' (' + report.findings + ' findings)\n' + lines.join('\n'));
  return report;
}

async function main(result, cleanup) {
  if (!target || !output || extra || command && !address || args.some(a => a.startsWith('--')) ||
      WIDTHS.some(w => !Number.isInteger(w) || w <= 0))
    throw Error('Usage: node page-check.js <url|folder|file.html|--serve "command" --url address> <out> [--root folder] [--pages list|all] [--widths 390,1440] [--flow file.json] [--no-shots]');
  const steps = flow && JSON.parse(fs.readFileSync(local(flow), 'utf8').replace(/^\uFEFF/, ''));
  if (flow && (!Array.isArray(steps) || !steps.length)) throw Error('Expected a nonempty JSON array of steps');
  const remote = /^(https?|file):/i.test(target);
  if (staticRoot && (remote || command)) throw Error('--root serves a local folder or file; with --serve the project command serves it');
  const base = remote ? target : await serve(local(target), cleanup);
  if (pages === 'all' && remote) throw Error('--pages all requires a local folder');
  const names = pages === 'all' ? fs.readdirSync(local(target), { withFileTypes: true })
    .filter(f => f.isFile() && /\.html$/i.test(f.name)).map(f => encodeURIComponent(f.name)).sort()
    : pages?.split(',').map(s => s.trim()) ?? [''];
  if (!names.length || pages && names.includes('')) throw Error('No HTML pages selected');
  const urls = [...new Set(names.map(name => name ? new URL(name, base).href : base))];
  if (command) await ready(base, await startProject(cleanup));
  else if (!remote) await ready(urls[0]);
  const browser = await launch(loadPlaywright().chromium);
  cleanup.push(() => browser.close());
  const dirs = new Set(['_flow']);
  for (const url of urls) {
    const slug = new URL(url).pathname.split('/').filter(Boolean).join('_').replace(/\.html$/i, '').replace(/[^\w%-]/g, '_') || 'index';
    let dir = slug;
    for (let n = 2; dirs.has(dir.toLowerCase()); n++) dir = slug + '-' + n;
    dirs.add(dir.toLowerCase());
    const item = await audit(browser, url, path.join(outDir, dir));
    result.pages.push(item);
    result.findings += item.findings;
  }
  if (steps) {
    const run = await runFlow(browser, base, steps);
    result.flows.push(run);
    if (run.error) { result.findings++; console.log(run.error); }
  }
}

(async () => {
  const result = { pages: [], flows: [], findings: 0 }, cleanup = [];
  const fail = e => { result.error = e.message; console.log('page-check failed: ' + e.message); };
  try { await main(result, cleanup); }
  catch (e) { fail(e); }
  finally {
    for (const stop of cleanup.reverse()) {
      try { await stop(); } catch (e) { fail(e); }
    }
  }
  try {
    if (output && !output.startsWith('--')) {
      fs.mkdirSync(outDir, { recursive: true });
      const single = result.pages.length === 1 ? result.pages[0] : {};
      fs.writeFileSync(reportPath, JSON.stringify({ ...single, ...result }, null, 1));
    }
  } catch (e) { fail(e); }
  process.exitCode = result.error ? 2 : result.findings ? 1 : 0;
  console.log(`exit=${process.exitCode} pages=${result.pages.length} findings=${result.findings} flows=${result.flows.length} ${reportPath}`);
})();
