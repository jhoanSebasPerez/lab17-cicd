import { Router, Request, Response } from 'express';
import { validateBody } from './validation';
import { calculateCompoundInterest } from './compound';

const router = Router();

// ─── GET /health ──────────────────────────────────────────────────────────────

router.get('/health', (_req: Request, res: Response): void => {
  res.status(200).json({ status: 'ok' });
});

// ─── POST /compound-interest ──────────────────────────────────────────────────

/**
 * Calculates compound interest from the provided parameters.
 *
 * Body: { principal, rate, timesCompounded, years }
 *   principal       — initial capital (must be > 0)
 *   rate            — annual interest rate as decimal (e.g. 0.05 = 5 %, must be >= 0)
 *   timesCompounded — compounding periods per year (positive integer, e.g. 12 = monthly)
 *   years           — investment duration in years (must be >= 0)
 *
 * Response 200: { principal, rate, timesCompounded, years, amount, interest }
 * Response 400: { message } when validation fails
 */
router.post('/compound-interest', (req: Request, res: Response): void => {
  const body = req.body as Record<string, unknown>;

  const validation = validateBody(body);
  if (!validation.valid) {
    res.status(400).json({ message: validation.message });
    return;
  }

  const result = calculateCompoundInterest({
    principal: body.principal as number,
    rate: body.rate as number,
    timesCompounded: body.timesCompounded as number,
    years: body.years as number,
  });

  res.status(200).json(result);
});

export default router;
