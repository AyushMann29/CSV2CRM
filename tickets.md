# GrowEasy Project Tickets

## Backend Tickets

### B1: Express Project Setup
- Initialize Node.js project with TypeScript
- Set up folder structure (src/routes, src/services, src/utils, src/types)
- Install dependencies (express, cors, papaparse, @google/generative-ai, dotenv)
- Install dev dependencies (typescript, @types/*, vitest)
- Configure TypeScript and environment variables
- **Estimated time:** 30 min

### B2: CSV Upload Endpoint
- Implement POST /api/upload
- Parse CSV with papaparse (handle various formats)
- Validate CSV structure
- Return preview data (first 10 rows + total count)
- Error handling for invalid files
- **Estimated time:** 1 hour

### B3: AI Extraction Service
- Create Gemini AI service (3.5 Flash primary, 3.1 Pro fallback)
- Implement batch processing (50 rows per batch)
- Design prompt for CRM field extraction
- Handle structured JSON output
- Implement retry logic (3 attempts, exponential backoff)
- Skip records without email/mobile
- Handle multiple emails/mobiles (first + rest in notes)
- **Estimated time:** 2 hours

### B4: Extract Endpoint
- Implement POST /api/extract
- Accept confirmed CSV data
- Process through AI service
- Track progress (batch X of Y)
- Return structured CRM records with metadata
- **Estimated time:** 1 hour

### B5: Error Handling
- Global error handler middleware
- Specific error types (ValidationError, AIError, BatchError)
- Logging for debugging
- **Estimated time:** 30 min

### B6: Backend Tests
- Vitest setup
- Test CSV parsing edge cases
- Test AI extraction logic (mock Gemini responses)
- Test retry mechanism
- Test skip logic (no email/mobile)
- **Estimated time:** 1.5 hours

### B7: Dockerfile
- Minimal multi-stage Dockerfile for backend
- .dockerignore file
- **Estimated time:** 20 min

---

## Frontend Tickets

### F1: Next.js Project Setup
- Initialize Next.js with App Router
- Install Tailwind CSS
- Set up shadcn/ui (table, button, card, progress components)
- Install Framer Motion
- Install papaparse
- Configure dark mode (next-themes)
- **Estimated time:** 1 hour

### F2: Upload Component
- Drag & drop zone with visual feedback
- File picker button
- File validation (CSV only)
- Loading state during upload
- Framer Motion animations (hover, drop)
- **Estimated time:** 1.5 hours

### F3: Preview Table
- Responsive table with shadcn/ui
- Sticky headers
- Horizontal scrolling for many columns
- Vertical scrolling with max height
- Show first 10-20 rows
- Display total row count
- **Estimated time:** 1.5 hours

### F4: Confirm Button + API Integration
- Confirm Import button
- Loading state during API call
- Error handling (network errors, API errors)
- Pass CSV data to backend
- **Estimated time:** 1 hour

### F5: Results Table
- Display parsed CRM records
- Show success/skip counts
- Color-coded status indicators
- Responsive table with sticky headers
- **Estimated time:** 1.5 hours

### F6: Progress Indicator
- Progress bar during AI processing
- Show "Processing batch X of Y"
- Real-time updates from backend
- Framer Motion animations
- **Estimated time:** 1 hour

### F7: Dark Mode Toggle
- Theme toggle button in header
- next-themes integration
- Smooth transition animation
- **Estimated time:** 30 min

### F8: Animations & Polish
- Page transitions between steps (upload → preview → results)
- Table row fade-in animations
- Loading skeleton states
- Error state animations
- Responsive design polish
- **Estimated time:** 2 hours

---

## Integration Tickets

### I1: Deploy Backend to Railway
- Create Railway project
- Set environment variables (GEMINI_API_KEY)
- Deploy and test endpoint
- **Estimated time:** 30 min

### I2: Deploy Frontend to Vercel
- Connect GitHub repo to Vercel
- Set environment variables (NEXT_PUBLIC_API_URL)
- Deploy and test
- **Estimated time:** 30 min

### I3: Environment Variables
- Document required env vars in README
- .env.example files for both frontend and backend
- **Estimated time:** 15 min

### I4: README Documentation
- Project overview
- Features list
- Tech stack
- Setup instructions (local development)
- Deployment instructions
- API documentation
- Screenshots (optional)
- **Estimated time:** 1 hour

---

## Summary

- **Backend:** 7 tickets (~7.5 hours)
- **Frontend:** 8 tickets (~10 hours)
- **Integration:** 4 tickets (~2.5 hours)
- **Total:** 19 tickets (~20 hours)

## Execution Order

Recommended sequence:
1. B1 → B2 → B3 → B4 → B5 (backend core)
2. F1 → F2 → F3 → F4 → F5 (frontend core)
3. B6 (backend tests)
4. F6 → F7 → F8 (frontend polish)
5. B7 (Dockerfile)
6. I1 → I2 → I3 → I4 (deployment & docs)
