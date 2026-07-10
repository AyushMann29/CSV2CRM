# System Design - GrowEasy AI CSV Importer

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT (Browser)                                │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      │ HTTPS
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         FRONTEND (Vercel - Next.js)                          │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │  Upload Zone → Preview Table → Progress → Results Table              │  │
│  │  (Drag & Drop)    (Sticky)      (Loading)    (CRM Records)           │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │  Features: Dark Mode, Responsive Design, Framer Motion Animations    │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      │ REST API (HTTPS)
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                       BACKEND (Railway - Express.js)                         │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                         API ROUTES                                    │  │
│  │  ┌─────────────────┐              ┌─────────────────┐                │  │
│  │  │ POST /api/upload│              │POST /api/extract│                │  │
│  │  │  (CSV Parsing)  │              │ (AI Processing) │                │  │
│  │  └─────────────────┘              └─────────────────┘                │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                       SERVICES LAYER                                  │  │
│  │  ┌─────────────────────────────────────────────────────────────┐    │  │
│  │  │              AI Extraction Service                           │    │  │
│  │  │  • Batch Processing (50 rows/batch)                         │    │  │
│  │  │  • Retry Logic (3 attempts, exponential backoff)            │    │  │
│  │  │  • Post-processing & Validation                             │    │  │
│  │  └─────────────────────────────────────────────────────────────┘    │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                    ERROR HANDLING MIDDLEWARE                          │  │
│  │  • 404 Not Found Handler                                             │  │
│  │  • Global Error Handler (AppError, ValidationError, AIError)         │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      │ HTTPS
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                    EXTERNAL SERVICES                                         │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │              Google Gemini AI (gemini-2.5-flash)                     │   │
│  │  • Structured JSON output for CRM field extraction                  │   │
│  │  • Fallback: gemini-2.5-pro (if Flash struggles)                    │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. Upload Flow
```
User                Frontend              Backend              Response
 │                     │                      │                     │
 │──Select CSV────────>│                      │                     │
 │                     │──Parse CSV──────────>│                     │
 │                     │  (papaparse)         │                     │
 │                     │                      │                     │
 │                     │<──Preview Data───────│                     │
 │                     │   (10 rows, headers) │                     │
 │<──Display Preview───│                      │                     │
```

### 2. Extract Flow
```
User                Frontend              Backend              Gemini AI
 │                     │                      │                     │
 │──Confirm Import────>│                      │                     │
 │                     │──POST /api/extract──>│                     │
 │                     │   (all rows, headers)│                     │
 │                     │                      │                     │
 │                     │                      │──Batch 1 (50 rows)─>│
 │                     │                      │<──JSON Response─────│
 │                     │                      │                     │
 │                     │                      │──Batch 2 (50 rows)─>│
 │                     │                      │<──JSON Response─────│
 │                     │                      │                     │
 │                     │                      │  [Continue until all batches done]
 │                     │                      │                     │
 │                     │<──CRM Records────────│                     │
 │                     │   (metadata: total,  │                     │
 │                     │    imported, skipped)│                     │
 │<──Display Results───│                      │                     │
```

## Component Design

### Frontend Components

```
┌─────────────────────────────────────────────────────────────────┐
│                         page.tsx                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  State Management:                                        │  │
│  │  • parsedData: Record<string, string>[]                  │  │
│  │  • headers: string[]                                      │  │
│  │  • view: 'upload' | 'preview' | 'progress' | 'results'   │  │
│  │  • isLoading: boolean                                     │  │
│  │  • error: string | null                                   │  │
│  │  • extractResult: ExtractResponse | null                  │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        ▼                     ▼                     ▼
┌───────────────┐    ┌─────────────────┐    ┌──────────────────┐
│  UploadZone   │    │  PreviewTable   │    │  ResultsTable    │
│  • Drag/Drop  │    │  • Sticky header│    │  • CRM fields    │
│  • File input │    │  • Scrollable   │    │  • Status badges │
│  • Validation │    │  • Responsive   │    │  • Metadata      │
└───────────────┘    └─────────────────┘    └──────────────────┘
```

### Backend Services

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        AI Extraction Service                             │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Input: rows[], headers[]                                               │
│                                                                          │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  1. Split rows into batches (50 rows each)                      │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                              │                                          │
│                              ▼                                          │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  2. For each batch:                                             │   │
│  │     • Build prompt with headers + rows                          │   │
│  │     • Call Gemini API                                           │   │
│  │     • Parse JSON response                                       │   │
│  │     • Post-process records                                      │   │
│  │     • Retry up to 3 times on failure (1s, 2s, 4s backoff)      │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                              │                                          │
│                              ▼                                          │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  3. Post-processing per record:                                 │   │
│  │     • Split multiple emails/mobiles                             │   │
│  │     • Validate CRM status enum                                  │   │
│  │     • Validate data source enum                                 │   │
│  │     • Validate date format                                      │   │
│  │     • Skip if no email AND no mobile                            │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                              │                                          │
│                              ▼                                          │
│  Output: { records[], total, imported, skipped }                        │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

## API Design

### POST /api/upload
```
Request:
{
  "file": "<base64-encoded-csv>",
  "filename": "leads.csv"
}

Response:
{
  "preview": [
    { "Name": "John Doe", "Email": "john@example.com", ... },
    ...
  ],
  "totalRows": 150,
  "headers": ["Name", "Email", "Phone", ...]
}
```

