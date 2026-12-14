import express, { Application, Request, Response, NextFunction } from 'express';
import router from './routes';

const app: Application = express();

// ─── Middleware ───────────────────────────────────────────────────────────────

app.use(express.json());

// ─── Routes ───────────────────────────────────────────────────────────────────

app.use('/', router);

// ─── 404 handler ──────────────────────────────────────────────────────────────

app.use((_req: Request, res: Response): void => {
  res.status(404).json({ message: 'Route not found' });
});

// ─── Error handlers (must be placed after all routes) ────────────────────────

// Catch malformed JSON sent by express.json()
app.use(
  (
    err: SyntaxError & { status?: number },
    _req: Request,
    res: Response,
    next: NextFunction,
  ): void => {
    if (err instanceof SyntaxError && err.status === 400) {
      res.status(400).json({ message: 'Invalid JSON in request body' });
      return;
    }
    next(err);
  },
);

// Generic error handler — catches any unhandled error
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((_err: Error, _req: Request, res: Response, _next: NextFunction): void => {
  res.status(500).json({ message: 'Internal server error' });
});

export default app;
