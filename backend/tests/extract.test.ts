import { describe, it, expect, vi, beforeAll, afterAll, beforeEach } from 'vitest';
import express from 'express';

const mockExtractAllRows = vi.hoisted(() => vi.fn());

vi.mock('../src/services/ai-extraction.js', () => ({
  extractAllRows: mockExtractAllRows,
}));

import extractRouter from '../src/routes/extract.js';

function createApp() {
  const app = express();
  app.use(express.json({ limit: '50mb' }));
  app.use('/api/extract', extractRouter);
  return app;
}

describe('POST /api/extract', () => {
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
    mockExtractAllRows.mockReset();
  });

  it('returns 400 if no rows provided', async () => {
    const res = await fetch(`${baseUrl}/api/extract`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toBeDefined();
  });

  it('returns 400 if rows is not an array', async () => {
    const res = await fetch(`${baseUrl}/api/extract`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rows: 'not-an-array', headers: [] }),
    });
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toBeDefined();
  });

  it('processes rows through AI and returns CRM records', async () => {
    const sampleRecords = [
      {
        created_at: '2024-01-15T10:30:00Z',
        name: 'John Doe',
        email: 'john@example.com',
        country_code: '+1',
        mobile_without_country_code: '5551234567',
        company: 'Acme Corp',
        city: 'New York',
        state: 'NY',
        country: 'US',
        lead_owner: 'Agent1',
        crm_status: 'GOOD_LEAD_FOLLOW_UP',
        crm_note: '',
        data_source: 'leads_on_demand',
        possession_time: '6 months',
        description: 'Interested in 2BHK',
      },
    ];

    mockExtractAllRows.mockResolvedValueOnce({
      records: sampleRecords,
      total: 1,
      imported: 1,
      skipped: 0,
    });

    const rows = [{ Name: 'John Doe', Email: 'john@example.com' }];
    const headers = ['Name', 'Email'];

    const res = await fetch(`${baseUrl}/api/extract`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rows, headers }),
    });

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.records).toHaveLength(1);
    expect(json.records[0].name).toBe('John Doe');
    expect(json.records[0].email).toBe('john@example.com');
    expect(mockExtractAllRows).toHaveBeenCalledWith(rows, headers);
  });

  it('returns metadata with total, imported, skipped counts', async () => {
    const sampleRecords = [
      {
        created_at: '',
        name: 'User1',
        email: 'user1@test.com',
        country_code: '',
        mobile_without_country_code: '111',
        company: '',
        city: '',
        state: '',
        country: '',
        lead_owner: '',
        crm_status: '',
        crm_note: '',
        data_source: '',
        possession_time: '',
        description: '',
      },
    ];

    mockExtractAllRows.mockResolvedValueOnce({
      records: sampleRecords,
      total: 3,
      imported: 1,
      skipped: 2,
    });

    const rows = [{ Name: 'User1' }, { Name: 'User2' }, { Name: 'User3' }];
    const headers = ['Name'];

    const res = await fetch(`${baseUrl}/api/extract`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rows, headers }),
    });

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.metadata).toEqual({
      total: 3,
      imported: 1,
      skipped: 2,
    });
    expect(json.records).toHaveLength(1);
  });

  it('returns 500 if AI extraction fails', async () => {
    mockExtractAllRows.mockRejectedValueOnce(new Error('AI service unavailable'));

    const rows = [{ Name: 'Test', Email: 'test@test.com' }];
    const headers = ['Name', 'Email'];

    const res = await fetch(`${baseUrl}/api/extract`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rows, headers }),
    });

    expect(res.status).toBe(500);
    const json = await res.json();
    expect(json.error).toBeDefined();
  });
});
