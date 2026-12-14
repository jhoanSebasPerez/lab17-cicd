import { validateBody } from '../src/validation';

const VALID_INPUT = {
  principal: 1000,
  rate: 0.05,
  timesCompounded: 12,
  years: 10,
};

describe('validateBody', () => {
  // ─── Happy-path ─────────────────────────────────────────────────────────────

  it('passes with valid input', () => {
    expect(validateBody(VALID_INPUT)).toEqual({ valid: true });
  });

  it('allows rate = 0 (zero-interest scenario)', () => {
    expect(validateBody({ ...VALID_INPUT, rate: 0 })).toEqual({ valid: true });
  });

  it('allows years = 0 (instant snapshot)', () => {
    expect(validateBody({ ...VALID_INPUT, years: 0 })).toEqual({ valid: true });
  });

  // ─── Missing required fields ─────────────────────────────────────────────────

  describe('missing required fields', () => {
    it.each(['principal', 'rate', 'timesCompounded', 'years'])(
      'rejects when %s is undefined',
      (field) => {
        const input = { ...VALID_INPUT, [field]: undefined };
        const result = validateBody(input as Record<string, unknown>);

        expect(result.valid).toBe(false);
        expect(result.message).toContain(field);
      },
    );

    it.each(['principal', 'rate', 'timesCompounded', 'years'])(
      'rejects when %s is null',
      (field) => {
        const input = { ...VALID_INPUT, [field]: null };
        const result = validateBody(input as Record<string, unknown>);

        expect(result.valid).toBe(false);
        expect(result.message).toContain(field);
      },
    );
  });

  // ─── Type validation ──────────────────────────────────────────────────────────

  describe('type validation', () => {
    it('rejects string principal', () => {
      const result = validateBody({ ...VALID_INPUT, principal: 'abc' });
      expect(result.valid).toBe(false);
      expect(result.message).toContain('principal');
    });

    it('rejects string rate', () => {
      const result = validateBody({ ...VALID_INPUT, rate: '5%' });
      expect(result.valid).toBe(false);
      expect(result.message).toContain('rate');
    });

    it('rejects NaN timesCompounded', () => {
      const result = validateBody({ ...VALID_INPUT, timesCompounded: NaN });
      expect(result.valid).toBe(false);
      expect(result.message).toContain('timesCompounded');
    });

    it('rejects NaN years', () => {
      const result = validateBody({ ...VALID_INPUT, years: NaN });
      expect(result.valid).toBe(false);
      expect(result.message).toContain('years');
    });

    it('rejects boolean rate', () => {
      const result = validateBody({ ...VALID_INPUT, rate: true });
      expect(result.valid).toBe(false);
    });
  });

  // ─── Range validation ─────────────────────────────────────────────────────────

  describe('range validation', () => {
    it('rejects principal = 0', () => {
      const result = validateBody({ ...VALID_INPUT, principal: 0 });
      expect(result.valid).toBe(false);
      expect(result.message).toContain('principal');
    });

    it('rejects negative principal', () => {
      const result = validateBody({ ...VALID_INPUT, principal: -100 });
      expect(result.valid).toBe(false);
      expect(result.message).toContain('principal');
    });

    it('rejects Infinity principal', () => {
      const result = validateBody({ ...VALID_INPUT, principal: Infinity });
      expect(result.valid).toBe(false);
      expect(result.message).toContain('principal');
    });

    it('rejects negative rate', () => {
      const result = validateBody({ ...VALID_INPUT, rate: -0.05 });
      expect(result.valid).toBe(false);
      expect(result.message).toContain('rate');
    });

    it('rejects Infinity rate', () => {
      const result = validateBody({ ...VALID_INPUT, rate: Infinity });
      expect(result.valid).toBe(false);
      expect(result.message).toContain('rate');
    });

    it('rejects timesCompounded = 0', () => {
      const result = validateBody({ ...VALID_INPUT, timesCompounded: 0 });
      expect(result.valid).toBe(false);
      expect(result.message).toContain('timesCompounded');
    });

    it('rejects negative timesCompounded', () => {
      const result = validateBody({ ...VALID_INPUT, timesCompounded: -1 });
      expect(result.valid).toBe(false);
      expect(result.message).toContain('timesCompounded');
    });

    it('rejects non-integer timesCompounded', () => {
      const result = validateBody({ ...VALID_INPUT, timesCompounded: 1.5 });
      expect(result.valid).toBe(false);
      expect(result.message).toContain('timesCompounded');
    });

    it('rejects negative years', () => {
      const result = validateBody({ ...VALID_INPUT, years: -1 });
      expect(result.valid).toBe(false);
      expect(result.message).toContain('years');
    });

    it('rejects Infinity years', () => {
      const result = validateBody({ ...VALID_INPUT, years: Infinity });
      expect(result.valid).toBe(false);
      expect(result.message).toContain('years');
    });
  });
});
