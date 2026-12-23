// Run from the shared tools folder. Network is used only at preparation time.
const fs = require('node:fs');
const path = require('node:path');
const sharp = require(require.resolve('sharp', { paths: [process.cwd()] }));
const input = { limitInputPixels: 60e6 };
const hosts = ['upload.wikimedia.org', 'thumb.wikimedia.org', 'images.pexels.com', 'pixabay.com',
  'cdn.pixabay.com', 'live.staticflickr.com', 'api.openverse.org'];
const licences = {
  Pexels: 'https://www.pexels.com/license/',
  Pixabay: 'https://pixabay.com/service/license-summary/',
  Unsplash: 'https://unsplash.com/license/',
};
const read = file => JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
const clean = s => String(s ?? '').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const safeLink = s => /^https:\/\/[^\s<>"\\]+$/i.test(s || '');
const escape = s => clean(s).replace(/[\\*_\x60[\]<>|!]/g, '\\$&');
function media(url) {
  if (!safeLink(url)) return false;
  const u = new URL(url);
  return !u.username && !u.password && !u.port && (hosts.includes(u.hostname) ||
    /^(?:farm\d+\.)?staticflickr\.com$/.test(u.hostname));
}
async function request(url, image = false, headers = {}) {
  const signal = AbortSignal.timeout(image ? 15000 : 8000);
  for (let n = 0; n < 4; n++) {
    if (image && !media(url)) throw Error('unsupported image host');
    const r = await fetch(url, { redirect: 'manual', signal, headers: {
      'User-Agent': 'Lampa-MYD-Photos/1.0 (https://github.com/SunixPN/lampa-myd)', ...headers,
    } });
    if (image && r.status >= 300 && r.status < 400 && r.headers.has('location')) {
      await r.body?.cancel();
      url = new URL(r.headers.get('location'), url).href;
      continue;
    }
    const type = r.headers.get('content-type') || '';
    if (!r.ok || !(image ? /^image\/(jpeg|png|webp|avif)/i : /application\/json/i).test(type)) {
      await r.body?.cancel();
      throw Error('HTTP ' + r.status + ' or unexpected content');
    }
    let size = 0;
    const chunks = [];
    for await (const chunk of r.body) {
      size += chunk.length;
      if (size > (image ? 30 : 3) * 1024 ** 2) throw Error('download too large');
      chunks.push(chunk);
    }
    const data = Buffer.concat(chunks);
    return image ? data : JSON.parse(data.toString());
  }
  throw Error('too many redirects');
}

function cc(url) {
  const match = /^https?:\/\/creativecommons\.org\/(licenses\/by(?:-sa)?|publicdomain\/zero)\/([1-4]\.[05])\/?$/i.exec(url);
  if (!match) return {};
  const kind = match[1].toLowerCase();
  const name = kind === 'publicdomain/zero' ? 'CC0' : kind === 'licenses/by' ? 'CC BY' : 'CC BY-SA';
  return { license: name + ' ' + match[2], terms: 'https://creativecommons.org/' + kind + '/' + match[2] + '/' };
}
const api = (base, params, headers) => request(base + '?' + new URLSearchParams(params), false, headers);
async function commons(q) {
  const j = await api('https://commons.wikimedia.org/w/api.php', {
    action: 'query', format: 'json', generator: 'search', gsrnamespace: 6,
    gsrsearch: q + ' filetype:bitmap', gsrlimit: 16, prop: 'imageinfo',
    iiprop: 'url|size|mime|extmetadata', iiurlwidth: 330,
    iiextmetadatafilter: 'Artist|LicenseUrl|LicenseShortName',
  });
  return Object.values(j.query?.pages || {}).sort((a,b) => a.index - b.index).map(p => {
    const i = p.imageinfo?.[0], m = i?.extmetadata;
    return { thumb: i?.thumburl, url: i?.url, width: i?.width, author: clean(m?.Artist?.value),
      page: i?.descriptionurl, ...cc(m?.LicenseUrl?.value) };
  });
}
async function openverse(q) {
  const j = await api('https://api.openverse.org/v1/images/', {
    q, license: 'cc0,by,by-sa', category: 'photograph', page_size: 20, mature: false,
  });
  return j.results.map(i => ({ thumb: i.thumbnail, url: i.url, width: i.width,
    author: clean(i.creator), page: i.foreign_landing_url, ...cc(i.license_url) }));
}
async function pexels(q, key) {
  const j = await api('https://api.pexels.com/v1/search', { query: q, per_page: 12 }, { Authorization: key });
  return j.photos.map(i => ({ thumb: i.src.medium, url: i.src.original, width: i.width,
    author: clean(i.photographer), page: i.url, license: 'Pexels', terms: licences.Pexels }));
}
async function pixabay(q, key) {
  const j = await api('https://pixabay.com/api/', { q, key, image_type: 'photo', safesearch: true, per_page: 12 });
  return j.hits.map(i => ({ thumb: i.webformatURL, url: i.fullHDURL || i.imageURL || i.largeImageURL,
    width: i.imageWidth, author: clean(i.user), page: i.pageURL, license: 'Pixabay', terms: licences.Pixabay }));
}
function valid(c) {
  return c.author && safeLink(c.page) && c.terms && c.license &&
    (licences[c.license] === c.terms || cc(c.terms).license === c.license);
}

async function search(dir, queries, count = 4) {
  if (!Array.isArray(queries) || !queries.length || queries.length > 12 ||
      !Number.isInteger(count) || count < 1 || count > 6) throw Error('Use 1–12 queries and 1–6 candidates per query');
  // Keep an old sheet and its ID mapping together. A new search gets its own directory.
  if (fs.existsSync(dir) && fs.readdirSync(dir).length) throw Error('Choose an empty scratch directory');
  const sources = [[pexels, process.env.SLOP_PEXELS_KEY], [pixabay, process.env.SLOP_PIXABAY_KEY],
    [commons, true], [openverse, true]].filter(([, key]) => key);
  const seen = new Set(), entries = [], layers = [];
  const cols = Math.min(count, 4);
  for (const [index, q] of queries.entries()) {
    const start = entries.length;
    const add = async (c, preview) => {
      const id = entries.length + 1;
      const tile = await sharp(preview, input).rotate().resize(300, 200, { fit: 'contain' }).png().toBuffer();
      const left = ((id - 1) % cols) * 304, top = Math.floor((id - 1) / cols) * 236;
      const label = '<svg width="300" height="32"><text x="8" y="24" font-size="22" fill="white">#' + id + '</text></svg>';
      layers.push({ input: tile, left, top }, { input: Buffer.from(label), left, top: top + 200 });
      entries.push({ id, ...c });
      seen.add(c.url || c.page);
    };
    if (typeof q === 'object' && q?.file) {
      const c = { file: path.resolve(q.file), page: q.page, author: clean(q.author),
        license: 'Unsplash', terms: licences.Unsplash };
      if (!valid(c) || !/^https:\/\/(www\.)?unsplash\.com\/photos\//.test(c.page)) throw Error('Missing Unsplash credit');
      await add(c, c.file);
    } else {
      if (typeof q !== 'string' || !q.trim()) throw Error('Expected a search phrase');
      for (const [source, key] of sources) {
        if (entries.length - start >= count) break;
        try {
          const rows = await source(q, key);
          const candidates = rows.filter(c => valid(c) && (!c.width || c.width >= 1600) &&
            media(c.thumb) && media(c.url) && !seen.has(c.url));
          let failed = 0;
          for (let i = 0; i < candidates.length;) {
            if (entries.length - start >= count || failed >= 2) break;
            // Bounded parallel fetch. Keep stable contact sheet IDs even if later requests finish first.
            const batch = candidates.slice(i, i + Math.min(3, count - (entries.length - start)));
            i += batch.length;
            const previews = await Promise.allSettled(batch.map(c => request(c.thumb, true)));
            for (const [n, result] of previews.entries()) {
              const c = batch[n];
              if (seen.has(c.url)) continue;
              if (result.status === 'rejected') { failed++; continue; }
              try { await add({ ...c, query: q }, result.value); }
              catch { failed++; }
            }
          }
        } catch { console.warn(source.name + ' unavailable, trying next source'); }
      }
    }
    console.log('Query ' + (index + 1) + ': ' + (entries.length > start ? '#' + (start + 1) + '–' + entries.length : 'no candidates'));
  }
  if (!entries.length) throw Error('No usable candidates. Change terms or request photos.');
  fs.mkdirSync(dir, { recursive: true });
  await sharp({ create: { width: cols * 304, height: Math.ceil(entries.length / cols) * 236,
    channels: 3, background: '#222' } }).composite(layers).jpeg().toFile(path.join(dir, 'sheet.jpg'));
  fs.writeFileSync(path.join(dir, 'candidates.json'), JSON.stringify(entries, null, 2));
}

async function prepare(dir, picks, out) {
  const rows = read(path.join(dir, 'candidates.json'));
  if (!Array.isArray(picks) || !picks.length) throw Error('Choose at least one image');
  const files = new Map(), credits = ['# Photo sources', ''];
  for (const { id, alternatives = [], name, ratio = 1.5, position = 'centre' } of picks) {
    if (!Array.isArray(alternatives) || alternatives.length > 2 ||
        typeof name !== 'string' || !/^[a-z][a-z0-9-]{0,60}$/.test(name) ||
        files.has(name + '-800.webp') || !Number.isFinite(ratio) || ratio < 0.4 || ratio > 4 ||
        !['centre','north','south','east','west','attention'].includes(position)) throw Error('Invalid pick #' + id);
    const choices = [...new Set([id, ...alternatives])].map(n => rows.find(r => r.id === n));
    if (!choices.every(c => c && valid(c))) throw Error('Invalid selection for ' + name);
    let selected;
    for (const c of choices) {
      try {
        const raw = c.file ? fs.readFileSync(c.file) : await request(c.url, true);
        const pair = await encode(raw, ratio, position);
        for (const [width, data] of pair) files.set(name + '-' + width + '.webp', data);
        selected = c;
        break;
      } catch (e) {
        console.warn('#' + c.id + ': ' + e.message);
      }
    }
    if (!selected) throw Error('No suitable original for ' + name + '. Choose another candidate.');
    const c = selected;
    console.log(name + ': #' + c.id);
    credits.push('## ' + name, '', name + '-800.webp, ' + name + '-1600.webp — [' + escape(c.author) + '](<' + c.page +
      '>) · [' + c.license + '](<' + c.terms + '>) · cropped and converted to WebP' +
      (c.license.startsWith('CC BY-SA') ? ', adaptations under the same license' : '') + '.', '');
  }
  files.set('SOURCES.md', credits.join('\n'));
  fs.mkdirSync(out, { recursive: true });
  for (const file of files.keys()) if (fs.existsSync(path.join(out, file))) throw Error('Already exists: ' + file);
  for (const [file, data] of files) fs.writeFileSync(path.join(out, file), data, { flag: 'wx' });
}

/** Pictures the app drew: local files → WebP in 800 px and the largest width they give (at most 1600), never enlarged. */
async function fit(dir, picks, out) {
  if (!Array.isArray(picks) || !picks.length || picks.length > 60) throw Error('Use 1–60 picks');
  const files = new Map(), notes = ['# Drawn pictures', '', 'Made by an AI image model for this project. Not photographs of real people, places or goods.', ''];
  for (const { file, name, ratio, position = 'centre' } of picks) {
    if (typeof file !== 'string' || path.basename(file) !== file || typeof name !== 'string' || !/^[a-z][a-z0-9-]{0,60}$/.test(name) ||
        files.has(name + '-800.webp') || (ratio !== undefined && (!Number.isFinite(ratio) || ratio < 0.4 || ratio > 4)) ||
        !['centre','north','south','east','west','attention'].includes(position)) throw Error('Invalid pick ' + (name || file));
    const raw = fs.readFileSync(path.join(dir, file)), m = await sharp(raw, input).metadata(), r = ratio ?? m.width / m.height;
    const max = Math.min(1600, m.width, Math.floor(m.height * r)), widths = [...new Set([Math.min(800, max), max])];
    if (max < 480) throw Error(file + ' is too small');
    for (const width of widths) files.set(name + '-' + width + '.webp', await shrink(sharp(raw, input), width, r, position));
    notes.push('- ' + name + ': ' + widths.map(w => name + '-' + w + '.webp').join(', '));
    console.log(name + ': ' + widths.map(w => w + '×' + Math.round(w / r)).join(', '));
  }
  files.set('DRAWN.md', notes.join('\n') + '\n');
  fs.mkdirSync(out, { recursive: true });
  const had = path.join(out, 'DRAWN.md'), before = fs.existsSync(had) ? fs.readFileSync(had, 'utf8') : '';
  for (const file of files.keys()) if (file !== 'DRAWN.md' && fs.existsSync(path.join(out, file))) throw Error('Already exists: ' + file);
  if (before) files.set('DRAWN.md', before + notes.slice(4).join('\n') + '\n');
  for (const [file, data] of files) fs.writeFileSync(path.join(out, file), data);
}

async function shrink(source, width, ratio, position) {
  const crop = source.rotate().resize(width, Math.round(width / ratio), { fit: 'cover', position });
  for (const quality of [84, 74, 64, 54, 44, 34]) {
    const data = await crop.clone().webp({ quality }).toBuffer();
    if (data.length < 250000) return data;
  }
  throw Error('exceeds 250 KB');
}

async function encode(raw, ratio, position) {
  const source = sharp(raw, input);
  const meta = await source.metadata();
  const rotated = meta.orientation >= 5;
  if ((rotated ? meta.height : meta.width) < 1600 || (rotated ? meta.width : meta.height) < Math.round(1600 / ratio))
    throw Error('too small for crop');
  const pair = new Map();
  for (const width of [800, 1600]) {
    pair.set(width, await shrink(source.clone(), width, ratio, position));
  }
  return pair;
}

async function main([mode, dir, json, arg]) {
  if (mode === 'search' && json) return search(dir, read(json), arg ? Number(arg) : undefined);
  if (mode === 'prepare' && arg) return prepare(dir, read(json), arg);
  if (mode === 'fit' && arg) return fit(dir, read(json), arg);
  throw Error('search <scratch> <queries.json> [count] | prepare <scratch> <picks.json> <output> | fit <folder> <picks.json> <output>');
}
if (require.main === module) main(process.argv.slice(2)).catch(e => { console.error(e.message); process.exitCode = 1; });
module.exports = { search, prepare, fit };
