# HumbleBrag.so - Living Resume & Career Story Companion

## Project Overview

HumbleBrag.so is an AI-powered resume optimization platform and living career journal designed for job seekers and professionals. It transforms resumes from static documents into continuously evolving career narratives that pass ATS filters and reflect true professional value. The platform addresses two core problems: resume optimization through ATS scoring and feedback, and ongoing achievement capture that builds a living resume over time.

**Tagline:** Your Career Story, Perfected
**Domain:** humblebrag.so

### Strategic Narrative

HumbleBrag champions the career as a living, evolving narrative. We empower professionals to reclaim their stories by making resumes a continuous event log, a dynamic reflection of their growth and achievements. By harnessing AI and deep contextual understanding, we bridge the gap between human potential and automated hiring practices.

### Design Principles

1. **Instant Value** - Users get immediate feedback upon first use (ATS score + suggestions within 5 seconds)
2. **No External Dependencies** - No integrations with email, calendar, LinkedIn, or other services. Privacy-first.
3. **Progressive Value** - The more users engage (adding achievements, implementing suggestions), the better their resume becomes. Compounding habit loop.

## Core Features

- **Resume Scanner**: Upload PDF/DOCX resume, get 0-100 ATS compatibility score with categorized issues (Critical/Warning/Suggestion) and ranked AI-powered suggestions
- **Living Resume**: Capture career achievements as they happen (1-2 sentences), AI scores impact (1-10), categorizes (Leadership/Technical/Communication/Results/Problem Solving), suggests resume placement, auto-generates formatted resume
- **Smart Suggestions**: AI-powered recommendations for improvement: keywords, quantification, action verbs, structure, formatting, content clarity
- **Job Match Scoring**: Paste job description, see match percentage (0-100%) with gap analysis (missing skills/keywords) and targeted suggestions
- **Export & Versioning**: Multi-format export (ATS-optimized PDF, Human-readable PDF, DOCX, Plain Text, Markdown), version history with restore and diff comparison
- **Career Preferences**: Target job titles, industries, experience level, location preference to personalize suggestions and scoring

## Target Audience

### Primary: Active Job Seekers
- **Career Changers** (e.g., Sarah, 32) - Translating skills across industries, ATS rejection anxiety
- **Recent Graduates** (e.g., Marcus, 23) - Building from nothing, no feedback loop
- **Re-Entering Professionals** (e.g., David, 41) - Stale resumes, employment gaps
- **International Candidates** (e.g., Elena, 27) - Optimizing for US job markets

### Secondary: Employed Professionals
- **Promotion Seekers** (e.g., Priya, 29) - Ongoing achievement capture, disorganized notes, performance review prep

### Revenue Model (Future)
- Free: Upload + basic score + 3 suggestions
- Paid: Unlimited suggestions + export + job match + ongoing capture

## Technology Stack

### Core Technologies
- **Runtime**: Bun 1.2.22
- **Language**: TypeScript 5.9.3
- **Monorepo**: Turborepo 2.7.0
- **Frontend**: React, Next.js, TailwindCSS, Shadcn UI
- **Backend**: Hono, tRPC
- **Database**: PostgreSQL (via Drizzle ORM)
- **Code Quality**: Biome (formatting, linting)

### Infrastructure & Services
- **Database & Auth**: Supabase (postgres, storage, auth)
- **Hosting**: Vercel (Website, Dashboard), Fly.io (API, Worker)
- **Background Jobs**: BullMQ (Redis-based worker queues)
- **Scheduled Jobs**: Trigger.dev
- **Email**: Resend (transactional & marketing)
- **Analytics**: OpenPanel
- **Payments**: Polar
- **Search**: Typesense
- **AI**: OpenAI, Anthropic (LLM for suggestions, scoring, resume analysis)
- **File Processing**: PDF.js (PDF extraction), Mammoth.js (DOCX parsing), Tesseract.js (OCR), PDFKit (PDF generation)

## Project Structure

### Monorepo Organization

