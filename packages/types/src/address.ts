/**
 * Address type consumed by address-form, order-review-block, and
 * order-confirmation. Field optionality follows international reality:
 * many locales have no first/last split, no region, or no postal code —
 * address-form decides per-country requirements; the type stays permissive.
 */

export interface Address {
  /**
   * Full name as a single field (the international-safe default —
   * GOV.UK pattern). Prefer this over firstName/lastName when collecting.
   */
  name?: string;
  /** Split name parts, for platforms that require them. */
  firstName?: string;
  lastName?: string;
  company?: string;
  /** Street address, building number, etc. */
  line1: string;
  /** Apartment, suite, unit — always optional, never required by UIs. */
  line2?: string;
  city: string;
  /** State / province / region, where the country uses one. */
  region?: string;
  /** Postal / ZIP code, where the country uses one. */
  postalCode?: string;
  /** ISO 3166-1 alpha-2, e.g. "US", "AE", "GB". */
  countryCode: string;
  /** E.164 preferred, but stored as given — validation is the form's job. */
  phone?: string;
}
