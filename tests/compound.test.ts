import { calculateCompoundInterest } from '../src/compound';

describe('calculateCompoundInterest', () => {
  // ─── Happy-path ─────────────────────────────────────────────────────────────

  it('calculates correctly with standard inputs (monthly, 10 years)', () => {
    const result = calculateCompoundInterest({
      principal: 1000,
      rate: 0.05,
      timesCompounded: 12,
      years: 10,
    });

    expect(result.amount).toBe(1647.01);
    expect(result.interest).toBe(647.01);
    expect(result.principal).toBe(1000);
    expect(result.rate).toBe(0.05);
    expect(result.timesCompounded).toBe(12);
    expect(result.years).toBe(10);
  });

  it('calculates correctly with annual compounding (n=1)', () => {
    // A = 1000 * (1 + 0.1 / 1)^(1 * 2) = 1000 * 1.21 = 1210
    const result = calculateCompoundInterest({
      principal: 1000,
      rate: 0.1,
      timesCompounded: 1,
      years: 2,
    });

    expect(result.amount).toBe(1210);
    expect(result.interest).toBe(210);
  });

  it('calculates correctly with quarterly compounding', () => {
    const result = calculateCompoundInterest({
      principal: 1000,
      rate: 0.03,
      timesCompounded: 4,
      years: 5,
    });

    // A = 1000 * (1 + 0.03/4)^(4*5) = 1000 * (1.0075)^20 ≈ 1161.18
    expect(result.amount).toBe(1161.18);
  });

  it('handles large timesCompounded (daily compounding, n=365)', () => {
    const result = calculateCompoundInterest({
      principal: 1000,
      rate: 0.05,
      timesCompounded: 365,
      years: 1,
    });

    // Approaches continuous compounding: e^0.05 * 1000 ≈ 1051.27
    expect(result.amount).toBeGreaterThan(1051);
    expect(result.amount).toBeLessThan(1052);
  });

  // ─── Edge cases ─────────────────────────────────────────────────────────────

  it('returns principal unchanged when years = 0', () => {
    const result = calculateCompoundInterest({
      principal: 1000,
      rate: 0.05,
      timesCompounded: 12,
      years: 0,
    });

    expect(result.amount).toBe(1000);
    expect(result.interest).toBe(0);
  });

  it('returns principal unchanged when rate = 0', () => {
    const result = calculateCompoundInterest({
      principal: 1000,
      rate: 0,
      timesCompounded: 12,
      years: 10,
    });

    expect(result.amount).toBe(1000);
    expect(result.interest).toBe(0);
  });

  it('rounds results to 2 decimal places', () => {
    const result = calculateCompoundInterest({
      principal: 1234.56,
      rate: 0.075,
      timesCompounded: 12,
      years: 7,
    });

    const decimals = (n: number) => (n.toString().split('.')[1] ?? '').length;

    expect(decimals(result.amount)).toBeLessThanOrEqual(2);
    expect(decimals(result.interest)).toBeLessThanOrEqual(2);
  });

  it('handles large principal values', () => {
    const result = calculateCompoundInterest({
      principal: 1_000_000,
      rate: 0.04,
      timesCompounded: 12,
      years: 20,
    });

    expect(result.amount).toBeGreaterThan(2_000_000);
    // Both amount and interest are independently rounded to 2 decimal places
    expect(result.interest).toBeCloseTo(result.amount - result.principal, 1);
  });
});
