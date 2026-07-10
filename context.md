# GrowEasy AI CSV Importer - Project Context

## Overview
AI-powered CSV Importer that intelligently extracts CRM lead information from any valid CSV format using Gemini AI.

## Architecture Decisions

### Repository Structure
- **Monorepo** with `frontend/` and `backend/` directories
- Single GitHub repository for submission

### Tech Stack

#### Frontend
- **Framework:** Next.js (App Router)
- **Styling:** Tailwind CSS + shadcn/ui
- **Animations:** Framer Motion
- **CSV Parsing:** papaparse
- **Features:** Dark mode, responsive tables, drag & drop upload

#### Backend
- **Framework:** Node.js + Express
- **CSV Parsing:** papaparse
- **Testing:** Vitest (focused on AI extraction logic)
- **Architecture:** Stateless (no database)

#### AI/LLM
- **Primary:** Gemini 3.5 Flash
- **Fallback:** Gemini 3.1 Pro (if Flash struggles with ambiguous columns)
- **Structured Output:** JSON mode for reliable field extraction

### Deployment
- **Frontend:** Vercel
- **Backend:** Railway
- **Docker:** Minimal Dockerfile for backend (bonus points)

## Core Features

### User Flow
1. **Upload CSV** - Drag & drop or file picker
2. **Preview** - Display parsed CSV in responsive table with sticky headers
3. **Confirm Import** - User reviews and confirms
4. **Display Results** - Show AI-extracted CRM records with success/skip counts

### AI Processing Strategy
- **Batch Size:** 50 rows per batch
- **Processing:** Sequential (not parallel) to avoid rate limits
- **Progress Tracking:** Real-time progress updates to frontend
- **Error Handling:** Retry failed batches up to 3 times with exponential backoff (1s, 2s, 4s)
- **Fallback:** Skip failed batches after retries, continue with remaining data

### CRM Fields to Extract
- created_at
- name
- email
- country_code
- mobile_without_country_code
- company
- city
- state
- country
- lead_owner
- crm_status (enum: GOOD_LEAD_FOLLOW_UP, DID_NOT_CONNECT, BAD_LEAD, SALE_DONE)
- crm_note
- data_source (enum: leads_on_demand, meridian_tower, eden_park, varah_swamy, sarjapur_plots)
- possession_time
- description

### AI Extraction Rules
- Skip records with neither email nor mobile
- Multiple emails/mobiles: use first, append rest to crm_note
- Date format: compatible with `new Date(created_at)`
- CRM status: only allowed enum values
- Data source: only allowed enum values, leave blank if no confident match

## API Endpoints (Backend)

### POST /api/upload
- Accepts CSV file upload
- Parses CSV and returns preview data
- No AI processing at this stage

### POST /api/extract
- Accepts confirmed CSV data
- Processes in batches through Gemini AI
- Returns structured CRM records with metadata (total, imported, skipped)

## UI/UX Requirements
- Responsive design (mobile, tablet, desktop)
- Sticky table headers with horizontal/vertical scrolling
- Loading states during AI processing
- Error handling with clear user feedback
- Dark mode toggle
- Smooth animations for transitions and interactions

## Testing Strategy
- Vitest for backend
- Focus on AI extraction logic:
  - Valid CSV parsing
  - Missing fields handling
  - Multiple emails/mobiles
  - Invalid record skipping
  - Field mapping accuracy

## Project Structure
```
GrowEasy/
├── frontend/
│   ├── app/
│   ├── components/
│   ├── lib/
│   └── public/
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── types/
│   ├── tests/
│   └── Dockerfile
└── README.md
```

## Success Criteria
- Handles diverse CSV formats (Facebook, Google Ads, Excel, custom exports)
- Accurate field mapping using AI
- Clean, modern UI with animations
- Robust error handling
- Production-ready deployment
- Well-documented README with setup instructions

## Implementation Status

### Backend (Complete)
- [x] Express + TypeScript setup
- [x] POST /api/upload endpoint
- [x] AI extraction service (Gemini 3.5 Flash)
- [x] POST /api/extract endpoint
- [x] Error handling middleware
- [x] 28 Vitest tests passing
- [x] Dockerfile

### Frontend (Complete)
- [x] Next.js + Tailwind + shadcn/ui + Framer Motion
- [x] Upload component (drag & drop + file picker)
- [x] Preview table (sticky headers, scrolling)
- [x] Confirm + API integration
- [x] Results table with status badges
- [x] Progress indicator
- [x] Dark mode toggle
- [x] Animations and polish

### Integration (Pending)
- [ ] Deploy backend to Railway
- [ ] Deploy frontend to Vercel
- [ ] Set environment variables
- [ ] Final README review
