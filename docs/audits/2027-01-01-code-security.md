# Code and security audit, 2027-01-01

Scope: all code in `packages/*` and `apps/www`, the public endpoints, the build, CI, dependencies and
git history. Every problem below was reproduced or read in the code first, then fixed.

**Result: no secrets, no known-vulnerable packages, no way in found.** Two inputs were checked too
loosely, and a batch of real bugs was fixed. 671 tests pass (56 new).

## Security

| Problem | Fix |
| --- | --- |
| `order-tracking-timeline` turned any address into a link, `javascript:` included. The most serious one: shops fill it from carrier feeds. | Only http(s) addresses become links |
| `brand.json` fonts could hold an open quote or comment that swallows the CSS after it | Only names, closed quotes and `var()` pass |
| MCP `get_component` handed out the registry index as if it were a component (public data, wrong answer) | Refused |
| CI actions were pinned to tags, which can be moved | Pinned to commits; CI now builds the site too |
| `.claude/scheduled_tasks.lock` was in the public repo (a session id and a process number, no secret) | Untracked and ignored. Still in old commits |

Clean: `pnpm audit`, git history for secrets, path traversal, `__proto__`, malformed JSON, `/.env`, `/.git`.

## Components

- **Page crashes on bad data.** Ratings above 5 (`product-card`), unreadable dates (`reviews-section`,
  `order-history-item`, `order-tracking-timeline`, `stock-indicator`, `sale-countdown`,
  `delivery-estimate`) and unknown currency codes (`price-range-slider`) threw while rendering.
  They now leave that detail out.
- `price-range-slider` read "2.500" yen in German as 3 yen.
- `review-form` could submit a default rating of 9 or 2.5 stars.
- `slide-to-confirm` could keep following the mouse after release.
- Keyboard and screen reader: `variant-selector` could not be reached when everything was sold out;
  `address-form` did not return to its error list on a second failed try.

## Demo store

- The cart could say free shipping was unlocked while checkout still charged for it: one counted
  before discounts, the other after. Both count after.
- Standard shipping was free, but the help page says $6 under $75. It is $6 now.
- The shipping list showed $15 for Express when the order would be charged $0.
- Apple Pay and Google Pay orders had no shipping or tax.
- "Your cart is empty" flashed after placing an order.
- "Order confirmed" was listed twice in tracking.
- Undo put the whole cart back, losing later changes. It now takes back only that item.
- Prices and discounts were trusted from browser storage, and damaged storage could break pages.
  Only ids, quantities and the promo code are read now.

## Build and speed

- The registry build stops if a component needs a package we have not listed. Before, it would have
  shipped a component that installs broken.
- The live site reads each registry file once. 50 searches in one request: about 1,070 ms before
  (development server), 15 ms now (production build), so part of that gain is the build type.

## Left for the founder

Branch protection, Dependabot and private vulnerability reporting on GitHub. `SECURITY.md` asks for
private reports but gives no way to send one.

Not checked: real phones, Safari, Firefox, screen readers.
