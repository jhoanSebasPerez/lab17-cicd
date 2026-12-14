// ─── Types ────────────────────────────────────────────────────────────────────

export interface CompoundInterestInput {
  principal: number;       // P — initial capital
  rate: number;            // r — annual interest rate as decimal (e.g. 0.05 = 5 %)
  timesCompounded: number; // n — compounding periods per year
  years: number;           // t — investment duration in years
}

export interface CompoundInterestResult {
  principal: number;
  rate: number;
  timesCompounded: number;
  years: number;
  amount: number;   // A — final amount
  interest: number; // A - P
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

// ─── Core calculation ─────────────────────────────────────────────────────────

/**
 * Calculates compound interest using the formula:
 *   A = P * (1 + r / n) ^ (n * t)
 */
export function calculateCompoundInterest({
  principal,
  rate,
  timesCompounded,
  years,
}: CompoundInterestInput): CompoundInterestResult {
  const amount = round2(
    principal * Math.pow(1 + rate / timesCompounded, timesCompounded * years),
  );
  const interest = round2(amount - principal);

  return { principal, rate, timesCompounded, years, amount, interest };
}
