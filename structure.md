# Project Structure

```
GrowEasy/
├── backend/                          # Express.js backend server
│   ├── src/
│   │   ├── routes/
│   │   │   ├── extract.ts           # POST /api/extract - AI extraction endpoint
│   │   │   └── upload.ts            # POST /api/upload - CSV upload endpoint
│   │   ├── services/
│   │   │   └── ai-extraction.ts     # Gemini AI integration & batch processing
│   │   ├── types/
│   │   │   ├── crm.ts               # CRM record type definitions
│   │   │   └── errors.ts            # Custom error classes
│   │   ├── utils/
│   │   │   └── error-handler.ts     # Error handling middleware
│   │   └── index.ts                 # Express app entry point
│   ├── tests/
│   │   ├── ai-extraction.test.ts    # AI extraction service tests
│   │   ├── error-handler.test.ts    # Error handler middleware tests
│   │   ├── extract.test.ts          # Extract route tests
│   │   └── upload.test.ts           # Upload route tests
│   ├── .dockerignore
│   ├── .env                         # Environment variables (GEMINI_API_KEY)
│   ├── .env.example
│   ├── .gitignore
│   ├── Dockerfile                   # Docker configuration for deployment
│   ├── package.json                 # Dependencies & scripts
│   ├── tsconfig.json                # TypeScript configuration
│   └── vitest.config.ts             # Vitest test configuration
│
├── frontend/                         # Next.js frontend application
│   ├── app/
│   │   ├── favicon.ico
│   │   ├── globals.css              # Global styles
│   │   ├── layout.tsx               # Root layout with theme provider
│   │   └── page.tsx                 # Main application page
│   ├── components/
│   │   ├── ui/                      # shadcn/ui components
│   │   │   ├── badge.tsx
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── input.tsx
│   │   │   ├── progress.tsx
│   │   │   └── table.tsx
│   │   ├── error-display.tsx        # Error message display component
│   │   ├── preview-table.tsx        # CSV preview table with sticky headers
│   │   ├── progress-indicator.tsx   # Loading progress indicator
│   │   ├── results-table.tsx        # Extracted CRM results table
│   │   ├── skeleton-table.tsx       # Loading skeleton for tables
│   │   ├── theme-provider.tsx       # Dark mode theme provider
│   │   ├── theme-toggle.tsx         # Dark mode toggle button
│   │   └── upload-zone.tsx          # Drag & drop file upload zone
│   ├── lib/
│   │   ├── api.ts                   # Backend API client
│   │   └── utils.ts                 # Utility functions
│   ├── public/                      # Static assets
│   ├── types/
│   │   └── crm.ts                   # CRM type definitions
│   ├── .env.example
│   ├── .env.local                   # Local environment (NEXT_PUBLIC_API_URL)
│   ├── .gitignore
│   ├── components.json              # shadcn/ui configuration
│   ├── eslint.config.mjs            # ESLint configuration
│   ├── next.config.ts               # Next.js configuration
│   ├── package.json                 # Dependencies & scripts
│   ├── postcss.config.mjs           # PostCSS configuration
│   └── tsconfig.json                # TypeScript configuration
│
├── .gitignore
├── context.md                       # Project context & requirements
├── README.md                        # Project documentation
├── sample-leads.csv                 # Sample CSV file for testing
├── structure.md                     # This file
├── tickets.md                       # Implementation tickets
└── wayfinder-map.md                 # Project planning document
```

## Key Files

### Backend
- **`src/index.ts`**: Express server setup with CORS, JSON parsing, routes
- **`src/services/ai-extraction.ts`**: Core AI logic using Gemini 2.5 Flash
- **`src/routes/extract.ts`**: Handles AI extraction requests
- **`src/routes/upload.ts`**: Handles CSV parsing and preview

### Frontend
- **`app/page.tsx`**: Main page with upload → preview → results flow
- **`components/upload-zone.tsx`**: Drag & drop CSV upload
- **`components/preview-table.tsx`**: CSV data preview before import
- **`components/results-table.tsx`**: Display extracted CRM records
- **`lib/api.ts`**: API client for backend communication

## Environment Variables

### Backend (`backend/.env`)
```
GEMINI_API_KEY=your_gemini_api_key
PORT=3001
```

### Frontend (`frontend/.env.local`)
```
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## Scripts

### Backend
```bash
npm run dev      # Start development server with hot reload
npm run build    # Compile TypeScript
npm start        # Start production server
npm test         # Run tests in watch mode
npm run test:run # Run tests once
```

### Frontend
```bash
npm run dev      # Start development server
npm run build    # Build for production
npm start        # Start production server
npm run lint     # Run ESLint
```
