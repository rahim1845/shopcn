# Research: price

Date: 2026-07-12. Method: public a11y guidelines (Orange, AccessiCart, Web
Axe), Intl.NumberFormat platform docs, store patterns from public record.
Original synthesis.

## Store patterns
- **Amazon** — sale: red current price + struck "List price"; superscript
  cents (visual only). **Nike** — current + struck previous + "% off" note.
  **ASOS/Zara** — struck original, highlighted sale price, sometimes
  colored. **Apple** — single price, "From $X" for ranges.
- Ranges on listings: "From $29" or "$29 – $49" when variants differ.

## Public research / a11y findings
- Strikethrough carries NO semantics for most screen readers — a struck
  original price is heard as a bare second number ("$20.99… $27.99, which
  applies?"). Documented by AccessiCart, Web Axe, Orange guidelines.
- Fixes: `<s>`/`<del>` (NVDA announces `del`) PLUS visually-hidden textual
  labels ("Current price:", "Original price:") — belt and suspenders.
- Currency formatting must come from `Intl.NumberFormat` with explicit
  locale + currency — never string concatenation (wrong symbol position in
  many locales, RTL breakage, minor-unit errors for JPY etc.).

## Choices
| Question | Choice + why |
|---|---|
| Formatting | `Intl.NumberFormat(locale, { style: "currency" })` over Money minor units; zero-decimal currencies handled via the API's own currency data |
| Sale markup | `<s>` around original + sr-only "Original price:" / "Current price:" labels; sale color via `--price-sale` token |
| compareAt ≤ current | Treat as NOT a sale (data error tolerance) — render current only |
| Ranges | `PriceRange` → "From X" (short) or "X – Y" (full) variants |
| Unit price | optional suffix ("€2.50 / 100 ml") for EU-style requirements |

## Anti-patterns (wild)
1. Strikethrough-only sale price with no SR labels (bare numbers).
2. Hand-concatenated "$" + amount (breaks non-US locales/RTL).
3. Sale price conveyed by color alone (WCAG 1.4.1 use-of-color failure).
4. Showing "$0.00" while price data loads (reads as free) — skeleton instead.

## A11y pattern
No ARIA widget — plain text with correct semantics: `<s>` for original,
sr-only prefixes, `dir`-safe formatting via Intl. Sale color paired with the
strike + labels so color is never the only signal.

## Sources
- https://accessicart.com/accessible-sale-prices/
- https://www.webaxe.org/strikethrough-html-accessibility/
- https://a11y-guidelines.orange.com/en/articles/price-vocalization/
- https://a11y.tips/blog/discounted-price/
