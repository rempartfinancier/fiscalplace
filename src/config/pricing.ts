/**
 * PRICING CONFIGURATION — single source of truth for every price shown anywhere
 * on the site (pricing page, simulator, CGV, service pages, portal invoices).
 *
 * These figures are a launch recommendation derived from market analysis, not
 * from FiscalPlace's real cost accounting. They are deliberately kept in this
 * isolated config layer so they can be adjusted after launch without touching
 * application logic. Do NOT copy these values into components: import them.
 */

export interface CommissionTier {
  /** Upper bound of the tier in EUR (Infinity for the last tier). */
  upTo: number;
  /** Commission rate applied to the slice of the recovered amount within this tier. */
  rate: number;
}

export const PRICING = {
  currency: "EUR",
  /**
   * Success fee: degressive, MARGINAL by tranche (like income-tax brackets) —
   * each slice of the recovered amount is charged at its own tier rate.
   * Charged ONLY on amounts actually recovered. No recovery, no fee.
   * Standard claims are 100% success-based. Specific cases follow the hybrid
   * model below (`upfrontShare`): same grid, part of it requested upfront.
   */
  successFeeTiers: [
    { upTo: 2_500, rate: 0.25 },
    { upTo: 15_000, rate: 0.18 },
    { upTo: 75_000, rate: 0.12 },
    { upTo: Infinity, rate: 0.08 },
  ] as CommissionTier[],
  /** Minimum fee per successfully recovered claim. Never charged on failure; never charged upfront on a standard claim. */
  floorFee: 39,
  /** The commission never exceeds this amount per claim, whatever the recovery. */
  capFee: 5_000,
  /** Above this recovered amount, institutional/family-office volume pricing is quoted individually. */
  institutionalThreshold: 75_000,

  /**
   * HYBRID MODEL — specific cases ONLY (companies, holding structures, claims
   * that cannot follow the standard route and need a preliminary study).
   * Share of the commission ESTIMATED for the claim (public grid applied to the
   * estimated recovery) that is requested upfront, before the work starts. It is
   * an advance on the commission, credited against the final commission — never
   * a surcharge on top of the grid. The remaining share stays success-based.
   * Standard claims are NOT concerned: nothing is ever requested upfront on them.
   *
   * Deliberately NOT modelled here because not decided yet (shown on the site as
   * `[… À COMPLÉTER]` placeholders, listed in CHANGELOG §18 and in
   * docs/MISE-EN-PRODUCTION.md): the contractual definition of a "specific case",
   * the adjustment rule when the recovered amount differs from the estimate, the
   * fate of the upfront payment if the claim fails, its VAT treatment and the way
   * the funds are collected.
   */
  upfrontShare: 0.2,

  /** Fixed-fee standalone services (one-off, VAT treatment defined in CGV). */
  fixedServices: {
    w8ben: 49,
    w8benE: 129,
    residenceCertificate: 79,
    itin: 149, // deducted from the success fee if the client upgrades to full recovery
    priorityHandling: 89, // per claim close to its statute-of-limitations deadline
  },

  /** Recurring subscription: monitoring & alerts, per portfolio. */
  subscription: {
    monthly: 19,
    yearly: 149,
  },

  /**
   * Partner programme (CGP / wealth managers): share of the success fee
   * FiscalPlace actually collects on referred claims, paid to the partner.
   */
  partnerRevShare: 0.2,

  /**
   * Human-review threshold used by the automation pipeline: claims whose
   * estimated recovery exceeds this amount always get a final human check
   * before filing (compliance guardrail — configurable, never removable).
   */
  humanReviewThreshold: 10_000,
} as const;

export interface CommissionBreakdownLine {
  from: number;
  to: number;
  rate: number;
  fee: number;
}

export interface CommissionResult {
  /** Final fee after floor and cap. */
  fee: number;
  /** Fee before floor/cap adjustments. */
  marginalFee: number;
  breakdown: CommissionBreakdownLine[];
  floorApplied: boolean;
  capApplied: boolean;
  effectiveRate: number;
  net: number;
}

