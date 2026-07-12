# Component inventory (38 core)

From brief §5. Adding/cutting components requires founder sign-off.
States: skeletons (card/grid/cart/page) + empty states (cart/search/orders)
ship as variants of these, not separate components.

**Phase 2 demo subset — build first, in this order:**
variant-selector → product-card → price → add-to-cart-button → cart-drawer

## Product display (8)
- [x] product-card
- [ ] product-gallery
- [x] price
- [ ] product-badge
- [ ] rating-stars
- [ ] reviews-section
- [ ] product-description-tabs
- [ ] product-grid

## Buying (6)
- [x] variant-selector  ← BUILD FIRST (template for all others)
- [ ] quantity-stepper
- [x] add-to-cart-button
- [ ] buy-now-button
- [ ] stock-indicator
- [ ] wishlist-toggle

## Cart (5)
- [x] cart-drawer
- [x] cart-page
- [x] line-item
- [x] order-summary
- [x] promo-code-input

## Checkout (6)
- [ ] checkout-steps
- [ ] address-form
- [ ] shipping-method-selector
- [ ] payment-method-selector (UI only)
- [ ] express-checkout-buttons
- [ ] order-review-block

## Discovery / nav (7)
- [ ] search-bar
- [ ] filter-panel
- [ ] sort-dropdown
- [ ] breadcrumbs
- [ ] pagination-load-more
- [ ] category-card
- [ ] store-nav

## Post-purchase (3)
- [ ] order-confirmation
- [ ] order-tracking-timeline
- [ ] order-history-item

## Trust / merch (3)
- [ ] trust-badges
- [ ] announcement-bar
- [ ] shipping-progress-bar

A component gets its checkbox ONLY at full Definition of Done (brief §8):
research file + schema-valid context.json + all states + green tests
(unit, a11y, types) + demo state switcher + auto-generated docs page.