### POST /api/extract
```
Request:
{
  "rows": [
    { "Name": "John Doe", "Email": "john@example.com", ... },
    ...
  ],
  "headers": ["Name", "Email", "Phone", ...]
}

Response:
{
  "records": [
    {
      "created_at": "2024-01-15T10:30:00Z",
      "name": "John Doe",
      "email": "john@example.com",
      "country_code": "+91",
      "mobile_without_country_code": "9876543210",
      "company": "Acme Corp",
      "city": "Mumbai",
      "state": "Maharashtra",
      "country": "India",
      "lead_owner": "",
      "crm_status": "GOOD_LEAD_FOLLOW_UP",
      "crm_note": "",
      "data_source": "leads_on_demand",
      "possession_time": "",
      "description": ""
    },
    ...
  ],
  "metadata": {
    "total": 150,
    "imported": 145,
    "skipped": 5
  }
}
```

### GET /health
```
Response:
{
  "status": "ok"
}
```

## Error Handling Strategy

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         ERROR HANDLING FLOW                              │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Backend Errors:                                                        │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  AppError (base)                                                │   │
│  │    ├── ValidationError (400)                                    │   │
│  │    ├── NotFoundError (404)                                      │   │
│  │    └── AIError (500)                                            │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                          │
│  AI Batch Processing:                                                   │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  Attempt 1 → Fail → Wait 1s                                     │   │
│  │  Attempt 2 → Fail → Wait 2s                                     │   │
│  │  Attempt 3 → Fail → Skip batch, continue with next              │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                          │
│  Frontend Errors:                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  • Network errors → Show error message, allow retry             │   │
│  │  • API errors (4xx/5xx) → Display error message                 │   │
│  │  • Invalid CSV → Show validation error                          │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          DEPLOYMENT TOPOLOGY                             │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    VERCEL (Frontend)                             │   │
│  │  • Next.js App Router                                           │   │
│  │  • Edge Network (Global CDN)                                    │   │
│  │  • Auto-scaling                                                 │   │
│  │  • Environment: NEXT_PUBLIC_API_URL                             │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                              │                                          │
│                              │ HTTPS                                    │
│                              ▼                                          │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    RAILWAY (Backend)                             │   │
│  │  • Docker Container                                             │   │
│  │  • Node.js 20                                                   │   │
│  │  • Auto-scaling                                                 │   │
│  │  • Environment: GEMINI_API_KEY, PORT                            │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                              │                                          │
│                              │ HTTPS                                    │
│                              ▼                                          │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    GOOGLE GEMINI API                             │   │
│  │  • gemini-2.5-flash (primary)                                   │   │
│  │  • gemini-2.5-pro (fallback)                                    │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

## Security Considerations

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          SECURITY LAYERS                                 │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  1. CORS Configuration                                                  │
│     • Restrict origins in production                                    │
│                                                                          │
│  2. Request Size Limits                                                 │
│     • JSON body limit: 50MB                                             │
│                                                                          │
│  3. API Key Protection                                                  │
│     • GEMINI_API_KEY stored in environment variables                    │
│     • Never exposed to frontend                                         │
│                                                                          │
│  4. Input Validation                                                    │
│     • CSV file validation                                               │
│     • Request body validation                                           │
│                                                                          │
│  5. Error Handling                                                      │
│     • No sensitive data in error responses                              │
│     • Generic error messages for 500 errors                             │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

## Performance Considerations

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        PERFORMANCE STRATEGY                              │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Frontend:                                                               │
│  • Code splitting (Next.js automatic)                                   │
│  • Image optimization                                                   │
│  • Static asset caching (Vercel CDN)                                    │
│                                                                          │
│  Backend:                                                                │
│  • Batch processing (50 rows) to avoid API rate limits                  │
│  • Sequential processing (not parallel) to prevent overload             │
│  • Exponential backoff for retries                                      │
│  • Skip failed batches instead of blocking entire import                │
│                                                                          │
│  AI API:                                                                 │
│  • Use gemini-2.5-flash for speed (primary)                             │
│  • Fallback to gemini-2.5-pro for complex cases                         │
│  • JSON mode for structured output                                      │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

## CRM Field Mapping

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        CRM FIELD EXTRACTION                              │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Input: Any CSV format (Facebook, Google Ads, Excel, Custom)           │
│                                                                          │
│  Output Fields:                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  created_at              ISO date format                         │   │
│  │  name                    Full name                               │   │
│  │  email                   First email (rest → crm_note)           │   │
│  │  country_code            Phone country code (+91, +1, etc.)      │   │
│  │  mobile_without_country_code  First mobile (rest → crm_note)     │   │
│  │  company                 Company name                            │   │
│  │  city                    City name                               │   │
│  │  state                   State/Province                          │   │
│  │  country                 Country name                            │   │
│  │  lead_owner              Lead owner name                         │   │
│  │  crm_status              Enum: GOOD_LEAD_FOLLOW_UP,              │   │
│  │                                 DID_NOT_CONNECT,                 │   │
│  │                                 BAD_LEAD,                        │   │
│  │                                 SALE_DONE                        │   │
│  │  crm_note                Additional notes                        │   │
│  │  data_source             Enum: leads_on_demand,                  │   │
│  │                                 meridian_tower,                  │   │
│  │                                 eden_park,                       │   │
│  │                                 varah_swamy,                     │   │
│  │                                 sarjapur_plots                   │   │
│  │  possession_time         Expected possession                     │   │
│  │  description             Description                             │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                          │
│  Validation Rules:                                                      │
│  • Skip records with neither email nor mobile                           │
│  • Validate enum values (empty string if invalid)                       │
│  • Validate date format (empty string if invalid)                       │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```
