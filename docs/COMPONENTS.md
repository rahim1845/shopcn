# Component inventory (65: 38 core + 12 interactive + 15 motion)

The core set is from brief §5. Adding/cutting components requires founder sign-off.
States: skeletons (card/grid/cart/page) + empty states (cart/search/orders)
ship as variants of these, not separate components.

**Phase 2 demo subset — build first, in this order:**
variant-selector → product-card → price → add-to-cart-button → cart-drawer

## Product display (8)
- [x] product-card
- [x] product-gallery
- [x] price
- [x] product-badge
- [x] rating-stars
- [x] reviews-section
- [x] product-description-tabs
- [x] product-grid

## Buying (6)
- [x] variant-selector  ← BUILD FIRST (template for all others)
- [x] quantity-stepper
- [x] add-to-cart-button
- [x] buy-now-button
- [x] stock-indicator
- [x] wishlist-toggle

## Cart (5)
- [x] cart-drawer
- [x] cart-page
- [x] line-item
- [x] order-summary
- [x] promo-code-input

## Checkout (6)
- [x] checkout-steps
- [x] address-form
- [x] shipping-method-selector
- [x] payment-method-selector (UI only)
- [x] express-checkout-buttons
- [x] order-review-block

## Discovery / nav (7)
- [x] search-bar
- [x] filter-panel
- [x] sort-dropdown
- [x] breadcrumbs
- [x] pagination-load-more
- [x] category-card
- [x] store-nav

## Post-purchase (3)
- [x] order-confirmation
- [x] order-tracking-timeline
- [x] order-history-item

## Trust / merch (3)
- [x] trust-badges
- [x] announcement-bar
- [x] shipping-progress-bar

## Interactive set (12), added 2026-12-31
Founder asked for "more components" without naming them. The choice and the
names below are defaults, open to change.
- [x] image-compare
- [x] shop-the-look
- [x] review-form
- [x] product-carousel
- [x] size-guide
- [x] delivery-estimate
- [x] bundle-builder
- [x] sticky-buy-bar
- [x] cart-toast
- [x] slide-to-confirm
- [x] price-range-slider
- [x] sale-countdown

## Motion set (founder approved 2027-01-01)

All share `lib/motion.ts` and take `intensity` (`calm`, `bold`, `none`).

- [x] brand-marquee
- [x] depth-carousel
- [x] glass-nav
- [x] hero-carousel
- [x] liquid-add-to-cart
- [x] liquid-shipping-bar
- [x] liquid-stepper
- [x] liquid-switch
- [x] order-celebration
- [x] particle-image
- [x] product-feed
- [x] scroll-story
- [x] sold-out-dissolve
- [x] swipe-stack
- [x] wishlist-burst

A component gets its checkbox ONLY at full Definition of Done (brief §8):
research file + schema-valid context.json + all states + green tests
(unit, a11y, types) + demo state switcher + auto-generated docs page.
