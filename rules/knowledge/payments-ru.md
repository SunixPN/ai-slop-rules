# Online payments in Russia: ЮKassa (main), CloudPayments, Robokassa, Т-Банк
applies_to: sites, shops, bots, apps of Russian businesses (self-employed, ИП, ООО)
verified: imported 2026-12-09
sources: gulivan/yookassa-skill (facts only, no license); yookassa.ru/developers, developers.cloudpayments.ru, docs.robokassa.ru, developer.tbank.ru

## The owner's part
- Signs the contract with the provider (legal entity, bank account), gets shop credentials, sets up an online cash register (онлайн-касса) for 54-FZ receipts (the provider's «Чеки от ЮKassa» or their own), chooses methods (cards, СБП, SberPay, T-Pay, YooMoney). The team gets test credentials first, live ones through the app's secrets.

## ЮKassa (API v3)
- Base URL `https://api.yookassa.ru/v3`; Basic auth `shop_id:secret_key` (server only); every create/capture/cancel/refund has a unique `Idempotence-Key` header (UUID v4) — repeats with the same key are safe.
- Amounts are strings with two decimals: `{"value": "100.00", "currency": "RUB"}`.
- Flow: create payment (`confirmation: {type: "redirect", return_url}`) → redirect the user to `confirmation_url` → webhook (`payment.succeeded`, `payment.waiting_for_capture`, `payment.canceled`, `refund.succeeded`) → re-read the payment by id via API and only then mark the order paid → `capture` within the hold window for two-stage payments (`capture: false`).
- Webhooks: set in the ЮKassa account (HTTP notifications); return 200 quickly (retries otherwise); check the source (published IP ranges) AND confirm status via API; handler idempotent by payment id.
- 54-FZ: send `receipt` with customer email/phone and items (description, quantity, amount, `vat_code`, `payment_subject`, `payment_mode`) when the shop uses ЮKassa receipts.
- Recurring/saved cards: `save_payment_method: true`, then charge with `payment_method_id` (needs the provider's approval for the shop).
- SDKs: official Python `yookassa`, PHP `yoomoney/yookassa-sdk-php`; Node — community SDKs (`@a2seven/yoo-checkout`) or plain fetch. CMS modules exist for Bitrix, WordPress/WooCommerce, InSales, Tilda (connected in their settings).
- Test mode: a separate test shop with test cards from the docs.

## Others (same principles)
- CloudPayments: widget on the page (`cp.CloudPayments().pay(…)`), server checks via Check/Pay notifications with HMAC signature (`Content-HMAC` header), receipts via their kassa.
- Robokassa: payment form URL with `MerchantLogin`, `OutSum`, `InvId`, `SignatureValue` (hash of fields + password #1); ResultURL notification checked with password #2; answer `OK<InvId>`.
- Т-Банк (Tinkoff) acquiring: `Init` → `PaymentURL`; notifications signed with `Token` (SHA-256 over sorted fields + password).

## Verify
- Test payments: success, decline, cancel, refund; the order changes status only after the server-side check; a replayed webhook doesn't double-ship; the receipt arrives in test mode.

## Pitfalls
- Marking an order paid on the user's return to `return_url` (the user can open it without paying).
- Amounts as numbers or floats (rounding) — strings/integers in kopecks as the API wants.
- Secret keys in frontend code or in git.
- Selling digital goods inside Telegram bots: Telegram Stars rules (telegram-bots.md).
