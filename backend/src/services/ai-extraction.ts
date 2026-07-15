import { GoogleGenerativeAI } from '@google/generative-ai';
import type { CRMRecord, CRMStatus, DataSource, ExtractionResult } from '../types/crm.js';

// Reduced batch size to prevent token truncation and improve JSON reliability
const BATCH_SIZE = 15; 
const MAX_RETRIES = 3;

const VALID_CRM_STATUSES: readonly string[] = [
  'GOOD_LEAD_FOLLOW_UP',
  'DID_NOT_CONNECT',
  'BAD_LEAD',
  'SALE_DONE',
];
const VALID_DATA_SOURCES: readonly string[] = [
  'leads_on_demand',
  'meridian_tower',
  'eden_park',
  'varah_swamy',
  'sarjapur_plots',
];

let backoffBaseMs = 1000;

export function _setBackoffBaseMs(ms: number) {
  backoffBaseMs = ms;
}

interface RawAIRecord {
  created_at?: string;
  name?: string;
  email?: string;
  country_code?: string;
  mobile_without_country_code?: string;
  company?: string;
  city?: string;
  state?: string;
  country?: string;
  lead_owner?: string;
  crm_status?: string;
  crm_note?: string;
  data_source?: string;
  possession_time?: string;
  description?: string;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildPrompt(headers: string[], rows: Record<string, string>[]): string {
  return `You are a CRM data extraction assistant. Given CSV data with columns: ${JSON.stringify(headers)}, map each row to the following CRM fields.

CRM fields:
- created_at: date in ISO format (compatible with new Date())
- name: full name of the person
- email: email address (if multiple, comma-separate them)
- country_code: phone country code (e.g., +1, +91)
- mobile_without_country_code: phone number without country code (if multiple, comma-separate them)
- company: company name
- city: city name
- state: state/province name
- country: country name
- lead_owner: name of the lead owner
- crm_status: one of GOOD_LEAD_FOLLOW_UP, DID_NOT_CONNECT, BAD_LEAD, SALE_DONE
- crm_note: any additional notes
- data_source: one of leads_on_demand, meridian_tower, eden_park, varah_swamy, sarjapur_plots (use empty string if no confident match)
- possession_time: expected possession time
- description: any description

Return your response matching this strict schema: { "records": [ {...}, ... ] }

CSV Data:
${JSON.stringify(rows, null, 2)}`;
}

function postProcessRecord(raw: RawAIRecord): CRMRecord | null {
  let email = (raw.email || '').trim();
  let crmNote = (raw.crm_note || '').trim();

  const emails = email.split(',').map((e) => e.trim()).filter(Boolean);
  if (emails.length > 1) {
    email = emails[0];
    const extra = emails.slice(1).join(', ');
    crmNote = crmNote
      ? `${crmNote}; Additional emails: ${extra}`
      : `Additional emails: ${extra}`;
  }

  let mobile = (raw.mobile_without_country_code || '').trim();
  const mobiles = mobile.split(',').map((m) => m.trim()).filter(Boolean);
  if (mobiles.length > 1) {
    mobile = mobiles[0];
    const extra = mobiles.slice(1).join(', ');
    crmNote = crmNote
      ? `${crmNote}; Additional mobiles: ${extra}`
      : `Additional mobiles: ${extra}`;
  }

  if (!email && !mobile) {
    console.warn(`[AI] Dropped record due to missing identifiers (email & mobile):`, raw.name || 'Unknown Name');
    return null;
  }

  let crmStatus = (raw.crm_status || '').trim();
  if (!VALID_CRM_STATUSES.includes(crmStatus)) {
    crmStatus = '';
  }

  let dataSource = (raw.data_source || '').trim();
  if (!VALID_DATA_SOURCES.includes(dataSource)) {
    dataSource = '';
  }

  let createdAt = (raw.created_at || '').trim();
  if (createdAt && isNaN(new Date(createdAt).getTime())) {
    createdAt = '';
  }

  return {
    created_at: createdAt,
    name: (raw.name || '').trim(),
    email,
    country_code: (raw.country_code || '').trim(),
    mobile_without_country_code: mobile,
    company: (raw.company || '').trim(),
    city: (raw.city || '').trim(),
    state: (raw.state || '').trim(),
    country: (raw.country || '').trim(),
    lead_owner: (raw.lead_owner || '').trim(),
    crm_status: (crmStatus || '') as CRMStatus | '',
    crm_note: crmNote,
    data_source: (dataSource || '') as DataSource | '',
    possession_time: (raw.possession_time || '').trim(),
    description: (raw.description || '').trim()
  };
}

export async function extractAllRows(
  rows: Record<string, string>[],
  headers: string[],
  onProgress?: (processed: number, total: number) => void,
): Promise<ExtractionResult> {
  const apiKey = process.env.GEMINI_API_KEY || '';
  console.log('[AI] Starting extraction, rows:', rows.length, 'apiKey present:', !!apiKey);
  if (!apiKey) {
    console.error('[AI] GEMINI_API_KEY is not set!');
  }
  
  const genAI = new GoogleGenerativeAI(apiKey);
  // Configure model to explicitly enforce valid JSON outputs
  const model = genAI.getGenerativeModel({ 
    model: 'gemini-2.5-flash-lite',
    generationConfig: {
      responseMimeType: 'application/json',
    }
  });

  const allRecords: CRMRecord[] = [];
  const batches: Record<string, string>[][] = [];

  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    batches.push(rows.slice(i, i + BATCH_SIZE));
  }

  for (let i = 0; i < batches.length; i++) {
    const batch = batches[i];
    let records: CRMRecord[] = [];
    let success = false;

    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      let timeoutId: NodeJS.Timeout | undefined;
      
      try {
        const prompt = buildPrompt(headers, batch);
        console.log(`[AI] Batch ${i + 1}/${batches.length}, attempt ${attempt + 1}: calling Gemini API...`);
        
        // 1. Fixed the Promise Leak via clean timeout handling
        const timeoutPromise = new Promise<never>((_, reject) => {
          timeoutId = setTimeout(() => reject(new Error('API timeout after 30s')), 30000);
        });

        const result = await Promise.race([
          model.generateContent(prompt),
          timeoutPromise
        ]) as Awaited<ReturnType<typeof model.generateContent>>;
        
        // Always clear the timer once the race condition ends
        if (timeoutId) clearTimeout(timeoutId);

        const text = result.response.text();
        
        // 2. Stripping logic no longer needed thanks to responseMimeType config
        const parsed = JSON.parse(text);
        records = (parsed.records || [])
          .map((r: RawAIRecord) => postProcessRecord(r))
          .filter((r: CRMRecord | null): r is CRMRecord => r !== null);
          
        success = true;
        break;
      } catch (error) {
        if (timeoutId) clearTimeout(timeoutId);
        console.error(`Batch ${i + 1}, attempt ${attempt + 1} failed:`, error);
        
        if (attempt < MAX_RETRIES - 1) {
          await sleep(backoffBaseMs * Math.pow(2, attempt));
        }
      }
    }

    if (success) {
      allRecords.push(...records);
    } else {
      console.error(`[AI] CRITICAL: Batch ${i + 1} completely failed after ${MAX_RETRIES} attempts.`);
    }

    if (onProgress) {
      onProgress(Math.min((i + 1) * BATCH_SIZE, rows.length), rows.length);
    }
  }

  console.log('[AI] Extraction complete, imported:', allRecords.length, 'of', rows.length);
  return {
    records: allRecords,
    total: rows.length,
    imported: allRecords.length,
    skipped: rows.length - allRecords.length,
  };
}