import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import express from 'express';
import uploadRouter from '../src/routes/upload.js';

function createApp() {
  const app = express();
  app.use(express.json({ limit: '50mb' }));
  app.use('/api/upload', uploadRouter);
  return app;
}

describe('POST /api/upload', () => {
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

  it('returns 400 if no file provided', async () => {
    const res = await fetch(`${baseUrl}/api/upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toBeDefined();
  });

  it('returns 400 if file is not CSV', async () => {
    const notCsv = Buffer.from('hello world').toString('base64');
    const res = await fetch(`${baseUrl}/api/upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ file: notCsv, filename: 'test.txt' }),
    });
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toBeDefined();
  });

  it('parses valid CSV and returns preview with first 10 rows and total count', async () => {
    const rows = Array.from({ length: 15 }, (_, i) => `name${i},email${i}@test.com`);
    const csv = 'name,email\n' + rows.join('\n');
    const base64 = Buffer.from(csv).toString('base64');

    const res = await fetch(`${baseUrl}/api/upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ file: base64, filename: 'leads.csv' }),
    });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.preview).toHaveLength(10);
    expect(json.totalRows).toBe(15);
    expect(json.preview[0]).toEqual({ name: 'name0', email: 'email0@test.com' });
  });

  it('handles CSV with various column names', async () => {
    const csv = 'First Name,Phone,Company,City,Status\nJohn,123456,Acme,NYC,Active\nJane,789012,TechCo,LA,Pending';
    const base64 = Buffer.from(csv).toString('base64');

    const res = await fetch(`${baseUrl}/api/upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ file: base64, filename: 'custom.csv' }),
    });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.headers).toEqual(['First Name', 'Phone', 'Company', 'City', 'Status']);
    expect(json.preview[0]).toEqual({
      'First Name': 'John',
      Phone: '123456',
      Company: 'Acme',
      City: 'NYC',
      Status: 'Active',
    });
    expect(json.totalRows).toBe(2);
  });

  it('returns correct structure with preview, totalRows, and headers', async () => {
    const csv = 'a,b\n1,2';
    const base64 = Buffer.from(csv).toString('base64');

    const res = await fetch(`${baseUrl}/api/upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ file: base64, filename: 'test.csv' }),
    });
    const json = await res.json();

    expect(json).toHaveProperty('preview');
    expect(json).toHaveProperty('totalRows');
    expect(json).toHaveProperty('headers');
    expect(Array.isArray(json.preview)).toBe(true);
    expect(typeof json.totalRows).toBe('number');
    expect(Array.isArray(json.headers)).toBe(true);
  });
});