/** Compute the success fee for a recovered amount, per the public grid. */
export function computeCommission(recovered: number): CommissionResult {
  const breakdown: CommissionBreakdownLine[] = [];
  let marginalFee = 0;
  let lower = 0;
  for (const tier of PRICING.successFeeTiers) {
    if (recovered <= lower) break;
    const upper = Math.min(recovered, tier.upTo);
    const slice = upper - lower;
    const fee = slice * tier.rate;
    breakdown.push({ from: lower, to: upper, rate: tier.rate, fee });
    marginalFee += fee;
    lower = tier.upTo;
  }
  let fee = marginalFee;
  let floorApplied = false;
  let capApplied = false;
  if (recovered > 0 && fee < PRICING.floorFee) {
    fee = PRICING.floorFee;
    floorApplied = true;
  }
  if (fee > PRICING.capFee) {
    fee = PRICING.capFee;
    capApplied = true;
  }
  return {
    fee,
    marginalFee,
    breakdown,
    floorApplied,
    capApplied,
    effectiveRate: recovered > 0 ? fee / recovered : 0,
    net: Math.max(0, recovered - fee),
  };
}

/* ------------------------------------------------------------------ */
/* Hybrid model — specific cases only                                  */
/* ------------------------------------------------------------------ */

const toCents = (n: number) => Math.round(n * 100) / 100;

/**
 * Illustrative estimated recovery used by EVERY worked example of the hybrid
 * model (specific-cases page, pricing page, "how we get paid", CGV), so the
 * site never shows two different examples. Not a price, not a threshold.
 */
export const SPECIFIC_CASE_EXAMPLE_ESTIMATE = 20_000;

export interface UpfrontResult {
  /** Commission the public grid yields on the ESTIMATED recovery. */
  estimatedCommission: CommissionResult;
  /** Share of that commission requested upfront (PRICING.upfrontShare). */
  share: number;
  /** Amount requested before the work starts. */
  upfront: number;
  /** Rest of the estimated commission: stays success-based. */
  balanceOnSuccess: number;
}

/**
 * Upfront payment of a SPECIFIC case: PRICING.upfrontShare of the commission
 * estimated with the public grid. Never call this for a standard claim.
 * Above PRICING.institutionalThreshold the commission is quoted individually:
 * the same share then applies to the quoted commission, not to this figure.
 */
export function computeUpfront(estimatedRecovery: number): UpfrontResult {
  const estimatedCommission = computeCommission(estimatedRecovery);
  const upfront = toCents(estimatedCommission.fee * PRICING.upfrontShare);
  return {
    estimatedCommission,
    share: PRICING.upfrontShare,
    upfront,
    balanceOnSuccess: toCents(estimatedCommission.fee - upfront),
  };
}

export interface HybridSettlement {
  /** Commission the public grid yields on the amount ACTUALLY recovered. */
  finalCommission: CommissionResult;
  /** Upfront payment already made, credited against the final commission. */
  upfrontPaid: number;
  /** What is still invoiced once the refund has landed. */
  balanceDue: number;
  /**
   * Part of the upfront payment the final commission does not absorb (recovery
   * lower than estimated, or failed claim). Its fate — refunded or kept — is NOT
   * decided yet: this function only measures it, it does not settle it.
   */
  uncreditedUpfront: number;
}

/** Final settlement of a specific case: the upfront payment is credited against the grid commission. */
export function settleHybridCommission(recovered: number, upfrontPaid: number): HybridSettlement {
  const finalCommission = computeCommission(recovered);
  return {
    finalCommission,
    upfrontPaid,
    balanceDue: toCents(Math.max(0, finalCommission.fee - upfrontPaid)),
    uncreditedUpfront: toCents(Math.max(0, upfrontPaid - finalCommission.fee)),
  };
}