```
humblebrag/
├── apps/                    # Applications
│   ├── api/                # tRPC API server (Fly.io)
│   ├── dashboard/          # Main web app (Next.js on Vercel)
│   ├── website/            # Marketing site (Next.js on Vercel)
│   └── worker/             # BullMQ worker processing (Fly.io)
├── packages/               # Shared packages
│   ├── achievements/       # Achievement capture, scoring, and categorization
│   ├── cache/              # Redis caching utilities
│   ├── db/                 # Drizzle schema, migrations, clients
│   ├── documents/          # Resume file processing (PDF, DOCX, TXT, RTF parsing)
│   ├── email/              # Email templates & rendering
│   ├── encryption/         # Data encryption utilities
│   ├── events/             # Event definitions & schemas
│   ├── export/             # Multi-format resume export (PDF, DOCX, TXT, Markdown)
│   ├── job-client/         # Worker job queue client
│   ├── job-match/          # Job description matching and gap analysis
│   ├── jobs/               # Trigger.dev scheduled jobs
│   ├── logger/             # Logging utilities
│   ├── notifications/      # Notification system (time-based only)
│   ├── plans/              # Subscription plans & billing
│   ├── resume-scanner/     # ATS scoring, issue detection, suggestions engine
│   ├── resume-generator/   # Auto-generate resume from achievement repository
│   ├── supabase/           # Supabase client & utilities
│   ├── tsconfig/           # Shared TypeScript configs
│   ├── ui/                 # Shared UI components (Shadcn)
│   └── utils/              # Common utilities
├── docs/                   # Technical documentation
├── output/                 # Product strategy documents (PRD, personas, user stories, etc.)
└── types/                  # Shared type definitions
```

## Key Architecture Patterns

### 1. Apps Layer

#### API (`apps/api/`)
- **Framework**: Hono + tRPC + OpenAPI
- **Purpose**: Unified REST and tRPC API server
- **Features**:
  - CORS configuration for cross-origin requests
  - Redis caching for API key lookups (30 min TTL)
  - Secure headers with Sentry instrumentation
  - OpenAPI documentation at `/openapi`
  - Health check at `/health`
- **Structure**:
  - `trpc/` - tRPC routers and procedures
  - `rest/` - OpenAPI REST endpoints
  - `ai/` - AI resume analysis and suggestion endpoints
  - `services/` - Business logic services (scoring, matching, generation)

#### Dashboard (`apps/dashboard/`)
- **Framework**: Next.js with Turbopack
- **Purpose**: Main user-facing web application
- **Features**: Resume upload & analysis, achievement capture, job matching, export
- **Port**: 3001 (development)
- **Navigation**: Home, Resume, Achievements, Settings (bottom nav on mobile)

#### Worker (`apps/worker/`)
- **Framework**: BullMQ workers + Hono (workbench UI)
- **Purpose**: Background job processing for AI-heavy operations
- **Job Processing**:
  - Multiple queues: default, resume-analysis, achievement-scoring, export
  - Processor registry pattern for job routing
  - Event handlers for completed/failed jobs
  - Sentry error tracking and alerting
- **Key Processors**:
  - `resume/`: Parse resume, calculate ATS score, detect issues, generate suggestions
  - `achievement/`: AI scoring, categorization, placement suggestion, duplicate detection
  - `job-match/`: Match analysis, gap detection, keyword comparison
  - `export/`: Multi-format resume generation (PDF, DOCX, TXT, Markdown)

#### Website (`apps/website/`)
- **Framework**: Next.js
- **Purpose**: Marketing and landing pages for humblebrag.so

### 2. Data Layer

#### Database (`packages/db/`)
- **ORM**: Drizzle with PostgreSQL
- **Key Tables**:
  - `users` - User profiles and authentication
  - `resumes` - Uploaded resume content and parsed data
  - `resume_versions` - Version history with score snapshots (max 10 per user)
  - `resume_scores` - ATS compatibility scores with breakdown (keywords, format, structure, length, readability)
  - `resume_issues` - Identified issues with severity (Critical/Warning/Suggestion) and locations
  - `suggestions` - AI-generated improvement suggestions with apply/dismiss state
  - `achievements` - Career achievement repository (text, date, category, scores)
  - `achievement_scores` - Multi-dimensional AI scoring (impact, action verb, quantification, skills)
  - `job_descriptions` - Saved job descriptions for matching (max 50 per user)
  - `job_matches` - Match results with gap analysis
  - `career_preferences` - Target job titles, industries, experience level, location
  - `exports` - Export history with format and download tracking
- **Enums**: Achievement categories (Leadership, Technical Skills, Communication, Results & Impact, Problem Solving), issue severity, resume sections, export formats
- **Clients**:
  - `client.ts` - Primary database client
  - `worker-client.ts` - Worker-optimized client

### 3. AI & Resume Intelligence

