import type { Request, Response, NextFunction } from 'express';
import { AppError } from '../types/errors.js';

export function notFoundHandler(_req: Request, res: Response, _next: NextFunction): void {
  res.status(404).json({ error: 'Not Found' });
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const statusCode = err instanceof AppError ? err.statusCode : 500;
  const message = statusCode === 500 && !(err instanceof AppError) ? 'Internal Server Error' : err.message;

  console.error(`[Error] ${statusCode}: ${err.message}`);

  res.status(statusCode).json({ error: message });
}
