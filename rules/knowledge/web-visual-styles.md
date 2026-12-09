# Picking a visual style from the client's hints (or from the business when there are none)
applies_to: any web UI (landing, site, shop theme, web app); the designer's first step, before tokens
verified: imported 2026-12-09
sources: AI Slop design system «Ember» (own, docs/DESIGN-SYSTEM.md); Google Fonts catalog (Cyrillic subsets); web-design-direction.md

## Steps
1. Collect the hints: the brief's `look`, the client's own words («драйвово», «дорого», «уютно»), colors, sites they named. Their words win.
2. Pick ONE style below: by the hint words; with no hints, by the business (table at the end). Then write the concept in one sentence that only this client could have («меню как библиотечные карточки»), not the style name.
3. Fill the style's slots with the client's colors (their color becomes the accent; neutrals are tinted towards it). Record in memory `design:` the style, the concept and why.
4. Everything else in craft (web-craft.md), motion (web-motion.md), photos (web-images.md).

## Styles (palette · fonts with Cyrillic · shape · depth · motion)
- **Тёплый / уютный** («уютно», «по-домашнему», «тепло»): warm neutrals + one warm accent from the business (not the default cream + terracotta); Lora / Literata / Prata + Onest / Manrope; radius 6–12; soft warm-tinted shadows; 500–700 ms ease-out; photo-led, paper grain 3–4 %.
- **Драйвовый** («драйвово», «круто», «быстро», «дерзко», спорт, авто, доставка): high contrast (deep dark or pure light) + one saturated brand accent; Unbounded / Russo One / Oswald / Geologica 800–900, huge display, tight tracking; radius 0–4, diagonal cuts; hard offset shadows or none; 150–250 ms snappy `cubic-bezier(.2,.8,.2,1)`, marquee strip, scroll-linked movement, numbers that count up.
- **Премиальный / строгий** («дорого», «элегантно», «статусно», недвижимость, ювелир, салон): muted base, one deep or metallic accent, lots of air; Cormorant Garamond / Playfair Display + Manrope 300–400 / Tenor Sans; radius 0–2, hairlines; almost no shadow; 700–900 ms fades, images settle from scale 1.05.
- **Технологичный / продуктовый** (IT, сервис, SaaS, «современно»): dark or light neutral + brand accent + one secondary light; Geologica / Onest / IBM Plex Sans + JetBrains Mono for details; radius 5–8; layered elevation + compact colored glows, cursor light (the Ember look); 180–320 ms feedback, slow ambient background 4–30 s.
- **Тёмный атмосферный** (бар, кальянная, вечерний, клуб, игры): warm or cold dark base, one glowing accent + one light accent; display grotesk or serif with character + clean sans; radius 3–7; glows instead of shadows, compact; slow ambient light, fast hover light.
- **Игривый / детский** («весело», «ярко», дети, хобби): 3–4 bright friendly colors on light; Comfortaa / Nunito / Rubik; radius 16–24; chunky offset shadows (`4px 4px 0` ink); spring motion, stickers, hand-drawn shapes.
- **Натуральный / спокойный** (эко, здоровье, клиника, фермерское, уход): greens, sand, stone; Alegreya / Literata + Manrope; radius 12–20, organic shapes; wide soft shadows; slow motion; big calm photos.
- **Минимализм / деловой** («просто», «минимализм», юристы, B2B, бухгалтерия): white or off-black + one accent; one grotesk (Golos Text / Manrope / IBM Plex Sans), strong grid; radius 0–4; no shadows, rules and whitespace; motion only on interaction, 150 ms.
- **Ретро / ремесленный** («винтаж», «крафт», барбершоп, пивоварня): muted inks on textured paper; Roboto Slab / Bitter / Yeseva One; hard borders, stamps and badges; print-like offset shadows; small wobble or stamp-in on reveal.

## No hints: style by business
кофейня, пекарня, кафе → тёплый (or тёмный атмосферный for evening places) · бар, кальянная, ночное → тёмный атмосферный · фитнес, автосервис, доставка, спорт → драйвовый · салон, ювелир, премиум-недвижимость, отель → премиальный · IT, онлайн-сервис, приложение → технологичный · детское, хобби, праздники → игривый · клиника, эко, фермерское → натуральный · юристы, B2B, бухгалтерия, производство → минимализм · барбершоп, крафт, тату → ретро.

## Verify
- The memory `design:` names the style, the concept sentence and the client's words it came from.
- Squint test on the 1440 screenshot: the style is recognisable without reading a word.

## Pitfalls
- A style is a starting kit, not the design: without the concept sentence every café looks alike.
- Fonts: check the Cyrillic subset exists (Google Fonts filter «Cyrillic»); load only used weights, `font-display: swap`, self-host via `@fontsource/<name>` in built projects.
- Never two styles at once; mixing is how pages start to look generated.
