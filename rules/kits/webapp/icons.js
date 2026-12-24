// Lampa webapp kit — a small icon set of our own: one grid (24), one stroke (1.75), round ends, `currentColor`.
// <i data-icon="calendar"></i> becomes an inline SVG, so it works from a file, in any CMS and offline.
// React / Vue: uiIcons.svg('calendar') gives the markup, uiIcons.paths the drawings. Missing one? Draw it on the same grid,
// or take the whole set from Lucide instead (npm i lucide-react): never two sets in one project.
(() => {
  const paths = {
    // sections
    home: '<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
    board: '<rect x="4" y="4" width="4.5" height="16" rx="1"/><rect x="11" y="4" width="4.5" height="10" rx="1"/><path d="M20 4v13"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
    grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1"/>',
    chart: '<path d="M4 4v16h16M9 16v-5M13.5 16V7M18 16v-7"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20c.8-4 3.700-6 7.500-6s6.700 2 7.500 6"/>',
    users: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 19.500c.7-3.500 3-5.500 6.500-5.500s5.800 2 6.500 5.500M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14.500c1.900.8 3.100 2.500 3.500 5"/>',
    settings: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    bell: '<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15zM10 21h4"/>',
    message: '<path d="M5 5h14a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-7l-5 4v-4H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/>',
    mail: '<rect x="3.500" y="5.500" width="17" height="13" rx="1.500"/><path d="m4 7 8 6 8-6"/>',
    folder: '<path d="M4 6a1 1 0 0 1 1-1h4.500l2 2.500H19a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/>',
    file: '<path d="M6 4a1 1 0 0 1 1-1h7l4 4v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1zM14 3v4h4"/>',
    cart: '<path d="M3 4h2.500l2 11h10l2-8H6.200"/><circle cx="9" cy="19.500" r="1.300"/><circle cx="16.500" cy="19.500" r="1.300"/>',
    card: '<rect x="3.500" y="5.500" width="17" height="13" rx="1.500"/><path d="M3.500 10h17M7 15h3"/>',
    box: '<path d="m12 3 8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>',
    // actions
    plus: '<path d="M12 5v14M5 12h14"/>', close: '<path d="m6 6 12 12M18 6 6 18"/>', check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
    more: '<path d="M6 12h.01M12 12h.01M18 12h.01" stroke-width="2.600"/>',
    drag: '<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" stroke-width="2.400"/>',
    search: '<circle cx="10.500" cy="10.500" r="6"/><path d="m15 15 5 5"/>',
    filter: '<path d="M4 7h16M7 12h10M10 17h4"/>', sort: '<path d="M8 5v14M4.500 15.500 8 19l3.500-3.500M16 19V5M12.500 8.500 16 5l3.500 3.500"/>',
    edit: '<path d="M4 20v-4L16 4l4 4L8 20zM13.500 6.500l4 4"/>', trash: '<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13M10.500 11v5M13.500 11v5"/>',
    copy: '<rect x="8.500" y="8.500" width="11" height="11" rx="1.500"/><path d="M15.500 8.500V6A1.500 1.500 0 0 0 14 4.500H6A1.500 1.500 0 0 0 4.500 6v8A1.500 1.500 0 0 0 6 15.500h2.500"/>',
    download: '<path d="M12 4v11M7.500 11l4.500 4.500 4.500-4.500M4.500 20h15"/>', upload: '<path d="M12 16V5M7.500 9 12 4.500 16.500 9M4.500 20h15"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>',
    open: '<path d="M13 4h7v7M20 4l-9 9M17 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h5"/>',
    refresh: '<path d="M19.500 12a7.500 7.500 0 1 1-2.200-5.300L20 9.400M20 4.500v5h-5"/>', undo: '<path d="M8 5 4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11H9"/>',
    send: '<path d="M20.500 3.500 3.500 10l7 3.500 3.500 7zM10.500 13.500l4-4"/>', logout: '<path d="M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5M15 8l4 4-4 4M19 12H9"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    // facts and states
    calendar: '<rect x="4" y="5.500" width="16" height="15" rx="1.500"/><path d="M4 10.500h16M8.500 3.500v4M15.500 3.500v4"/>',
    clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>', paperclip: '<path d="m19 11.500-7.500 7.500a4.500 4.500 0 0 1-6.400-6.400l8-8a3 3 0 0 1 4.300 4.300l-7.900 7.900a1.500 1.500 0 0 1-2.200-2.200l7.200-7.100"/>',
    tag: '<path d="M4 5a1 1 0 0 1 1-1h7l8.500 8.500-8 8L4 12zM8.500 8.500h.01"/>', flag: '<path d="M6 21V4h12l-2.500 4.500L18 13H6"/>',
    star: '<path d="m12 4 2.500 5.200 5.700.8-4.100 4 1 5.700-5.100-2.700-5.100 2.700 1-5.700-4.100-4 5.700-.8z"/>', heart: '<path d="M12 20C6 15.500 3.500 12.500 3.500 9A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8.500 2c0 3.500-2.500 6.500-8.500 11z"/>',
    pin: '<path d="M12 21c-4.500-4.700-6.500-8-6.500-11a6.500 6.500 0 0 1 13 0c0 3-2 6.300-6.500 11z"/><circle cx="12" cy="10" r="2.300"/>',
    phone: '<path d="M5 4h4l1.500 5-2 1.500a12 12 0 0 0 5 5l1.500-2 5 1.500v4a1 1 0 0 1-1 1C11 20 4 13 4 5a1 1 0 0 1 1-1z"/>',
    lock: '<rect x="5" y="10.500" width="14" height="10" rx="1.500"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>',
    eye: '<path d="M2.500 12C5 7.500 8 5.500 12 5.500s7 2 9.500 6.500c-2.500 4.500-5.500 6.500-9.500 6.500S5 16.500 2.500 12z"/><circle cx="12" cy="12" r="3"/>',
    info: '<circle cx="12" cy="12" r="8.500"/><path d="M12 11.500V16M12 8h.01"/>', alert: '<path d="M12 4 2.800 19.500h18.400zM12 10v4.500M12 17h.01"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M18.400 5.600 17 7M7 17l-1.400 1.400"/>', moon: '<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/>',
    // directions
    up: '<path d="m6 15 6-6 6 6"/>', down: '<path d="m6 9 6 6 6-6"/>', left: '<path d="m15 6-6 6 6 6"/>', right: '<path d="m9 6 6 6-6 6"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  };
  const svg = name => paths[name] ? `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>` : '';
  const draw = (root = document) => root.querySelectorAll('i[data-icon]').forEach(el => {
    if (!paths[el.dataset.icon]) return console.warn('icons.js: no icon «' + el.dataset.icon + '»');
    const t = document.createElement('template'); t.innerHTML = svg(el.dataset.icon);
    if (el.className) t.content.firstChild.classList.add(...el.classList); el.replaceWith(t.content);
  });
  globalThis.uiIcons = { paths, svg, draw };
  if (typeof document === 'undefined') return;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => draw()); else draw();
})();
