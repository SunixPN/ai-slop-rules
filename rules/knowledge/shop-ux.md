# Online shop that sells: storefront, catalog, product page, cart, checkout, demo content (any platform)
applies_to: WooCommerce, Bitrix shops, OpenCart, InSales, Shopify, custom Next.js shops; Russian buyers
verified: imported 2026-12-09
sources: Baymard Institute public e-commerce UX findings (facts restated); ЮKassa and CDEK public docs; 152-ФЗ and 54-ФЗ basics; own design system discipline (web-craft.md)

## Storefront (home)
- First screen: what the shop sells and why here (one offer: «свечи ручной работы из соевого воска»), one action «В каталог», a real product photo, not a slider of banners.
- Then: 4–8 category tiles with photos → bestsellers or new (8 cards) → why us (delivery, returns, handmade, payment) as 3–4 facts with icons → reviews (samples marked in the report until real ones) → delivery map or cities → subscribe or Telegram.

## Catalog
- Grid 2 columns on phones, 3–4 on desktop; one photo ratio for all cards (4:5 for goods, 1:1 for small items), second photo on hover (desktop).
- Card: photo, name in 2 lines max, price (old price struck through when on sale), 1 badge max («Хит», «−20 %»), «В корзину» or «Выбрать» when there are variants; the whole card is a link, the button works without leaving.
- Filters by what buyers choose (price, size, color, material, in stock), applied without a page reload when the platform allows; the count of results; sort (popular, cheaper, newer); filters in a bottom sheet on phones.
- Empty search and empty filter results suggest something, never a blank page.

## Product page
- Gallery (swipe on phones, zoom on desktop), name, price, variants as buttons (not a dropdown for 2–6 options), stock state, quantity, «В корзину» sticky at the bottom on phones.
- Next to the button: delivery cost and terms for the buyer's city, returns in one line, payment methods.
- Description in short blocks, specs as a table, care or size guide, reviews with photos, 4–8 related products.

## Cart and checkout
- Cart: editable quantity, remove, the total with delivery shown before checkout, a free-delivery progress line when there is a threshold, promo code collapsed.
- Checkout on one page: contact (name, phone with a mask +7, email for the receipt), delivery (pickup point map CDEK / Почта / courier, address autocomplete — DaData when a key is given), payment (ЮKassa: cards, СБП, SberPay), a summary that stays visible. Guest checkout always; an account is offered after the order.
- Required: consent to personal data processing (152-ФЗ) as a checkbox with a link to the policy, the offer (оферта) and returns pages, receipts by 54-ФЗ through the payment provider (payments-ru.md).
- After paying: a thank-you page with the order number and what happens next; an email in the shop's style.

## Demo content (the preview must look alive)
- 4–6 categories, 12–24 products with real-looking names, prices in round Russian price points (990, 1 490, 2 300 ₽), 2–3 photos each (web-images.md), variants on some, 2–3 on sale, one out of stock.
- Delivery and payment pages written for this shop; a test order passes in the payment provider's test mode.

## Verify
- Check layout at 360, 390, 768, 1440 and 1920 px. On phone: catalog → filter → product → cart → checkout → test payment → thank-you, no dead ends, no horizontal scroll, the buy button reachable with a thumb.
- Lighthouse mobile ≥ 80 on catalog and product pages (images are the usual problem).

## Pitfalls
- A carousel as the hero, auto-playing: buyers skip it; one strong offer wins.
- Registration before buying, extra fields («отчество», «индекс» with autocomplete available): each one loses orders.
- Mixed photo ratios and backgrounds in the catalog look cheap: one ratio, one background (white or the style's bg-2), one grade.
