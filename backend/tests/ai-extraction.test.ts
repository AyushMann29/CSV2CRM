import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const mockGenerateContent = vi.hoisted(() => vi.fn());

vi.mock('@google/generative-ai', () => ({
  GoogleGenerativeAI: vi.fn(function () {
    return {
      getGenerativeModel: vi.fn(() => ({
        generateContent: mockGenerateContent,
      })),
    };
  }),
}));

import { extractAllRows, _setBackoffBaseMs } from '../src/services/ai-extraction.js';

function mockSuccess(records: any[]) {
  mockGenerateContent.mockResolvedValueOnce({
    response: {
      text: () => JSON.stringify({ records }),
    },
  });
}

describe('AI Extraction Service', () => {
  beforeEach(() => {
    mockGenerateContent.mockReset();
    _setBackoffBaseMs(0);
    process.env.GEMINI_API_KEY = 'test-key';
  });

  afterEach(() => {
    _setBackoffBaseMs(1000);
  });

  it('extractFields maps a single row to CRM fields', async () => {
    mockSuccess([
      { name: 'John Doe', email: 'john@example.com', mobile_without_country_code: '9876543210' },
    ]);

    const rows = [{ 'First Name': 'John Doe', Email: 'john@example.com', 'Phone Number': '9876543210' }];
    const headers = ['First Name', 'Email', 'Phone Number'];

    const result = await extractAllRows(rows, headers);

    expect(result.records).toHaveLength(1);
    expect(result.records[0].name).toBe('John Doe');
    expect(result.records[0].email).toBe('john@example.com');
    expect(result.records[0].mobile_without_country_code).toBe('9876543210');
    expect(result.imported).toBe(1);
    expect(result.skipped).toBe(0);
  });

  it('Handles Facebook Lead Export format', async () => {
    mockSuccess([
      { name: 'Jane Smith', email: 'jane@test.com', mobile_without_country_code: '1234567890' },
    ]);

    const rows = [{ full_name: 'Jane Smith', email_address: 'jane@test.com', mobile_number: '1234567890' }];
    const headers = ['full_name', 'email_address', 'mobile_number'];

    const result = await extractAllRows(rows, headers);

    expect(result.records).toHaveLength(1);
    expect(result.records[0].name).toBe('Jane Smith');
    expect(result.records[0].email).toBe('jane@test.com');
    expect(result.records[0].mobile_without_country_code).toBe('1234567890');
  });

  it('Skips records with neither email nor mobile', async () => {
    mockSuccess([{ name: 'No Contact', company: 'TestCo' }]);

    const rows = [{ 'First Name': 'No Contact', Company: 'TestCo' }];
    const headers = ['First Name', 'Company'];

    const result = await extractAllRows(rows, headers);

    expect(result.records).toHaveLength(0);
    expect(result.skipped).toBe(1);
  });

  it('Multiple emails: first in email, rest in crm_note', async () => {
    mockSuccess([{ name: 'Test User', email: 'email1@test.com, email2@test.com' }]);

    const rows = [{ Name: 'Test User', Email: 'email1@test.com, email2@test.com' }];
    const headers = ['Name', 'Email'];

    const result = await extractAllRows(rows, headers);

    expect(result.records).toHaveLength(1);
    expect(result.records[0].email).toBe('email1@test.com');
    expect(result.records[0].crm_note).toContain('email2@test.com');
  });

  it('Multiple mobiles: first in mobile, rest in crm_note', async () => {
    mockSuccess([
      { name: 'Test User', email: 'test@test.com', mobile_without_country_code: '1111111111, 2222222222' },
    ]);

    const rows = [{ Name: 'Test User', Email: 'test@test.com', Phone: '1111111111, 2222222222' }];
    const headers = ['Name', 'Email', 'Phone'];

    const result = await extractAllRows(rows, headers);

    expect(result.records).toHaveLength(1);
    expect(result.records[0].mobile_without_country_code).toBe('1111111111');
    expect(result.records[0].crm_note).toContain('2222222222');
  });

  it('crm_status only uses allowed enum values', async () => {
    mockSuccess([
      { name: 'Test', email: 'test@test.com', crm_status: 'INVALID_STATUS' },
      { name: 'Test2', email: 'test2@test.com', crm_status: 'GOOD_LEAD_FOLLOW_UP' },
    ]);

    const rows = [
      { Name: 'Test', Email: 'test@test.com', Status: 'INVALID_STATUS' },
      { Name: 'Test2', Email: 'test2@test.com', Status: 'GOOD_LEAD_FOLLOW_UP' },
    ];
    const headers = ['Name', 'Email', 'Status'];

    const result = await extractAllRows(rows, headers);

    expect(result.records).toHaveLength(2);
    expect(result.records[0].crm_status).toBe('');
    expect(result.records[1].crm_status).toBe('GOOD_LEAD_FOLLOW_UP');
  });

  it('data_source only uses allowed enum values or blank', async () => {
    mockSuccess([
      { name: 'Test', email: 'test@test.com', data_source: 'unknown_source' },
      { name: 'Test2', email: 'test2@test.com', data_source: 'leads_on_demand' },
    ]);

    const rows = [
      { Name: 'Test', Email: 'test@test.com', Source: 'unknown_source' },
      { Name: 'Test2', Email: 'test2@test.com', Source: 'leads_on_demand' },
    ];
    const headers = ['Name', 'Email', 'Source'];

    const result = await extractAllRows(rows, headers);

    expect(result.records).toHaveLength(2);
    expect(result.records[0].data_source).toBe('');
    expect(result.records[1].data_source).toBe('leads_on_demand');
  });

  it('created_at is in a format compatible with new Date()', async () => {
    mockSuccess([{ name: 'Test', email: 'test@test.com', created_at: '2024-01-15T10:30:00Z' }]);

    const rows = [{ Name: 'Test', Email: 'test@test.com', Date: '2024-01-15T10:30:00Z' }];
    const headers = ['Name', 'Email', 'Date'];

    const result = await extractAllRows(rows, headers);

    expect(result.records).toHaveLength(1);
    expect(isNaN(new Date(result.records[0].created_at).getTime())).toBe(false);
    expect(result.records[0].created_at).toBe('2024-01-15T10:30:00Z');
  });

  it('Batch processing: processes multiple rows in batches of 50', async () => {
    const rows = Array.from({ length: 120 }, (_, i) => ({
      Name: `User${i}`,
      Email: `user${i}@test.com`,
    }));
    const headers = ['Name', 'Email'];

    mockGenerateContent.mockResolvedValue({
      response: {
        text: () => JSON.stringify({ records: [] }),
      },
    });

    await extractAllRows(rows, headers);

    expect(mockGenerateContent).toHaveBeenCalledTimes(3);
  });

  it('Retry logic: retries failed batch up to 3 times with exponential backoff', async () => {
    mockGenerateContent
      .mockRejectedValueOnce(new Error('API Error 1'))
      .mockRejectedValueOnce(new Error('API Error 2'))
      .mockResolvedValueOnce({
        response: {
          text: () => JSON.stringify({ records: [{ name: 'Test', email: 'test@test.com' }] }),
        },
      });

    const rows = [{ Name: 'Test', Email: 'test@test.com' }];
    const headers = ['Name', 'Email'];

    const result = await extractAllRows(rows, headers);

    expect(mockGenerateContent).toHaveBeenCalledTimes(3);
    expect(result.records).toHaveLength(1);
    expect(result.records[0].name).toBe('Test');
  });

  it('Skip batch after 3 failures', async () => {
    mockGenerateContent
      .mockRejectedValueOnce(new Error('Fail 1'))
      .mockRejectedValueOnce(new Error('Fail 2'))
      .mockRejectedValueOnce(new Error('Fail 3'))
      .mockResolvedValueOnce({
        response: {
          text: () =>
            JSON.stringify({ records: [{ name: 'Batch2User', email: 'batch2@test.com' }] }),
        },
      });

    const rows = Array.from({ length: 51 }, (_, i) => ({
      Name: `User${i}`,
      Email: `user${i}@test.com`,
    }));
    const headers = ['Name', 'Email'];

    const result = await extractAllRows(rows, headers);

    expect(mockGenerateContent).toHaveBeenCalledTimes(4);
    expect(result.records).toHaveLength(1);
    expect(result.records[0].name).toBe('Batch2User');
    expect(result.total).toBe(51);
    expect(result.imported).toBe(1);
    expect(result.skipped).toBe(50);
  });
});
