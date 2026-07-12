/**
 * Money and pricing primitives.
 *
 * All amounts are integers in the currency's minor unit (cents, pence, …):
 * $19.99 -> { amount: 1999, currencyCode: "USD" }. Integer minor units avoid
 * floating-point drift and adapt cleanly from any platform (adapters divide
 * or multiply once at the boundary). Zero-decimal currencies (JPY, KRW) use
 * the amount as-is: ¥500 -> { amount: 500, currencyCode: "JPY" }.
 */

/** ISO 4217 alphabetic currency code, e.g. "USD", "EUR", "JPY". */
export type CurrencyCode = string;

export interface Money {
  /** Integer amount in the currency's minor unit (e.g. cents). */
  amount: number;
  currencyCode: CurrencyCode;
}

/**
 * A sellable price. `compareAt` is the pre-discount price and is only
 * meaningful when greater than `current` (render as strikethrough +
 * accessible "was/now" text — the `price` component owns presentation).
 */
export interface Price {
  current: Money;
  compareAt?: Money;
  /**
   * Legally required unit pricing in some markets (e.g. EU: "€2.50 / 100 ml").
   * `unit` is the human-readable measure the amount is per.
   */
  unitPrice?: {
    amount: Money;
    unit: string;
  };
}

/**
 * Price spread across a product's variants, for "from $29" / "$29 – $49"
 * presentations. `min` equals `max` when all variants share one price.
 */
export interface PriceRange {
  min: Money;
  max: Money;
}
