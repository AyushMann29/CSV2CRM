import { describe, it, expect, beforeAll, afterAll, vi, beforeEach } from 'vitest';
import express from 'express';
import { errorHandler, notFoundHandler } from '../src/utils/error-handler.js';
import { AppError, ValidationError, AIError } from '../src/types/errors.js';

function createApp() {
  const app = express();
  app.use(express.json());

  app.get('/api/test/app-error', () => {
    throw new AppError('Something went wrong', 400);
  });

  app.get('/api/test/validation-error', () => {
    throw new ValidationError('Invalid input');
  });

  app.get('/api/test/ai-error', () => {
    throw new AIError('AI processing failed');
  });

  app.get('/api/test/generic-error', () => {
    throw new Error('Unexpected error');
  });

  app.get('/api/test/async-error', async () => {
    throw new AppError('Async error', 422);
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

describe('Error Handler Middleware', () => {
  let server: ReturnType<ReturnType<typeof createApp>['listen']>;
  let baseUrl: string;

  beforeAll(async () => {
    const app = createApp();
    await new Promise<void>((resolve) => {
      server = app.listen(0, () => {
        const addr = server.address();
        baseUrl = `http://localhost:${typeof addr === 'object' && addr ? addr.port : 0}`;
        resolve();
      });
    });
  });

  afterAll(() => {
    server.close();
  });

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns JSON error response with status code and message for AppError', async () => {
    const res = await fetch(`${baseUrl}/api/test/app-error`);
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json).toEqual({ error: 'Something went wrong' });
  });

  it('defaults to 500 if no status code provided (generic Error)', async () => {
    const res = await fetch(`${baseUrl}/api/test/generic-error`);
    expect(res.status).toBe(500);
    const json = await res.json();
    expect(json).toEqual({ error: 'Internal Server Error' });
  });

  it('logs error via console.error', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    await fetch(`${baseUrl}/api/test/app-error`);
    expect(spy).toHaveBeenCalled();
  });

  it('handles 404 for unknown routes', async () => {
    const res = await fetch(`${baseUrl}/api/nonexistent`);
    expect(res.status).toBe(404);
    const json = await res.json();
    expect(json).toEqual({ error: 'Not Found' });
  });

  it('handles ValidationError with 400 status', async () => {
    const res = await fetch(`${baseUrl}/api/test/validation-error`);
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json).toEqual({ error: 'Invalid input' });
  });

  it('handles AIError with 500 status', async () => {
    const res = await fetch(`${baseUrl}/api/test/ai-error`);
    expect(res.status).toBe(500);
    const json = await res.json();
    expect(json).toEqual({ error: 'AI processing failed' });
  });

  it('handles async errors with correct status code', async () => {
    const res = await fetch(`${baseUrl}/api/test/async-error`);
    expect(res.status).toBe(422);
    const json = await res.json();
    expect(json).toEqual({ error: 'Async error' });
  });
});
