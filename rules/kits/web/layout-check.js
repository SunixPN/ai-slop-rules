/* Layout check: measures what eyes miss on screenshots, at every width the page will meet.
   Copy this file into your tools folder in the system temp (base/tools.md), next to Playwright, and run:
     node layout-check.js <url> [shots folder]          e.g. node layout-check.js http://localhost:4321/ C:/Temp/slop-x/shots
   It opens the page at 360, 390, 768, 1440 and 1920 px, scrolls it through (so reveal animations finish), saves a
   full-page screenshot per width and prints JSON: { "page": [issues for every width], "<width>": [issues] }. Every issue is a bug until shown otherwise:
     hscroll      the page scrolls sideways
     off-right    an element sticks out past the right edge (cut-off phone numbers, menus, images)
     text-overflow  a text is wider than its own box — it runs into the next column (big headlines on wide screens:
                  a font size in vw keeps growing while the container stops)
     overlap      a text covers an image, a card or another text it is not part of
     tight-edge   text closer than 16 px to the top or bottom edge of its section (a row glued to the next block)
     marquee-gap  a marquee row is shorter than two screens: an empty stretch shows on wide screens
     hanging-word a one- or two-letter word followed by a normal space in a heading: use &nbsp; («В&nbsp;состоянии»)
   A designed overlap (text on a photo with a scrim) is fine: say so in the report with the screenshot. */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

function check() {
  const W = innerWidth, out = [];
  const vis = el => { const s = getComputedStyle(el), r = el.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05 && r.width > 0 && r.height > 0; };
  const name = el => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  const text = el => (el.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 40);
  const clipped = el => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o !== 'visible') return p; } return null; };
  const add = (kind, el, detail) => out.push({ kind, el: name(el), text: text(el), detail });

  if (document.documentElement.scrollWidth > W + 1) out.push({ kind: 'hscroll', detail: `scrollWidth ${document.documentElement.scrollWidth} > ${W}` });

  const all = [...document.body.querySelectorAll('*')].filter(vis);
  for (const el of all) {
    const r = el.getBoundingClientRect();
    if (r.right > W + 1 && !clipped(el)) add('off-right', el, `right ${Math.round(r.right)} > ${W}`);
  }

  // texts: leaf-ish elements with their own words
  const texts = all.filter(el => /^(H[1-6]|P|A|BUTTON|LI|LABEL|SPAN|STRONG|EM|SMALL|DT|DD|FIGCAPTION|BLOCKQUOTE|TD|TH)$/.test(el.tagName)
    && [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()));
  for (const el of texts) {
    const s = getComputedStyle(el);
    if (s.display.startsWith('inline') && el.tagName !== 'A' && el.tagName !== 'BUTTON') continue;
    if (el.closest('.marquee, [class*="marquee"], [class*="ticker"]')) continue;
    if (el.scrollWidth > el.clientWidth + 2 && s.overflowX === 'visible' && s.whiteSpace !== 'nowrap')
      add('text-overflow', el, `text ${el.scrollWidth}px in a ${el.clientWidth}px box`);
  }

  // overlap: a text's ink box vs media, cards and other texts that are not its ancestors or descendants
  const ink = el => { const rg = document.createRange(); rg.selectNodeContents(el); return rg.getBoundingClientRect(); };
  const media = all.filter(el => /^(IMG|PICTURE|VIDEO|CANVAS|IFRAME)$/.test(el.tagName) || /(^|\s)(card|media|placeholder)(\s|$|--|__)/.test(typeof el.className === 'string' ? el.className : ''));
  const heads = texts.filter(el => /^(H[1-3]|P|A|BUTTON)$/.test(el.tagName));
  const hit = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 4 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 4;
  for (const t of heads) {
    const a = ink(t);
    for (const m of [...media, ...heads]) {
      if (m === t || m.contains(t) || t.contains(m)) continue;
      const tp = getComputedStyle(m).position;
      if (m.tagName === 'IMG' && (tp === 'absolute' || tp === 'fixed') && m.closest('section, header') === t.closest('section, header') && m.getBoundingClientRect().width >= W * 0.9) continue; // full-bleed backdrop
      if (hit(a, m.getBoundingClientRect())) { add('overlap', t, `covers ${name(m)}`); break; }
    }
  }

  // tight edges: text hugging the top or bottom of its section
  for (const sec of document.querySelectorAll('main > section, body > section, main > div > section, section')) {
    if (!vis(sec) || sec.closest('.marquee, [class*="marquee"]') || /marquee|ticker/.test(sec.className)) continue;
    const sr = sec.getBoundingClientRect(); let top = Infinity, bottom = -Infinity;
    for (const t of texts) if (sec.contains(t)) { const r = ink(t); top = Math.min(top, r.top); bottom = Math.max(bottom, r.bottom); }
    if (bottom === -Infinity) continue;
    if (sr.bottom - bottom < 16) out.push({ kind: 'tight-edge', el: name(sec), detail: `last text ${Math.round(sr.bottom - bottom)}px above the section's bottom` });
    if (top - sr.top < 16 && sec !== document.querySelector('section')) out.push({ kind: 'tight-edge', el: name(sec), detail: `first text ${Math.round(top - sr.top)}px below the section's top` });
  }

  // marquee rows: doubled content must be at least two screens wide
  for (const tr of document.querySelectorAll('.marquee__track, [class*="marquee"] > *, [class*="ticker"] > *')) {
    if (getComputedStyle(tr).animationName === 'none') continue;
    if (tr.scrollWidth / 2 < W) add('marquee-gap', tr, `half the row ${Math.round(tr.scrollWidth / 2)}px < screen ${W}px: repeat the items more`);
  }

  // hanging short words in headings (Russian typography)
  for (const h of document.querySelectorAll('h1, h2, h3')) {
    const m = h.textContent.match(/(^|[\s«(—])([А-Яа-яЁёA-Za-z]{1,2}) (?=\S)/);
    if (m && vis(h)) add('hanging-word', h, `«${m[2]} » before a normal space`);
  }
  return out;
}

(async () => {
  const [url, shots] = process.argv.slice(2);
  if (!url) { console.log('usage: node layout-check.js <url> [shots folder]'); process.exit(1); }
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const browser = await chromium.launch();
  const report = {};
  for (const w of [360, 390, 768, 1440, 1920]) {
    const page = await browser.newPage({ viewport: { width: w, height: w < 800 ? 800 : 1000 } });
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    page.on('console', m => m.type() === 'error' && errors.push(m.text()));
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += innerHeight / 2) { scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } scrollTo(0, 0); await new Promise(r => setTimeout(r, 600)); });
    const found = (await page.evaluate(check)).concat(errors.map(e => ({ kind: 'console', detail: e })));
    // width-independent findings once, under "page"
    report.page ??= found.filter(i => i.kind === 'hanging-word');
    report[w] = found.filter(i => i.kind !== 'hanging-word');
    if (shots) await page.screenshot({ path: path.join(shots, `${w}.png`), fullPage: true });
    await page.close();
  }
  await browser.close();
  console.log(JSON.stringify(report, null, 1));
})();