#### Resume Scanner (`packages/resume-scanner/`)
- **Purpose**: ATS compatibility analysis and scoring
- **Pipeline**:
  ```
  Resume Upload → Parser (extract text, structure) → ATS Simulator (score against common filters)
  → Issue Detector (keywords, structure, clarity) → Suggestion Engine (ranked by impact)
  → User Dashboard (score + issues + suggestions)
  ```
- **ATS Score Breakdown** (0-100):
  - Keyword match percentage
  - Format compatibility
  - Structure score
  - Content length score
  - Readability score
- **Issue Severity**:
  - Critical (red #DC2626) - Likely to cause ATS rejection
  - Warning (amber #F59E0B) - May impact ATS performance
  - Suggestion (blue) - Improvements to strengthen resume
- **Score Labels**:
  - 80-100: Green (#16A34A) "Excellent - Ready to Apply"
  - 60-79: Amber (#F59E0B) "Good - Some Improvements Recommended"
  - Below 60: Red (#DC2626) "Needs Work - Major Improvements Needed"
- **Smart Suggestions Categories**: Keywords, Quantification, Action Verbs, Structure, Formatting, Content
- **Technical**: Simulates common ATS systems (Taleo, Greenhouse, Lever); uses both rule-based and ML-based issue detection

#### Achievement Scoring (`packages/achievements/`)
- **Purpose**: AI-powered achievement capture, scoring, and organization
- **Pipeline**:
  ```
  User Input (1-2 sentences) → NLP Analyzer (extract metrics, verbs, context)
  → Impact Scorer (0-10 scale) → Categorizer (leadership, technical, communication, results, problem solving)
  → Placement Engine (suggest resume section) → Display (score + category + placement)
  ```
- **Scoring Dimensions** (each 1-10):
  - Impact magnitude (revenue, efficiency, scale)
  - Action verb strength
  - Quantification clarity
  - Skills relevance
  - Overall impact score (weighted average)
- **Score Color Coding**:
  - 8-10: Green "Strong achievement"
  - 5-7: Amber "Good - can be strengthened"
  - 1-4: Red "Needs improvement - see suggestions"
- **Categories**: Leadership, Technical Skills, Communication, Results & Impact, Problem Solving
- **Placement Suggestions**: Work Experience, Projects, Skills, Summary
- **Features**: Duplicate detection (>80% similarity warning), max 500 characters, max 100 achievements per user

#### Job Match (`packages/job-match/`)
- **Purpose**: Resume-to-job-description matching with gap analysis
- **Inputs**: Paste text, upload file (PDF/DOCX/TXT), enter URL
- **Outputs**:
  - Match percentage (0-100%)
  - Skills match analysis
  - Keyword match analysis
  - Gap analysis (missing skills, missing keywords, suggested additions)
- **Match Labels**:
  - 80-100%: "Excellent Match - Strong Candidate"
  - 60-79%: "Good Match - Some Gaps"
  - Below 60%: "Partial Match - Key Gaps to Address"
- **Limits**: Max 50 saved job descriptions per user; minimum 100 characters to analyze

#### Resume Generator (`packages/resume-generator/`)
- **Purpose**: Auto-generate formatted resume from achievement repository
- **Sections** (standard resume order):
  - Header (name, contact - user editable)
  - Professional Summary (auto-generated from top-scoring achievements)
  - Work Experience (achievements mapped to roles)
  - Projects (achievements categorized as projects)
  - Skills (keywords extracted from achievements)
  - Education (user-added manually)
- **Features**: AI phrase refinement, WYSIWYG editor, completeness indicator (X% complete), manual additions distinguished from AI-generated

#### Export (`packages/export/`)
- **Purpose**: Multi-format resume export with ATS optimization
- **Formats**:
  - PDF (ATS-Optimized): No images/graphics, standard fonts, no tables/columns, proper encoding
  - PDF (Human-Readable): Visual design
  - Word Document (.docx)
  - Plain Text (for application forms)
  - Markdown
- **Features**: Custom filename, share sheet, default naming `Resume_[Name]_[Date].pdf`

### 4. Worker & Job System

#### Background Processing
- **Queue System**: BullMQ with Redis
- **Queues**: default, resume-analysis, achievement-scoring, export
- **Pattern**: Processor registry for job routing
- **Error Handling**: Sentry integration with retry logic
- **Event Handlers**: onCompleted, onFailed hooks

#### Scheduled Jobs (`packages/jobs/`)
- **Platform**: Trigger.dev
- **Jobs**:
  - Weekly check-in notifications: "Ready to polish your resume this week?"
  - Bi-weekly progress reminders: "Your resume score improved X points this month"
  - Temporary file cleanup (resume files stored temporarily, cleaned after processing)

### 5. Authentication & Security

#### Auth Flow
- **Provider**: Supabase Auth
- **Methods**: OAuth providers, magic links, email/password
- **Single-user focus**: Individual accounts (no team/multi-tenancy for v1.0)

#### Encryption (`packages/encryption/`)
- **Purpose**: Encrypt sensitive user data (resume content, achievements)
- **Key**: FILE_KEY_SECRET environment variable

#### API Security
- **API Keys**: Cached in Redis (30 min TTL)
- **CORS**: Configured allowed origins
- **Route Protection**: API_ROUTE_SECRET for internal endpoints
- **Secure Headers**: Helmet-style security headers
- **Rate Limiting**: Via Redis to prevent abuse (especially AI endpoints and URL fetching)

#### Privacy Requirements (v1.0)
- No social features (no peer comparison, likes, shares)
- No external integrations (no email, calendar, LinkedIn)
- No event-based triggers from external sources
- All user data encrypted at rest (AES-256)
- HTTPS for all API communications
- User can delete all data on request
- No data shared with third parties

## Development Workflow

### Setup
```bash
# Install dependencies
bun install

# Run all apps in parallel
bun run dev

# Run specific app
bun run dev:dashboard
bun run dev:api
bun run dev:worker
```

### Code Quality
```bash
# Format code (Biome)
bun run format

# Lint (Biome + manypkg)
bun run lint

# Type check
bun run typecheck

# Run tests
bun run test
```

### Build
```bash
# Build all packages
bun run build

# Build specific package
bun run build:dashboard
```

### Database Migrations
- **Location**: `packages/db/migrations/`
- **Tool**: Drizzle Kit
- **Config**: `packages/db/drizzle.config.ts`

## Environment Variables

### Core Services
```bash
# Database
DATABASE_URL=postgresql://...

# Supabase
SUPABASE_URL=https://...supabase.co
SUPABASE_SERVICE_KEY=...
SUPABASE_API_KEY=...

# Redis (Worker queues)
REDIS_URL=redis://localhost:6379              # Development
# REDIS_URL=rediss://...upstash.io:6379       # Production (Upstash via Fly.io)
UPSTASH_REDIS_REST_URL=...                    # REST API
UPSTASH_REDIS_REST_TOKEN=...

# AI (Resume analysis, achievement scoring, suggestions)
OPENAI_API_KEY=sk-...
# ANTHROPIC_API_KEY=...                       # Alternative/additional AI provider

# Security
FILE_KEY_SECRET=...                           # Encryption key
API_ROUTE_SECRET=...                          # Internal API protection

# Email
RESEND_API_KEY=...
RESEND_AUDIENCE_ID=...

# Payments
POLAR_WEBHOOK_SECRET=...
POLAR_ACCESS_TOKEN=...
POLAR_ENVIRONMENT=sandbox|production

# Observability
BASELIME_SERVICE=...
BASELIME_API_KEY=...
OPENPANEL_SECRET_KEY=...

# CI/CD
GITHUB_TOKEN=...
```

## Key Conventions

### Code Style
- **Formatter**: Biome (space indentation)
- **Linter**: Biome with recommended rules
- **Import Organization**: Automatic via Biome
- **No Semicolons**: Biome default
- **TypeScript**: Strict mode enabled

### Naming Conventions
- **Files**: kebab-case (e.g., `resume-scanner.ts`, `achievement-scorer.ts`)
- **Components**: PascalCase (e.g., `ScoreGauge.tsx`, `AchievementCard.tsx`)
- **Functions**: camelCase (e.g., `calculateATSScore()`, `scoreAchievement()`)
- **Types/Interfaces**: PascalCase (e.g., `Achievement`, `ResumeScore`, `JobMatch`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `MAX_ACHIEVEMENTS`, `MAX_FILE_SIZE`)
- **Database Tables**: snake_case (e.g., `resume_scores`, `achievements`)

### Package Naming
- **Scope**: `@humblebrag/` for all internal packages
- **Pattern**: `@humblebrag/package-name`

### Workspace References
- Use `workspace:*` for internal dependencies in package.json

### TypeScript Config
- **Base**: `@humblebrag/tsconfig/base.json`
- **Next.js**: `@humblebrag/tsconfig/nextjs.json`
- **React Library**: `@humblebrag/tsconfig/react-library.json`

### Testing
- Test files alongside source: `*.test.ts`, `*.spec.ts`
- Use Bun's built-in test runner

## Design System

### Color System

| Purpose | Color Code | Usage |
|---------|------------|-------|
| Primary | #2563EB | Buttons, links, highlights |
| Success | #16A34A | High scores (80-100), strong achievements (8-10) |
| Warning | #F59E0B | Medium scores (60-79), good achievements (5-7) |
| Error | #DC2626 | Low scores (<60), weak achievements (1-4) |
| Background | #F8FAFC | Main background |
| Surface | #FFFFFF | Cards, inputs |
| Text Primary | #1E293B | Main text |
| Text Secondary | #64748B | Secondary text |

### Typography
- Headings: Inter Bold, 24px/20px/16px
- Body: Inter Regular, 14px
- Score Display: Inter Bold, 48px
- Monospace: For technical terms

### Layout
- Mobile-first responsive design (web-only PWA for v1.0)
- Bottom navigation: Home, Resume, Achievements, Settings
- 16px standard padding
- Cards with 8px border radius
- Minimum 44px touch targets

### Key Components
- Score gauge (circular display, 48px font, color-coded)
- Issue cards with severity indicator strip on left
- Achievement cards with impact score badge and category tag
- Suggestion cards with apply/dismiss actions and estimated score impact
- Export format selection cards
- Version timeline with diff comparison

### Accessibility
- 4.5:1 minimum contrast ratio
- 44x44px minimum touch targets
- Screen reader compatible (ARIA labels)
- Support 200% text scaling
- Keyboard navigation for all features
- WCAG 2.1 AA compliance target

## Documentation

### Internal Docs (`docs/`)
- Resume scanning and ATS scoring algorithm
- Achievement scoring pipeline
- Job matching and gap analysis
- Export format specifications

### Product Strategy (`output/`)
- **PRD-HumbleBrag.md**: Full product requirements document
- **narrative.md**: Strategic narrative and positioning
- **product-pitch.md**: Shape Up pitch with solution shapes and boundaries
- **user-personas.md**: 5 detailed user personas with demographics, behaviors, pain points
- **user-stories.md**: Complete user stories with acceptance criteria (Given/When/Then)
- **humblebrag-habit-forming-product.md**: Hooked Model application and habit design
- **launch-checklists.md**: Pre-launch, launch day, and post-launch checklists
- **development-plan.md**: Week-by-week development plan with tasks, deliverables, and risk checkpoints

## Common Patterns

### Error Handling
- Use structured error classes (e.g., `ResumeParseError`, `ScoringError`, `ExportError`)
- Capture to Sentry with tags and extra context
- Graceful degradation where possible (always usable even if AI fails)
- User-friendly error messages (no technical jargon)
- Retry options available for all AI-dependent operations

### Database Queries
- Use Drizzle ORM with type-safe queries
- Use connection pooling appropriately
- Index on foreign keys and common query columns (user_id, resume_id)
- Soft delete with undo capability for achievements (5 second undo window)

### Job Processing
1. Define job schema in `apps/worker/src/schemas/`
2. Create processor in `apps/worker/src/processors/`
3. Register in `apps/worker/src/processors/registry.ts`
4. Add queue config in `apps/worker/src/queues/`
5. Trigger jobs via `@humblebrag/job-client`

### API Routes
- **tRPC**: For type-safe client-server communication (dashboard <-> api)
- **REST/OpenAPI**: For webhooks and public API
- Use Zod schemas for validation
- API keys cached in Redis for performance

### AI Integration
- Use streaming where possible for better UX
- Implement retry logic with exponential backoff
- Log prompts and responses for debugging
- Set reasonable token limits and timeouts
- Validate AI outputs before persisting
- Caching layer for repeated AI requests to reduce latency
- Graceful degradation when AI service unavailable (show cached scores, retry option)
- Target response times: resume scoring <5s, achievement scoring <3s, job match <10s

### Performance Targets

| Operation | Target |
|-----------|--------|
| App launch to interactive | < 2 seconds |
| Resume upload to score display | < 5 seconds |
| Achievement save to score | < 3 seconds |
| Job match analysis | < 10 seconds |
| Export generation | < 5 seconds |

### Notification Strategy
- Time-based triggers only (no external integrations)
- Weekly check-in (optional): resume progress reminder
- Bi-weekly score update: score improvement summary
- On-demand: user opens app themselves
- Philosophy: useful when needed, never nagging

## Deployment

### Infrastructure
- **Vercel**: Dashboard and Website (auto-deploy from main)
- **Fly.io**: API, Worker (Dockerized apps)
- **Supabase**: Managed Postgres, Auth, Storage
- **Upstash**: Redis (via Fly.io)

### CI/CD
- **Platform**: GitHub Actions
- **Checks**: Lint, typecheck, tests on PRs
- **Auto-deploy**: Merge to main triggers production deploy

### Monitoring
- **Errors**: Sentry (API, Worker, Dashboard)
- **Analytics**: OpenPanel
- **Logs**: Fly.io logs, Supabase logs
- **Metrics**: Baselime APM

## Success Metrics

### North Star Metric
**Resume Readiness Score** - composite of ATS compatibility (40%), achievement count (30%), section completeness (20%), target role match (10%)

### Primary KPIs

| Metric | Target |
|--------|--------|
| ATS Score Improvement | +30 points per user |
| Achievement Capture Rate | > 50% of users add 1+ achievement |
| Resume Export Rate | > 30% of users export |
| Day 1 Retention | > 50% |
| Day 7 Retention | > 35% |
| Day 30 Retention | > 20% |

### Secondary KPIs

| Metric | Target |
|--------|--------|
| Average Session Duration | > 3 minutes |
| Suggestions Acceptance Rate | > 40% |
| Achievement to Resume Conversion | > 25% |
| Job Match Usage | > 20% |
| Version Creation Rate | > 30% |

### Technical KPIs

| Metric | Target |
|--------|--------|
| System Uptime | > 99.5% |
| Page Load Time | < 2 seconds |
| API Response Time | < 500ms |
| Error Rate | < 1% |
| AI Service Availability | > 99% |

## Implementation Plan

### Phase 1: Foundation (Weeks 1-4)
- Project setup and infrastructure
- User authentication and profiles
- Basic file upload and parsing (PDF, DOCX, TXT, RTF)
- Initial ATS scoring algorithm

### Phase 2: Core Features (Weeks 5-10)
- Issue identification and display
- Smart suggestions engine (MVP)
- Achievement capture and basic AI scoring
- Resume generation from achievements (MVP)

### Phase 3: Enhancement (Weeks 11-14)
- AI-powered achievement scoring refinement
- Job match feature with gap analysis
- Multi-format export functionality
- Version history with restore and diff

### Phase 4: Polish (Weeks 15-16)
- UI/UX refinement
- Performance optimization
- Bug fixes and QA
- Analytics and retention tracking

**Core loop (Scanner + basic Capture) must ship in 8 weeks to validate retention hypothesis.**

## Explicitly Out of Scope (v1.0)

- Social features (no peer comparison, likes, shares, endorsements)
- External integrations (no email, calendar, LinkedIn, or third-party services)
- Event-based triggers from external sources
- Native mobile applications (web-only PWA for v1.0)
- Advanced analytics or custom dashboards
- Team or enterprise features (individual user focus only)
- Direct ATS or job board integration
- Interview preparation features
- Salary estimation or negotiation tools
- Cover letter generation
- Multi-language support (English only)
- Employer or recruiter-facing features

## Known Architecture Decisions

1. **Workspaces monorepo**: Shared packages enable code reuse across apps
2. **tRPC + REST hybrid**: Type-safe internal APIs + standard REST for webhooks
3. **BullMQ workers**: AI-heavy operations offloaded to background workers for reliability
4. **Privacy-first**: No external integrations, no data sharing, no social features
5. **Graceful degradation**: User experience prioritized over perfect AI results
6. **Mobile-first web**: Responsive PWA approach, native mobile apps deferred to future

## Risks and Mitigations

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| ATS scoring accuracy | High | User feedback loops, continuous calibration |
| AI service latency/downtime | Medium | Caching layer, graceful degradation, retry logic |
| Cold-start retention | Medium | Scanner provides instant value; capture is additive |
| File parsing edge cases | Medium | Multiple parser options, OCR fallback, clear error messages |
| Feature complexity | Medium | Mobile-first progressive disclosure |

## Getting Help

- **Issues**: https://github.com/humblebrag/humblebrag/issues
- **Domain**: https://humblebrag.so
