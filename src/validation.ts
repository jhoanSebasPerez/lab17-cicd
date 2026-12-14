// ─── Types ────────────────────────────────────────────────────────────────────

export interface ValidationResult {
  valid: boolean;
  message?: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const REQUIRED_FIELDS = ['principal', 'rate', 'timesCompounded', 'years'] as const;

// ─── Validation ───────────────────────────────────────────────────────────────

/**
 * Validates the request body for the compound interest endpoint.
 * Returns { valid: true } on success or { valid: false, message } on failure.
 */
export function validateBody(data: Record<string, unknown>): ValidationResult {
  // 1. Required fields
  for (const field of REQUIRED_FIELDS) {
    if (data[field] === undefined || data[field] === null) {
      return { valid: false, message: `Missing required field: ${field}` };
    }
  }

  const { principal, rate, timesCompounded, years } = data;

  // 2. Type checks (must be a non-NaN number)
  if (typeof principal !== 'number' || Number.isNaN(principal)) {
    return { valid: false, message: 'Invalid type for field: principal — must be a number' };
  }
  if (typeof rate !== 'number' || Number.isNaN(rate)) {
    return { valid: false, message: 'Invalid type for field: rate — must be a number' };
  }
  if (typeof timesCompounded !== 'number' || Number.isNaN(timesCompounded)) {
    return {
      valid: false,
      message: 'Invalid type for field: timesCompounded — must be a number',
    };
  }
  if (typeof years !== 'number' || Number.isNaN(years)) {
    return { valid: false, message: 'Invalid type for field: years — must be a number' };
  }

  // 3. Range / domain checks
  if (!Number.isFinite(principal) || principal <= 0) {
    return { valid: false, message: 'Field principal must be a positive finite number' };
  }
  if (!Number.isFinite(rate) || rate < 0) {
    return { valid: false, message: 'Field rate must be a non-negative finite number' };
  }
  if (!Number.isFinite(timesCompounded) || !Number.isInteger(timesCompounded) || timesCompounded < 1) {
    return { valid: false, message: 'Field timesCompounded must be a positive integer' };
  }
  if (!Number.isFinite(years) || years < 0) {
    return { valid: false, message: 'Field years must be a non-negative finite number' };
  }

  return { valid: true };
}
