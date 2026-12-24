// Lampa web kit — form controls whose open part is yours too: select, time, date (calendar), file. See README «Controls».
// Plain JS, no dependencies; load with `defer` or import once. The real <select>/<input> stays in the form and keeps the
// value: submit, validation, `input`/`change` events and no-JS all work. The look lives in controls.css and the tokens.
(() => {
  if (typeof document === 'undefined') return;
  const PICK = 'select:not([multiple]):not([size]), input[type=date], input[type=time], input[type=file]';
  const lang = document.documentElement.lang || navigator.language || 'ru';
  const ru = /^(ru|be|uk|kk)/i.test(lang);
  const T = ru
    ? { open: 'Открыть календарь', cal: 'Выбор даты', prev: 'Назад', next: 'Вперёд', today: 'Сегодня', clear: 'Очистить', bad: 'Такой даты нет', off: 'Эта дата недоступна', file: 'Выбрать файл', none: 'или перетащите сюда', files: 'Файлов: ', d: 'д', m: 'м', y: 'г' }
    : { open: 'Open calendar', cal: 'Choose a date', prev: 'Previous', next: 'Next', today: 'Today', clear: 'Clear', bad: 'No such date', off: 'This date is not available', file: 'Choose a file', none: 'or drop it here', files: 'Files: ', d: 'd', m: 'm', y: 'y' };
  const live = new Map(); // native element -> { render, destroy }
  let uid = 0, opened = null;

  const h = (tag, props = {}, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v === null || v === undefined || v === false) continue;
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else el.setAttribute(k, v === true ? '' : v);
    }
    el.append(...kids.filter(x => x !== null && x !== undefined));
    return el;
  };
  const set = (el, k, v) => { if (v === null || v === undefined || v === false) el.removeAttribute(k); else if (el.getAttribute(k) !== String(v)) el.setAttribute(k, v); };
  /** writes the value the way a user would, so listeners (React included) hear it */
  const commit = (native, value) => {
    if (native.value === value) return;
    const proto = native.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(native, value);
    fire(native);
  };
  const fire = native => { for (const type of ['input', 'change']) native.dispatchEvent(new Event(type, { bubbles: true })); };

  // ---------------------------------------------------------------- the popup: one at a time, in the top layer
  function show(anchor, pop, onclose) {
    hide();
    pop.id ||= 'ctl-pop-' + ++uid;
    pop.classList.add('ctl-pop');
    pop.addEventListener('click', e => e.preventDefault()); // inside a <label>: no jump back to the field
    if (pop.showPopover) pop.setAttribute('popover', 'manual');
    anchor.after(pop); // next to the field: works inside <dialog>, and Tab goes into it
    pop.showPopover?.();
    anchor.toggleAttribute('data-open', true);
    opened = { anchor, pop, onclose };
    place();
  }
  function hide() {
    if (!opened) return;
    const { anchor, pop, onclose } = opened; opened = null;
    anchor.removeAttribute('data-open'); pop.remove(); onclose?.();
  }
  /** under the field, above it when there is no room; never outside the screen */
  function place() {
    if (!opened) return;
    const { anchor, pop } = opened, r = anchor.getBoundingClientRect(), gap = 6, edge = 8;
    if (!anchor.isConnected || r.bottom < 0 || r.top > innerHeight) return hide();
    pop.style.maxHeight = ''; pop.style.minWidth = Math.min(r.width, innerWidth - 2 * edge) + 'px';
    const under = innerHeight - r.bottom - gap - edge, over = r.top - gap - edge, need = pop.offsetHeight;
    const up = need > under && over > under;
    pop.style.maxHeight = `min(${Math.max(120, up ? over : under)}px, var(--ctl-pop-max, 100vh))`;
    pop.toggleAttribute('data-up', up);
    pop.style.top = (up ? r.top - gap - pop.offsetHeight : r.bottom + gap) + 'px';
    pop.style.left = Math.max(edge, Math.min(r.left, innerWidth - edge - pop.offsetWidth)) + 'px';
  }
  const outside = e => { if (opened && !opened.pop.contains(e.target) && !opened.anchor.contains(e.target)) hide(); };
  document.addEventListener('pointerdown', outside, true);
  document.addEventListener('focusin', outside);
  addEventListener('resize', place);
  addEventListener('scroll', e => { if (opened && !opened.pop.contains(e.target)) place(); }, { capture: true, passive: true });

  // ---------------------------------------------------------------- shared by all controls
  /** puts `box` in place of the native control; `focusEl` gets its label, focus and state */
  function mount(native, box, focusEl, render) {
    const off = new AbortController(), on = (el, type, fn) => el.addEventListener(type, fn, { signal: off.signal });
    const before = { tab: native.getAttribute('tabindex'), hidden: native.getAttribute('aria-hidden') };
    const labels = [...(native.labels ?? [])];
    for (const l of labels) l.id ||= 'ctl-label-' + ++uid;
    if (native.getAttribute('aria-labelledby') || labels.length) focusEl.setAttribute('aria-labelledby', native.getAttribute('aria-labelledby') || labels.map(l => l.id).join(' '));
    else set(focusEl, 'aria-label', native.getAttribute('aria-label') || native.title || native.name);
    const all = () => {
      // the field's own classes go to the visible control, so the project's field styles and error classes apply
      const cls = [...native.classList].filter(c => c !== 'ctl-native').concat('ctl', 'ctl--' + box.dataset.ctl).join(' ');
      if (box.className !== cls) box.className = cls;
      for (const x of box.matches('button') ? [box] : box.querySelectorAll('button, input')) x.disabled = native.disabled;
      box.toggleAttribute('data-disabled', native.disabled);
      set(focusEl, 'aria-describedby', native.getAttribute('aria-describedby'));
      const wrong = native.getAttribute('aria-invalid') === 'true' || box.hasAttribute('data-bad');
      box.toggleAttribute('data-invalid', wrong);
      if (native.type !== 'file') { set(focusEl, 'aria-invalid', wrong ? 'true' : null); set(focusEl, 'aria-required', native.required ? 'true' : null); }
      render();
    };
    native.after(box);
    native.classList.add('ctl-native'); native.tabIndex = -1; native.setAttribute('aria-hidden', 'true');
    on(native, 'focus', () => focusEl.focus()); // a form that focuses its first wrong field
    // a click on the label would also open the browser's own list behind ours
    if (native.type !== 'file') for (const l of labels) on(l, 'click', e => { if (!box.contains(e.target) && !e.defaultPrevented) { e.preventDefault(); focusEl.focus(); } });
    on(native, 'input', all); on(native, 'change', all);
    on(document, 'reset', e => { if (e.target === native.form) setTimeout(() => { native.setCustomValidity(''); box.removeAttribute('data-bad'); all(); }); });
    const watch = new MutationObserver(all);
    watch.observe(native, { attributes: true, childList: true, subtree: true, characterData: true });
    all();
    live.set(native, { render: all, destroy() {
      if (opened?.anchor === box) hide();
      watch.disconnect(); off.abort(); box.remove(); native.classList.remove('ctl-native');
      set(native, 'tabindex', before.tab); set(native, 'aria-hidden', before.hidden); live.delete(native);
    } });
  }

  // ---------------------------------------------------------------- a list: <select> and <input type="time">
  /** items(): [{ label, value, hint?, disabled?, group? }]; pick(item) writes the native value */
  function list(native, kind, items, pick, label = () => items().find(i => i.value === native.value)?.label) {
    const value = h('span', { class: 'ctl__value' });
    const box = h('button', { type: 'button', role: 'combobox', 'aria-haspopup': 'listbox', 'aria-expanded': 'false', 'data-ctl': kind },
      value, h('span', { class: 'ctl__icon', 'aria-hidden': 'true' }));
    let rows = [], data = [], at = -1, typed = '', timer = 0;
    const isOpen = () => opened?.anchor === box;
    const current = () => data.findIndex(i => i.value === native.value);
    const mark = i => {
      rows[at]?.removeAttribute('data-active'); at = i;
      if (!rows[i]) return box.removeAttribute('aria-activedescendant');
      rows[i].setAttribute('data-active', ''); box.setAttribute('aria-activedescendant', rows[i].id);
      const pop = opened.pop, r = rows[i].getBoundingClientRect(), p = pop.getBoundingClientRect();
      if (r.top < p.top + 6) pop.scrollTop -= p.top + 6 - r.top; else if (r.bottom > p.bottom - 6) pop.scrollTop += r.bottom - p.bottom + 6;
    };
    const step = (from, by) => { for (let i = from + by; i >= 0 && i < data.length; i += by) if (!data[i].disabled) return i; return data[from] ? from : -1; };
    const choose = i => { const item = data[i]; if (!item || item.disabled) return; typed = ''; hide(); pick(item); };
    const open = () => {
      if (native.disabled) return;
      data = items(); rows = [];
      const pop = h('div', { class: 'ctl-list', role: 'listbox', 'aria-labelledby': box.getAttribute('aria-labelledby'), 'aria-label': box.getAttribute('aria-label') });
      const now = current(); let group = null, into = pop;
      data.forEach((item, i) => {
        if (item.group !== group) {
          group = item.group; into = pop;
          if (group) { into = h('div', { role: 'group', 'aria-label': group }, h('div', { class: 'ctl-list__group', 'aria-hidden': 'true' }, group)); pop.append(into); }
        }
        const row = h('div', { class: 'ctl-list__item', role: 'option', id: `ctl-opt-${++uid}`, 'aria-selected': String(i === now), 'aria-disabled': item.disabled ? 'true' : null,
          onclick: () => choose(i), onpointermove: () => { if (at !== i && !item.disabled) mark(i); } },
        h('span', { class: 'ctl-list__label' }, item.label || '\u00a0'), item.hint ? h('span', { class: 'ctl-list__hint' }, item.hint) : null);
        rows.push(row); into.append(row);
      });
      pop.addEventListener('pointerdown', e => e.preventDefault()); // the focus stays on the field
      show(box, pop, () => { box.setAttribute('aria-expanded', 'false'); box.removeAttribute('aria-activedescendant'); box.removeAttribute('aria-controls'); at = -1; });
      box.setAttribute('aria-expanded', 'true'); box.setAttribute('aria-controls', pop.id);
      mark(now >= 0 ? now : step(-1, 1));
    };
    const type = key => {
      clearTimeout(timer); timer = setTimeout(() => { typed = ''; }, 600); typed += key.toLowerCase();
      if (!isOpen()) open();
      const same = [...typed].every(c => c === typed[0]), word = same ? typed[0] : typed, from = same ? at + 1 : Math.max(at, 0);
      for (let n = 0; n < data.length; n++) { const i = (from + n) % data.length; if (!data[i].disabled && data[i].label.toLowerCase().startsWith(word)) return mark(i); }
    };
    box.addEventListener('click', () => { if (isOpen()) hide(); else open(); });
    box.addEventListener('keyup', e => { if (e.key === ' ') e.preventDefault(); });
    box.addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey) return;
      const k = e.key, on = isOpen();
      if (k === 'Tab') { if (on) choose(at); return; }
      if (k === 'Escape') { if (on) { e.preventDefault(); e.stopPropagation(); typed = ''; hide(); } return; }
      if (k.length === 1 && (k !== ' ' || typed)) { e.preventDefault(); return type(k); }
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End', 'PageDown', 'PageUp', 'Enter', ' '].includes(k)) return;
      e.preventDefault();
      if (!on) return open();
      if (k === 'Enter' || k === ' ' || (k === 'ArrowUp' && e.altKey)) return choose(at);
      if (k === 'Home') return mark(step(-1, 1));
      if (k === 'End') return mark(step(data.length, -1));
      const by = k.endsWith('Down') ? 1 : -1; let i = at;
      for (let n = k.startsWith('Page') ? 8 : 1; n; n--) i = step(i, by);
      mark(i);
    });
    mount(native, box, box, () => {
      const text = label() || native.value || native.dataset.placeholder || (kind === 'time' ? '--:--' : '\u00a0');
      if (value.textContent !== text) value.textContent = text;
      box.toggleAttribute('data-empty', !native.value);
      if (isOpen() && native.disabled) hide();
    });
  }
  const select = native => list(native, 'select',
    () => [...native.options].filter(o => !o.hidden && !(o.disabled && !o.value)).map(o => ({ label: o.label.trim(), value: o.value, hint: o.dataset.hint, disabled: o.disabled || !!o.parentElement.disabled, group: o.parentElement.label || null })),
    item => commit(native, item.value), () => native.selectedOptions[0]?.label.trim());
  const time = native => list(native, 'time', () => {
    const mins = s => { const m = /^(\d\d):(\d\d)/.exec(s ?? ''); return m ? +m[1] * 60 + +m[2] : null; };
    const by = Math.max(5, Number(native.dataset.step) || (Number(native.step) >= 300 ? Number(native.step) / 60 : 30));
    const busy = (native.dataset.busy ?? '').split(/[\s,]+/), out = [];
    for (let t = mins(native.min) ?? 0, end = mins(native.max) ?? 1439; t <= end; t += by) {
      const v = String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
      out.push({ label: v, value: v, disabled: busy.includes(v), group: null });
    }
    return out;
  }, item => commit(native, item.value));

  // ---------------------------------------------------------------- a date: typed by hand or picked in the calendar
  const DAY = 864e5, iso = t => new Date(t).toISOString().slice(0, 10), utc = s => Date.parse(s + 'T00:00:00Z');
  const todayIso = () => { const d = new Date(); return iso(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); };
  const months = (t, n) => { const d = new Date(t), y = d.getUTCFullYear(), m = d.getUTCMonth() + n; return Date.UTC(y, m, Math.min(d.getUTCDate(), new Date(Date.UTC(y, m + 1, 0)).getUTCDate())); };
  const fmt = (t, o) => new Intl.DateTimeFormat(lang, { ...o, timeZone: 'UTC' }).format(t);
  const parts = new Intl.DateTimeFormat(lang, { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' }).formatToParts(0);
  const ORDER = parts.filter(p => /^(day|month|year)$/.test(p.type)).map(p => p.type), SEP = parts.find(p => p.type === 'literal')?.value.trim() || '.';
  const LEN = { day: 2, month: 2, year: 4 };
  const toText = s => { if (!s) return ''; const [year, month, day] = s.split('-'); const v = { year, month, day }; return ORDER.map(k => v[k]).join(SEP); };
  const toIso = text => {
    const n = text.split(/\D+/).filter(Boolean); if (n.length !== 3) return null;
    const v = Object.fromEntries(ORDER.map((k, i) => [k, n[i]])); if (v.year.length === 2) v.year = '20' + v.year;
    const s = `${v.year}-${v.month.padStart(2, '0')}-${v.day.padStart(2, '0')}`;
    return v.year.length === 4 && !Number.isNaN(utc(s)) && iso(utc(s)) === s ? s : null;
  };
  const firstDay = (() => { try { const l = new Intl.Locale(lang); return ((l.getWeekInfo?.() ?? l.weekInfo)?.firstDay ?? 1) % 7; } catch { return 1; } })();

  function date(native) {
    const text = h('input', { type: 'text', class: 'ctl__text', autocomplete: 'off', inputmode: matchMedia('(pointer: coarse)').matches ? 'none' : 'numeric',
      placeholder: ORDER.map(k => T[k[0]].repeat(LEN[k])).join(SEP) });
    const btn = h('button', { type: 'button', class: 'ctl__btn', 'aria-label': T.open, 'aria-haspopup': 'dialog', 'aria-expanded': 'false' }, h('span', { class: 'ctl__icon', 'aria-hidden': 'true' }));
    const box = h('div', { 'data-ctl': 'date' }, text, btn);
    const other = k => { const q = native.dataset[k]; return q ? document.querySelector(q) : null; }; // data-from / data-to: a pair of dates
    const min = () => [native.min, other('from')?.value ?? ''].sort().at(-1), max = () => native.max;
    const blocked = (s, n = 10) => (min() && s.slice(0, n) < min().slice(0, n)) || (max() && s.slice(0, n) > max().slice(0, n)) || (n === 10 && busy(s));
    const busy = s => (native.dataset.busy ?? '').split(/[\s,]+/).includes(s);
    const isOpen = () => opened?.anchor === box;
    let calendar = null;
    const judge = msg => { native.setCustomValidity(msg); box.toggleAttribute('data-bad', !!msg); };
    const write = s => {
      judge(s && blocked(s) ? T.off : ''); commit(native, s);
      const to = other('to'); if (s && to?.value && to.value < s) commit(to, '');
      live.get(native)?.render();
    };
    /** what was typed becomes the value; an impossible date stays visible and marked */
    const read = () => {
      const s = toIso(text.value);
      if (text.value.trim() && !s) { const kept = text.value; judge(T.bad); commit(native, ''); text.value = kept; live.get(native)?.render(); } else write(s ?? '');
    };
    text.addEventListener('input', e => {
      e.stopPropagation(); // half a date is nobody's business yet
      if (!/^delete/.test(e.inputType ?? '') && text.selectionStart === text.value.length) {
        let out = ''; const raw = text.value.replace(/[^\d.\/-]/g, ''), typedSep = /[.\/-]$/.test(raw);
        const bits = raw.split(/[.\/-]/); let flat = bits.map((b, i) => (i < bits.length - 1 && b.length === 1 && LEN[ORDER[i]] === 2 ? '0' + b : b)).join('');
        ORDER.forEach((k, i) => { const p = flat.slice(0, LEN[k]); flat = flat.slice(LEN[k]); out += p; if (i < 2 && p.length === LEN[k] && (flat || typedSep || p.length === LEN[k])) out += SEP; });
        text.value = out;
      }
      const s = toIso(text.value); if (s && text.value.length === 10 && isOpen()) calendar.go(utc(s));
    });
    text.addEventListener('change', e => { e.stopPropagation(); read(); });
    text.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); if (isOpen()) calendar.focus(); else open(true); }
      else if (e.key === 'Escape' && isOpen()) { e.preventDefault(); e.stopPropagation(); hide(); }
      else if (e.key === 'Enter') { read(); if (isOpen()) { e.preventDefault(); hide(); } }
    });
    text.addEventListener('click', () => { if (!isOpen()) open(false); });
    btn.addEventListener('click', () => { if (isOpen()) hide(); else open(true); });

    function open(focus) {
      if (native.disabled || native.readOnly) return;
      let mode = 'days', at = utc(native.value || todayIso());
      if (!native.value && blocked(iso(at))) { if (min() && iso(at) < min()) at = utc(min()); else if (max() && iso(at) > max()) at = utc(max()); }
      const title = h('button', { type: 'button', class: 'ctl-cal__title', 'aria-live': 'polite', onclick: () => { mode = mode === 'days' ? 'years' : 'days'; draw(); } });
      const nav = (label, by) => h('button', { type: 'button', class: 'ctl-cal__nav', 'aria-label': label, 'data-by': by, onclick: e => { if (e.currentTarget.getAttribute('aria-disabled') !== 'true') { at = page(by); draw(); } } });
      const prev = nav(T.prev, -1), next = nav(T.next, 1);
      const grid = h('div', { class: 'ctl-cal__grid', role: 'grid' });
      const foot = h('div', { class: 'ctl-cal__foot' },
        h('button', { type: 'button', class: 'ctl-cal__act', 'data-act': 'today', onclick: () => done(todayIso()) }, T.today),
        native.required ? null : h('button', { type: 'button', class: 'ctl-cal__act', 'data-act': 'clear', onclick: () => done('') }, T.clear));
      const pop = h('div', { class: 'ctl-cal', role: 'dialog', 'aria-label': T.cal }, h('div', { class: 'ctl-cal__head' }, prev, title, next), grid, foot);
      const done = s => { hide(); text.focus(); write(s); };
      const page = by => months(at, by * { days: 1, months: 12, years: 144 }[mode]);
      const cols = () => (mode === 'days' ? 7 : 3);
      const move = n => (mode === 'days' ? at + n * DAY : months(at, n * (mode === 'months' ? 1 : 12)));

      function draw(focusCell) {
        const now = new Date(at), y = now.getUTCFullYear(), m = now.getUTCMonth(), cells = [];
        const y0 = Math.floor(y / 12) * 12, n = { days: 10, months: 7, years: 4 }[mode], here = iso(at).slice(0, n), chosen = native.value, tod = todayIso();
        const name = fmt(at, { month: 'long' });
        title.textContent = mode === 'days' ? name[0].toUpperCase() + name.slice(1) + ' ' + y : mode === 'months' ? String(y) : `${y0}–${y0 + 11}`;
        const first = Date.UTC(y, m, 1), start = first - ((new Date(first).getUTCDay() - firstDay + 7) % 7) * DAY;
        if (mode === 'days') for (let i = 0; i < 42; i++) cells.push(start + i * DAY);
        else for (let i = 0; i < 12; i++) cells.push(mode === 'months' ? Date.UTC(y, i, 1) : Date.UTC(y0 + i, m, 1));
        const lo = other('from') ? other('from').value : chosen, hi = other('to') ? other('to').value : chosen; // the span of a pair
        const rows = [];
        if (mode === 'days') rows.push(h('div', { role: 'row', class: 'ctl-cal__row ctl-cal__week' }, ...cells.slice(0, 7).map(t => h('span', { role: 'columnheader', 'aria-label': fmt(t, { weekday: 'long' }) }, fmt(t, { weekday: 'short' })))));
        for (let i = 0; i < cells.length; i += cols()) rows.push(h('div', { role: 'row', class: 'ctl-cal__row' }, ...cells.slice(i, i + cols()).map(t => {
          const s = iso(t), off = blocked(s, n), day = mode === 'days';
          return h('button', { type: 'button', class: 'ctl-cal__cell', role: 'gridcell', tabindex: s.slice(0, n) === here ? '0' : '-1', 'aria-disabled': off ? 'true' : null, 'data-busy': day && busy(s),
            'aria-selected': String(!!chosen && s.slice(0, n) === chosen.slice(0, n)), 'aria-current': s.slice(0, n) === tod.slice(0, n) ? 'date' : null,
            'aria-label': day ? fmt(t, { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' }) : null,
            'data-out': day && new Date(t).getUTCMonth() !== m, 'data-span': day && lo && hi && lo < hi && s >= lo && s <= hi ? (s === lo ? 'start' : s === hi ? 'end' : 'in') : null,
            onclick: () => { if (off) return; if (day) return done(s); at = mode === 'years' ? months(at, (new Date(t).getUTCFullYear() - y) * 12) : months(at, new Date(t).getUTCMonth() - m); mode = mode === 'years' ? 'months' : 'days'; draw(true); } },
          day ? String(new Date(t).getUTCDate()) : mode === 'months' ? fmt(t, { month: 'short' }).replace('.', '') : String(new Date(t).getUTCFullYear()));
        })));
        const had = grid.contains(document.activeElement);
        grid.dataset.mode = mode; grid.replaceChildren(...rows);
        const step = mode === 'days' ? 7 : 4, unit = by => iso(mode === 'years' ? Date.UTC(by < 0 ? y0 - 1 : y0 + 12, 0, 1) : page(by));
        set(prev, 'aria-disabled', min() && unit(-1).slice(0, step) < min().slice(0, step) ? 'true' : null);
        set(next, 'aria-disabled', max() && unit(1).slice(0, step) > max().slice(0, step) ? 'true' : null);
        foot.querySelector('[data-act=today]').disabled = !!blocked(tod);
        const clear = foot.querySelector('[data-act=clear]'); if (clear) clear.disabled = !native.value;
        if (focusCell || had) calendar.focus();
      }
      calendar = { focus: () => grid.querySelector('[tabindex="0"]')?.focus({ preventScroll: true }), go: t => { mode = 'days'; at = t; draw(); } };
      pop.addEventListener('keydown', e => {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); hide(); return text.focus(); }
        if (!grid.contains(e.target)) return;
        const col = [...e.target.parentElement.children].indexOf(e.target);
        const to = { ArrowLeft: () => move(-1), ArrowRight: () => move(1), ArrowUp: () => move(-cols()), ArrowDown: () => move(cols()), Home: () => move(-col), End: () => move(cols() - 1 - col),
          PageUp: () => (e.shiftKey ? months(at, -12) : page(-1)), PageDown: () => (e.shiftKey ? months(at, 12) : page(1)) }[e.key];
        if (to) { e.preventDefault(); at = to(); draw(true); }
      });
      draw();
      show(box, pop, () => { calendar = null; btn.setAttribute('aria-expanded', 'false'); btn.removeAttribute('aria-controls'); });
      btn.setAttribute('aria-expanded', 'true'); btn.setAttribute('aria-controls', pop.id);
      if (focus) calendar.focus();
    }
    mount(native, box, text, () => {
      if (!box.hasAttribute('data-bad') || native.value) text.value = toText(native.value);
      text.readOnly = native.readOnly; box.toggleAttribute('data-empty', !native.value);
    });
  }

  // ---------------------------------------------------------------- a file: a button, the names, drag and drop
  function file(native) {
    const btn = h('button', { type: 'button', class: 'ctl__pick', onclick: () => native.click() }, native.dataset.label || T.file);
    const name = h('span', { class: 'ctl__value', 'aria-live': 'polite' });
    const box = h('div', { 'data-ctl': 'file' }, btn, name);
    const over = on => e => { if (native.disabled) return; e.preventDefault(); box.toggleAttribute('data-over', on); };
    box.addEventListener('dragover', over(true)); box.addEventListener('dragleave', over(false));
    box.addEventListener('drop', e => {
      if (native.disabled) return; over(false)(e);
      const ok = f => !native.accept || native.accept.split(',').map(a => a.trim().toLowerCase()).some(a => (a.startsWith('.') ? f.name.toLowerCase().endsWith(a) : a.endsWith('/*') ? f.type.startsWith(a.slice(0, -1)) : f.type === a));
      const dt = new DataTransfer(); for (const f of [...e.dataTransfer.files].filter(ok).slice(0, native.multiple ? undefined : 1)) dt.items.add(f);
      if (dt.files.length) { native.files = dt.files; fire(native); }
    });
    mount(native, box, btn, () => {
      const f = native.files; box.toggleAttribute('data-empty', !f.length);
      const text = !f.length ? T.none : f.length === 1 ? f[0].name : T.files + f.length; if (name.textContent !== text) name.textContent = text;
    });
    // the button says what it does, not only the field's name
    btn.id ||= 'ctl-file-' + ++uid; const by = btn.getAttribute('aria-labelledby'); if (by) btn.setAttribute('aria-labelledby', by + ' ' + btn.id); else btn.removeAttribute('aria-label');
  }

  // ---------------------------------------------------------------- public
  /** dresses every select, date, time and file field under root; data-native keeps the browser's one ("touch": on phones only) */
  function init(root = document) {
    const touch = matchMedia('(pointer: coarse)').matches;
    for (const el of [...(root.matches?.(PICK) ? [root] : []), ...root.querySelectorAll(PICK)]) {
      if (live.has(el) || (el.hasAttribute('data-native') && (el.dataset.native !== 'touch' || touch))) continue;
      if (el.tagName === 'SELECT') select(el); else ({ date, time, file })[el.type](el);
    }
  }
  const each = (root, fn) => { for (const [el, c] of [...live]) if (!root || root === el || root.contains(el)) fn(c); };
  window.uiControls = { init, close: hide,
    refresh: root => each(root, c => c.render()), // after a script set .value itself (that fires no event)
    destroy: root => each(root, c => c.destroy()) };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => init()); else init();
})();
