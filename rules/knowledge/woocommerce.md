# WooCommerce shops on WordPress: setup, extensions, HPOS, block checkout
applies_to: WooCommerce 8+ (HPOS on by default, block cart/checkout), WordPress 6.5+, PHP 8.1+
verified: imported 2026-12-09
sources: biggora/e-commerce-plugin-skills woocommerce (MIT); woocommerce.com/document, developer.woocommerce.com

## Store setup
- Install WordPress first (wordpress-ops.md), then `wp plugin install woocommerce --activate`; currency RUB, Russian translation, taxes off unless the owner's business needs VAT lines, shipping zones.
- Russia: ЮKassa official plugin (payments-ru.md), CDEK/Почта России shipping plugins, 1C exchange via a CommerceML plugin (paid ones — the owner decides), receipts 54-FZ through the payment provider.
- Speed: page cache excludes cart/checkout/my-account; object cache (Redis) on VPS; limit plugins.

## Extending: a small plugin, never edits to WooCommerce or theme files
- Plugin header + check that WooCommerce is active (`class_exists('WooCommerce')` on `plugins_loaded`); declare HPOS compatibility on `before_woocommerce_init`: `\Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility('custom_order_tables', __FILE__, true)`.
- Hooks: actions for events (`woocommerce_payment_complete`, `woocommerce_order_status_changed`, `woocommerce_checkout_order_processed`), filters to change data (`woocommerce_product_get_price`, `woocommerce_checkout_fields`); default priority 10, later numbers run after other plugins.
- Templates: override by copying to `<theme>/woocommerce/<path>` (child theme), keep the version header current after updates.

## Orders: HPOS rules
- Never touch `wp_posts`/`wp_postmeta` or `get_post_meta()` for orders. Use `wc_get_order($id)`, `$order->get_meta()`, `$order->update_meta_data()` + `$order->save()`, `wc_get_orders([...])`, `OrderUtil::get_order_type()`.
- Products the same way: `wc_get_product()`, setters + `save()`; no direct SQL.

## Block checkout (default now)
- Classic hooks on checkout fields don't affect the block checkout: use the Additional Checkout Fields API (`woocommerce_register_additional_checkout_field`) or Store API extensions (`ExtendSchema`) and block-checkout integrations for payment methods.
- Payment gateways must register a blocks integration (`AbstractPaymentMethodType`) or they don't appear in the block checkout.

## API
- REST v3 `/wp-json/wc/v3/` with consumer key/secret (Read or Read/Write, created in WooCommerce → Settings → Advanced → REST API) over HTTPS; Store API `/wp-json/wc/store/v1/` for headless carts (public, nonce for cart changes); webhooks with a secret (HMAC-SHA256 in `X-WC-Webhook-Signature`).

## Verify
- A full test order with the payment provider's test mode: cart → checkout (block) → payment → order status → emails; WooCommerce → Status shows no outdated template overrides.

## Pitfalls
- Plugins written for the classic checkout silently do nothing on the block checkout.
- Assets loaded on every page — enqueue only on shop pages (`is_woocommerce()`, `is_cart()`, `is_checkout()`).
- Nonce + capability checks on every admin action; sanitize/escape (wordpress-dev.md).
