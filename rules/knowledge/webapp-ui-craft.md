# Web app UI that feels like a product: layout, data screens, forms, states, speed of use
applies_to: web apps, admin panels, dashboards, client cabinets (Next.js, Vite, any backend)
verified: imported 2026-12-09
sources: Lampa design system «Ember» (own: tokens, states, layout stability, fast feedback); WAI-ARIA Authoring Practices (dialog, tabs, combobox); kits/webapp

## Rules
1. **One job per screen**, named in the page head with the main action on the right («Заказы» + «Новый заказ»). Secondary actions in a menu, destructive ones apart and confirmed.
2. **Shell**: sidebar for 5+ sections (icons + words, counts where useful, the current page marked), topbar for search, the user and notifications; on phones the sidebar is a drawer and the main action stays reachable.
3. **Data screens**: a table for things compared by columns (orders, clients), cards for things recognised by picture; numbers right-aligned in tabular figures; dates and money in Russian format (`9 дек`, `1 200 ₽`); filters above the list with the count of results; sort on columns; pagination or «Показать ещё» — never an endless list with no position.
4. **Four states for every list and widget**: loading = skeleton in the real shape (no spinner over a blank page); empty = a drawn illustration, one sentence why it's empty and the first action; error = what happened in plain words + «Повторить»; filled = seed data that looks like a real business.
5. **Forms**: labels above or inside fields, one column, lists and calendars designed (kits/web controls), sensible defaults, input masks (phone, date), validation on blur and on submit with the message under the field, the submit button disabled with a spinner while sending, success as a toast or the next screen; never lose what the user typed.
6. **Feedback is instant**: every click answers in ≤ 100 ms (pressed state, optimistic update where safe), toasts for background results, undo for deletions instead of «Вы уверены?» where possible.
7. **Speed of use**: keyboard shortcuts for the main actions (shown as `kbd` in tooltips), search with `/` or Ctrl+K, Enter submits, Esc closes; focus moves into dialogs and back after.
8. **Calm look**: neutral base, the accent only for the main action and the current place, status colors only for status (with a word, never color alone); density 14–15 px, 36–40 px controls; motion 150–300 ms on state changes only.
9. **Nothing jumps**: reserved sizes for loading content, fixed column widths for changing values, skeletons the size of the real rows; dialogs and toasts animate in place.
10. **Dashboards**: 3–5 numbers that matter with the change and the period, one chart that answers a question, then the list to act on; no wall of widgets.

## Calm (boldness in a tool = clarity)
1. **Count what a repeated item shows.** A card or row: the title, then at most three quiet facts and who owns it. Descriptions, quotes, full tag lists, history: in the opened item. A normal value is silent (no «Средний приоритет»); only the exception speaks (overdue, urgent).
2. **Icons carry the known, words the rest.** One set, one stroke, one size per role: `kits/webapp/icons.js` or Lucide. Sections and main actions: icon + word. Facts: icon + value (a calendar and «27 дек»), never emoji. Alone only for what everyone knows (search, close, more), with a tooltip and `aria-label`.
3. **Actions appear where the hand is**: one main button per screen; an item's own actions on hover and focus, always visible on touch.
4. **One frame level.** Columns are held by space and a heading, not by a box around boxes.
5. **Motion explains**: a card lifts when dragged, a panel comes from where it was opened, 150–250 ms; nothing moves for show.
6. **Last pass: subtract.** Name what each element on the screen is for; no answer, or the same thing said twice → out. An example from a real board: a customer's quote on top of every task, date, two outlined tags, avatar, name and a priority bar with its word = eight things per card and nothing stands out. Title, date, avatar are enough.

## Verify
- Check layout at 360, 390, 768, 1440 and 1920 px. Walk the main flows on phone and desktop with seed data, empty data and a forced error (offline in DevTools): every state designed, nothing jumps, everything reachable by keyboard.
- Lighthouse accessibility ≥ 90; no console errors; the build and type check pass.

## Pitfalls
- A landing-page look on an app (huge type, decorative sections) — apps are tools, density and clarity win.
- Modal on modal; tables that scroll the whole page sideways on phones (switch to cards or show 2–3 key columns).
- Seed data «Test 1, Test 2» makes a good UI look broken: realistic Russian names, amounts, dates.
