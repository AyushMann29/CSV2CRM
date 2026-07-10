# Wayfinder Map: GrowEasy AI CSV Importer

## Destination

Build and deploy a production-ready AI-powered CSV importer that extracts CRM lead data from any CSV format using Gemini AI, with a modern responsive UI and robust error handling.

## Notes

- **Domain:** CRM lead management, CSV processing, AI field extraction
- **Skills:** Next.js, Express, Gemini AI, Tailwind, shadcn/ui, Framer Motion
- **Standing preferences:** Stateless architecture, monorepo, focus on core functionality first

## Decisions so far

_None yet — map just created_

## Not yet specified

### Backend Phase
- Express project setup (TypeScript, folder structure, dependencies)
- CSV upload endpoint (POST /api/upload) with papaparse
- AI extraction service (Gemini 3.5 Flash, batching, retry logic)
- Extract endpoint (POST /api/extract) with progress tracking
- Error handling middleware
- Vitest tests for AI extraction logic
- Minimal Dockerfile

### Frontend Phase
- Next.js project setup (App Router, Tailwind, shadcn/ui, Framer Motion)
- Upload component (drag & drop + file picker)
- Preview table (responsive, sticky headers, horizontal/vertical scroll)
- Confirm button + API integration
- Results table with success/skip counts
- Progress indicator during AI processing
- Dark mode toggle (next-themes)
- Animations (page transitions, table rows, loading states)

### Integration Phase
- Deploy backend to Railway
- Deploy frontend to Vercel
- Environment variables setup (GEMINI_API_KEY, BACKEND_URL)
- README with setup instructions

## Out of scope

- Database persistence (stateless by design)
- User authentication
- Import history
- Multi-language support
