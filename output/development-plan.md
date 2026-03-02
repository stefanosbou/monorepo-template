# HumbleBrag.so - Development Plan

## Version 1.0 | 16 Weeks | ~8 People

**Last Updated:** March 2026

---

## Strategic Constraint

The core habit loop (Resume Scanner + basic Achievement Capture + Export) **must ship by Week 8** to validate the retention hypothesis. Everything after Week 8 adds depth, not breadth. If the core loop fails to retain, later phases should be re-scoped based on data.

---

## Phase 1: Foundation (Weeks 1-4)

**Goal:** Monorepo scaffolding, auth, database, file parsing, and the first ATS score visible on screen.

### Week 1 — Monorepo & Infrastructure

**Backend / DevOps:**

| # | Task | Package/App | Details |
|---|------|-------------|---------|
| 1.1 | Initialize Turborepo monorepo | root | Create workspace structure: `apps/` (api, dashboard, website, worker) and `packages/` (db, ui, tsconfig, utils, logger, cache, encryption, events, supabase, email, job-client) |
| 1.2 | Configure Biome | root | Formatting + linting rules, no semicolons, space indentation, import organization |
| 1.3 | Configure shared TypeScript | `packages/tsconfig` | `base.json`, `nextjs.json`, `react-library.json` under `@humblebrag/tsconfig` |
| 1.4 | Set up `apps/api` | `apps/api` | Hono server with tRPC + OpenAPI, CORS, health check at `/health`, Sentry instrumentation, secure headers |
| 1.5 | Set up `apps/worker` | `apps/worker` | BullMQ worker scaffold, Hono workbench UI, processor registry pattern, queue definitions (default, resume-analysis, achievement-scoring, export) |
| 1.6 | Set up `apps/dashboard` | `apps/dashboard` | Next.js with Turbopack, TailwindCSS, Shadcn UI installation, dev port 3001, basic layout shell |
| 1.7 | Set up `apps/website` | `apps/website` | Next.js marketing site scaffold, placeholder landing page |
| 1.8 | Provision Supabase project | infra | Database, Auth, and Storage configured. Obtain `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `SUPABASE_API_KEY` |
| 1.9 | Provision Redis | infra | Local Redis for dev, Upstash for staging/prod. Set `REDIS_URL`, REST tokens |
| 1.10 | GitHub Actions CI | root | Workflow: install, lint, typecheck, test on every PR. Block merge on failure |
| 1.11 | Environment variable management | root | `.env.example` with all required keys documented. Vercel + Fly.io env config |

**Deliverable:** `bun run dev` starts all four apps. CI pipeline passes on an empty project. Health check returns 200.

---

### Week 2 — Auth, Database Schema, Design System Foundation

**Backend:**

| # | Task | Package/App | Details |
|---|------|-------------|---------|
| 2.1 | Supabase Auth integration | `packages/supabase` | Client creation, auth helpers. Support email/password, magic link, Google OAuth |
| 2.2 | Auth middleware for API | `apps/api` | tRPC context with user session from Supabase JWT. Protected vs public procedures |
| 2.3 | Auth pages in dashboard | `apps/dashboard` | Sign up, sign in, magic link confirmation, password reset. Redirect to `/` on success |
| 2.4 | Database schema — users & core tables | `packages/db` | Drizzle schema: `users` (profile fields, created_at), `resumes` (user_id, raw_content, parsed_content, file_url, file_type, created_at), `career_preferences` (user_id, target_titles[], target_industries[], experience_level, location_pref) |
| 2.5 | Database schema — enums | `packages/db` | Achievement categories, issue severity, resume sections, export formats |
| 2.6 | First migration | `packages/db` | Run `drizzle-kit generate` + `drizzle-kit push`. Verify tables in Supabase dashboard |
| 2.7 | DB clients | `packages/db` | `client.ts` (primary), `worker-client.ts` (worker-optimized) |
| 2.8 | Encryption utilities | `packages/encryption` | AES-256 encrypt/decrypt using `FILE_KEY_SECRET`. Used for resume content and achievement text |

**Frontend:**

| # | Task | Package/App | Details |
|---|------|-------------|---------|
| 2.9 | Design system tokens | `packages/ui` | Color system (Primary #2563EB, Success #16A34A, Warning #F59E0B, Error #DC2626, etc.), typography (Inter), spacing scale |
| 2.10 | Core Shadcn components | `packages/ui` | Install and configure: Button, Card, Input, Textarea, Dialog, Sheet, Tabs, Badge, Progress, Tooltip, DropdownMenu, Toast |
| 2.11 | Dashboard layout shell | `apps/dashboard` | Bottom nav (Home, Resume, Achievements, Settings), top bar, mobile-first responsive layout, 44px touch targets |
| 2.12 | Empty states | `apps/dashboard` | Home (no resume uploaded), Resume (no score), Achievements (no entries), each with CTA |

**Deliverable:** User can sign up, sign in, and see the empty dashboard shell with bottom navigation. Database schema is live.

---

### Week 3 — File Upload & Resume Parsing

**Backend:**

| # | Task | Package/App | Details |
|---|------|-------------|---------|
| 3.1 | File upload endpoint | `apps/api` | tRPC mutation `resume.upload`: accept file (max 5MB), validate type (PDF/DOCX/DOC/TXT/RTF), store to Supabase Storage, create `resumes` row |
| 3.2 | PDF parser | `packages/documents` | PDF.js text extraction. Handle multi-page, Unicode, return structured text + detected sections |
| 3.3 | DOCX parser | `packages/documents` | Mammoth.js text extraction. Preserve structure, headings, bullet points |
| 3.4 | TXT/RTF parser | `packages/documents` | Plain text extraction with basic structure detection |
| 3.5 | OCR fallback | `packages/documents` | Tesseract.js for image-based PDFs. Detect when PDF has no extractable text, offer OCR option |
| 3.6 | Resume parse worker job | `apps/worker` | `resume-analysis` queue job: receive file URL, run parser, store parsed content in `resumes.parsed_content`, encrypt raw content |
| 3.7 | File validation | `packages/documents` | Validate: type allowlist, size <= 5MB, not password-protected, contains extractable text. Return structured error types (`ResumeParseError`) |
| 3.8 | Temporary file cleanup | `apps/worker` | After parsing completes, remove raw file from storage. Keep only parsed/encrypted content |

**Frontend:**

| # | Task | Package/App | Details |
|---|------|-------------|---------|
| 3.9 | Upload component | `apps/dashboard` | Drag-and-drop zone + file picker button. File type/size validation before upload. Upload progress bar |
| 3.10 | Home screen upload card | `apps/dashboard` | Prominent "Upload Resume" card on home for users without a resume |
| 3.11 | Upload error handling | `apps/dashboard` | Display user-friendly messages for each error type. Retry option |
| 3.12 | Loading/skeleton state | `apps/dashboard` | Skeleton loader during parsing phase. Animate transition to score display |

**Deliverable:** User uploads a PDF/DOCX, sees a loading state, and the parsed resume content is stored in the database. Errors are handled gracefully.

---

### Week 4 — ATS Scoring Algorithm & Score Display

**Backend:**

| # | Task | Package/App | Details |
|---|------|-------------|---------|
| 4.1 | ATS scoring engine (rule-based) | `packages/resume-scanner` | Score 0-100 based on: keyword density, format compatibility (fonts, tables, images), structure (section presence/order), content length, readability (Flesch-Kincaid). Weight each sub-score |
| 4.2 | Score breakdown storage | `packages/db` | Migration: `resume_scores` table (resume_id, overall_score, keyword_score, format_score, structure_score, length_score, readability_score, scored_at) |
| 4.3 | Scoring worker job | `apps/worker` | `resume-analysis` queue: after parsing, run scoring engine, persist to `resume_scores` |
| 4.4 | Score API endpoint | `apps/api` | tRPC query `resume.getScore`: return latest score with breakdown for authenticated user |
| 4.5 | AI-enhanced scoring (LLM) | `packages/resume-scanner` | OpenAI call to analyze resume quality beyond rules: clarity, impact strength, keyword gaps. Merge with rule-based score. Implement retry + timeout (5s ceiling) + graceful degradation (fall back to rule-based only) |
| 4.6 | Score caching | `packages/cache` | Cache computed score in Redis (keyed by resume hash) to avoid re-scoring identical content |

**Frontend:**

| # | Task | Package/App | Details |
|---|------|-------------|---------|
| 4.7 | ScoreGauge component | `packages/ui` | Circular gauge, 48px font, color-coded (green/amber/red), counting-up animation on first display |
| 4.8 | Score dashboard | `apps/dashboard` | Display overall score prominently, label ("Excellent"/"Good"/"Needs Work"), last updated timestamp |
| 4.9 | Score breakdown view | `apps/dashboard` | Expandable cards for each sub-score (keywords, format, structure, length, readability). Each shows percentage + brief explanation |
| 4.10 | Real-time score update | `apps/dashboard` | After upload + parsing + scoring pipeline completes, dashboard polls or uses websocket to show score without page reload |

**Deliverable:** User uploads resume, sees ATS score (0-100) with color coding and breakdown within 5 seconds. This is the **first moment of value**.

---

### Phase 1 Checkpoint

At the end of Week 4:
- Monorepo is running with CI/CD
- Users can sign up, upload resumes, and see ATS scores
- Parsing handles PDF, DOCX, TXT, RTF with OCR fallback
- Score is computed by a hybrid rule-based + AI engine
- Infrastructure is deployed to staging (Vercel + Fly.io + Supabase)

**Decision gate:** Deploy to staging. Internal team tests upload-to-score flow end-to-end. Aim for <5s latency. Fix critical bugs before proceeding.

---

## Phase 2: Core Features (Weeks 5-10)

**Goal:** Issue detection, smart suggestions, achievement capture, basic resume generation. **The core loop ships at Week 8.**

### Week 5 — Issue Detection & Display

**Backend:**

| # | Task | Package/App | Details |
|---|------|-------------|---------|
| 5.1 | Issue detection engine | `packages/resume-scanner` | Rule-based checks: missing sections (Summary, Skills, Education), no quantified metrics, weak action verbs, formatting issues (tables, columns, images), length problems. Assign severity: Critical / Warning / Suggestion |
| 5.2 | AI issue detection | `packages/resume-scanner` | LLM analysis for: keyword gaps vs common job postings, clarity issues, redundancy, jargon overuse. Merge with rule-based issues. Deduplicate |
| 5.3 | Issues storage | `packages/db` | Migration: `resume_issues` table (id, resume_id, severity, title, description, location_section, location_detail, suggested_fix, is_dismissed, created_at) |
| 5.4 | Issues worker job | `apps/worker` | Extend `resume-analysis` pipeline: after scoring, run issue detection, persist to `resume_issues` |
| 5.5 | Issues API | `apps/api` | tRPC query `resume.getIssues`: return issues grouped by severity, with counts. Support dismiss mutation |

**Frontend:**

| # | Task | Package/App | Details |
|---|------|-------------|---------|
| 5.6 | IssueCard component | `packages/ui` | Card with severity color strip (left border), title, description preview, expand/collapse animation, "+X points" impact badge |
| 5.7 | Issues section on dashboard | `apps/dashboard` | Below score: issues grouped by severity (Critical first), count badges, total count header. Sort options (severity, impact, location) |
| 5.8 | Issue detail view | `apps/dashboard` | Expanded view: full description, specific resume location, suggested fix text |
| 5.9 | Dismiss/acknowledge flow | `apps/dashboard` | Dismiss button on each issue. Filter toggle for dismissed issues. Dismissal persisted via API |
| 5.10 | Empty state | `apps/dashboard` | "Your resume looks great! No critical issues found." with green checkmark when 0 issues |

**Deliverable:** After upload, user sees categorized issues with specific fix suggestions. Issues can be dismissed.

---

### Week 6 — Smart Suggestions Engine

**Backend:**

| # | Task | Package/App | Details |
|---|------|-------------|---------|
| 6.1 | Suggestion generation engine | `packages/resume-scanner` | AI-powered: generate 5+ actionable suggestions per resume, categorized (Keywords, Quantification, Action Verbs, Structure, Formatting, Content). Each suggestion includes: title, explanation, current text vs recommended text, estimated score impact |
| 6.2 | Suggestions storage | `packages/db` | Migration: `suggestions` table (id, resume_id, category, title, description, current_text, suggested_text, estimated_impact, confidence, status enum [pending/applied/dismissed], created_at) |
| 6.3 | Suggestions worker job | `apps/worker` | Extend `resume-analysis` pipeline: after issues, generate suggestions, persist to `suggestions` |
| 6.4 | Suggestions API | `apps/api` | tRPC queries: `suggestions.list` (filtered by status, sorted by impact), `suggestions.apply` (mark applied, update resume content), `suggestions.dismiss` (mark dismissed with 5s undo) |
| 6.5 | Score recalculation on apply | `apps/api` | When suggestion is applied, update resume parsed content, re-run scoring engine, persist new score. Create resume version |

**Frontend:**

| # | Task | Package/App | Details |
|---|------|-------------|---------|
| 6.6 | SuggestionCard component | `packages/ui` | Card with category icon, title, current vs recommended preview, "+X points" badge. Apply button (green), Dismiss button (gray) |
| 6.7 | Suggestions section | `apps/dashboard` | Below issues: suggestions sorted by impact. Category filter chips. "Apply" shows before/after preview dialog, then updates score |
| 6.8 | Apply preview dialog | `apps/dashboard` | Side-by-side: current text (red) vs suggested text (green). Confirm/Cancel buttons |
| 6.9 | Score live update | `apps/dashboard` | After applying suggestion, score gauge animates to new value. Toast: "Score improved +X points" |
| 6.10 | Undo dismiss | `apps/dashboard` | Toast with 5-second undo button when dismissing a suggestion |

**Deliverable:** Users see AI-generated suggestions, can preview changes, apply them to their resume, and watch their score improve in real time.

---

### Week 7 — Achievement Capture & AI Scoring

**Backend:**

| # | Task | Package/App | Details |
|---|------|-------------|---------|
| 7.1 | Achievements schema | `packages/db` | Migration: `achievements` table (id, user_id, description, date, category, is_deleted, created_at, updated_at). `achievement_scores` table (id, achievement_id, impact_score, verb_score, quantification_score, skills_score, overall_score, suggested_category, suggested_section, explanation, scored_at) |
| 7.2 | Achievement CRUD API | `apps/api` | tRPC mutations: `achievements.create`, `achievements.update`, `achievements.delete` (soft delete with 5s undo). Query: `achievements.list` (sorted by date, filterable by category, searchable, paginated 20/page) |
| 7.3 | Achievement scoring engine | `packages/achievements` | AI scoring pipeline: send achievement text to LLM, return structured JSON with impact_score (1-10), verb_score, quantification_score, skills_score, overall_score (weighted average), suggested_category, suggested_section, one improvement suggestion. Validate output schema before persisting |
| 7.4 | Achievement scoring worker | `apps/worker` | `achievement-scoring` queue: score achievement async, persist to `achievement_scores`. Target <3s response |
| 7.5 | Duplicate detection | `packages/achievements` | On create: compute similarity against existing achievements. If >80% similar, return warning (but allow save). Use embedding similarity or Jaccard on tokenized text |
| 7.6 | Limits enforcement | `apps/api` | Max 100 achievements per user. Max 500 characters per achievement. Validate on create/update |

**Frontend:**

| # | Task | Package/App | Details |
|---|------|-------------|---------|
| 7.7 | Achievement capture form | `apps/dashboard` | Full-screen modal (mobile) / side panel (desktop). Textarea with character count (X/500), date picker (defaults to today), optional category dropdown. Placeholder examples ("Led a team of...", "Increased revenue by...") |
| 7.8 | Achievement scoring display | `apps/dashboard` | After save: scoring animation (counting up), display overall score (color-coded badge), suggested category tag, suggested resume section, improvement suggestion |
| 7.9 | Achievement list view | `apps/dashboard` | Achievements tab: card list sorted by date (newest first). Each card: date, description preview (50 chars), impact score badge, category tag. Category filter chips, search input |
| 7.10 | Achievement detail/edit | `apps/dashboard` | Tap to expand: full description, all score dimensions with progress bars, "Why this score?" expandable explanation. Edit button opens capture form pre-filled. Re-scores on save |
| 7.11 | Achievement delete | `apps/dashboard` | Swipe-to-delete (mobile) or delete button. Confirmation dialog. 5-second undo toast |
| 7.12 | Duplicate warning | `apps/dashboard` | Toast: "Similar achievement exists. Combine or keep separate?" with link to existing |
| 7.13 | Empty state | `apps/dashboard` | "No achievements yet. Add your first achievement" with illustration and CTA button |
| 7.14 | Floating action button | `apps/dashboard` | FAB on Achievements tab for quick "Add Achievement" access |

**Deliverable:** Users can capture achievements, see AI scores with category and placement suggestions, browse/filter/search their repository, edit, and delete with undo.

---

### Week 8 — Basic Resume Generation & Export (Core Loop Ships)

**Backend:**

| # | Task | Package/App | Details |
|---|------|-------------|---------|
| 8.1 | Resume generator engine | `packages/resume-generator` | Take user achievements + profile data, organize by resume section (Summary, Work Experience, Projects, Skills, Education), order chronologically within sections. AI phrase refinement: polish raw achievement text into resume bullet points |
| 8.2 | Resume generation API | `apps/api` | tRPC mutation `resume.generate`: trigger generation from achievements, return structured resume content. Query `resume.getGenerated`: return latest generated resume |
| 8.3 | PDF export (ATS-Optimized) | `packages/export` | PDFKit: no images/graphics, standard fonts (Arial, Calibri), no tables/columns, proper Unicode encoding, clean margins. Output buffer for download |
| 8.4 | Export API | `apps/api` | tRPC mutation `export.create`: generate file in requested format, store in Supabase Storage with signed URL, create `exports` row. Query `export.list`: recent exports |
| 8.5 | Exports schema | `packages/db` | Migration: `exports` table (id, user_id, resume_id, format, file_url, filename, created_at) |
| 8.6 | Export worker job | `apps/worker` | `export` queue: generate file async, upload to storage, update export row with file URL |

**Frontend:**

| # | Task | Package/App | Details |
|---|------|-------------|---------|
| 8.7 | Resume preview page | `apps/dashboard` | Resume tab: display generated resume with sections. Completeness indicator ("X% Complete"), missing sections highlighted |
| 8.8 | Resume section editing | `apps/dashboard` | Inline editing: tap any section to edit text. Save persists changes. Distinguish AI-generated vs manual entries (subtle badge) |
| 8.9 | Export dialog | `apps/dashboard` | Export button opens format selection: PDF (ATS-Optimized) as primary option. Download triggers file generation, shows progress, then browser download / share sheet |
| 8.10 | Export filename | `apps/dashboard` | Default: `Resume_[Name]_[Date].pdf`. Allow custom filename input |

**Deliverable:** Users can generate a resume from their achievements, preview it, edit sections, and export as ATS-optimized PDF. **This completes the core loop: Upload → Score → Improve → Capture → Generate → Export.**

---

### Phase 2 Checkpoint — Core Loop Validation (End of Week 8)

At the end of Week 8:
- Full upload → score → issues → suggestions → apply → score-improves loop works
- Achievement capture with AI scoring, categorization, and placement works
- Resume generation from achievements works
- PDF (ATS-Optimized) export works
- Deploy to production for early access / beta users

**Decision gate:** Ship to a small cohort of beta users. Instrument analytics (OpenPanel) to track:
- Day 1 retention (target >50%)
- Upload completion rate
- Suggestion acceptance rate
- Achievement capture rate
- Export rate

If retention numbers are promising, proceed to Phase 3. If not, iterate on the core loop before adding new features.

---

### Week 9 — Onboarding & Career Preferences

**Backend:**

| # | Task | Package/App | Details |
|---|------|-------------|---------|
| 9.1 | Career preferences API | `apps/api` | tRPC mutations: `preferences.set`, `preferences.update`. Query: `preferences.get`. Fields: target_titles[], target_industries[], experience_level, location_pref, salary_range (optional) |
| 9.2 | Preferences-aware scoring | `packages/resume-scanner` | When career preferences are set, weight keyword scoring toward target role keywords. Adjust score benchmarks by experience level |
| 9.3 | Preferences-aware suggestions | `packages/resume-scanner` | Prioritize suggestions that add keywords relevant to target roles. Reference target titles in suggestion explanations |

**Frontend:**

| # | Task | Package/App | Details |
|---|------|-------------|---------|
| 9.4 | Welcome screens | `apps/dashboard` | 3-screen onboarding: (1) "AI-powered resume optimization" (2) "Track achievements as they happen" (3) "Get past ATS filters". Get Started button |
| 9.5 | First-upload prompt | `apps/dashboard` | After onboarding, home screen shows prominent upload card. Skip option ("Maybe later"). Persistent prompt until first upload |
| 9.6 | Quick win display | `apps/dashboard` | After first upload: immediately show ATS score, top 3 critical issues, top 3 suggestions — no extra taps required |
| 9.7 | Career preferences form | `apps/dashboard` | Settings page: chip/tag input for job titles, multi-select for industries, dropdown for experience level, radio for location preference. Required: at least one target title. Skip option with 7-day re-prompt |
| 9.8 | Onboarding state tracking | `apps/dashboard` | Store onboarding completion in user profile. Track in analytics. Don't re-show after completion |

**Deliverable:** New users experience a smooth onboarding that leads to immediate value. Career preferences personalize scoring and suggestions.

---

### Week 10 — Version History & Score Trends

**Backend:**

| # | Task | Package/App | Details |
|---|------|-------------|---------|
| 10.1 | Version history schema | `packages/db` | Migration: `resume_versions` table (id, resume_id, version_number, name, content_snapshot, score_snapshot, change_summary, created_at). Max 10 per user |
| 10.2 | Auto-versioning logic | `apps/api` | Create new version on significant changes: suggestion applied, manual edit, achievement-based regeneration. Auto-name with change summary. Enforce 10-version limit (delete oldest) |
| 10.3 | Version API | `apps/api` | tRPC queries: `versions.list` (with scores and dates), `versions.get` (full content), `versions.compare` (diff two versions). Mutation: `versions.restore` (creates new version from old, preserving current as version) |
| 10.4 | Score trend data | `apps/api` | tRPC query `resume.getScoreTrend`: return array of (version, score, date) for trend display |

**Frontend:**

| # | Task | Package/App | Details |
|---|------|-------------|---------|
| 10.5 | Version history page | `apps/dashboard` | Timeline-style list: version cards with date, change summary, score badge, version number. Tap to preview |
| 10.6 | Version comparison | `apps/dashboard` | Select two versions for side-by-side diff. Additions (green), removals (red), modifications (yellow) |
| 10.7 | Version restore | `apps/dashboard` | "Restore" button on version preview. Confirmation dialog: "Current changes will be saved as a new version." |
| 10.8 | Score trend indicator | `apps/dashboard` | On score dashboard: trend arrow (up/down/stable) compared to previous version. Mini sparkline of score history |

**Deliverable:** Users can track their resume's evolution, compare versions, and restore previous states. Score trends show visible progress.

---

## Phase 3: Enhancement (Weeks 11-14)

**Goal:** Job matching, full export suite, polished AI scoring, and analytics instrumentation.

### Week 11 — Job Match Scoring

**Backend:**

| # | Task | Package/App | Details |
|---|------|-------------|---------|
| 11.1 | Job description input API | `apps/api` | tRPC mutation `jobMatch.analyze`: accept text (min 100 chars), file upload (PDF/DOCX/TXT), or URL. Parse and store in `job_descriptions` table |
| 11.2 | Job descriptions schema | `packages/db` | Migration: `job_descriptions` (id, user_id, title, company, raw_text, parsed_text, source_type, created_at). `job_matches` (id, user_id, resume_id, job_description_id, match_percentage, skills_match JSON, keyword_match JSON, gaps JSON, created_at). Limit 50 descriptions per user |
| 11.3 | Job match engine | `packages/job-match` | AI-powered analysis: extract required skills and keywords from JD, compare against resume content, calculate match % (0-100%), identify missing skills, missing keywords, and suggest specific additions. Return structured gap analysis |
| 11.4 | Job match worker | `apps/worker` | `resume-analysis` queue (or new `job-match` queue): run match analysis async, persist to `job_matches`. Target <10s |
| 11.5 | URL fetching | `packages/job-match` | Fetch job posting from URL with proper headers. Rate limit URL fetching (Redis). Graceful fallback: "Could not fetch, please paste manually" |
| 11.6 | Job match API | `apps/api` | tRPC queries: `jobMatch.getResult`, `jobMatch.list` (saved matches). Mutation: `jobMatch.save`, `jobMatch.delete` |

**Frontend:**

| # | Task | Package/App | Details |
|---|------|-------------|---------|
| 11.7 | Job match input screen | `apps/dashboard` | Segmented control: Paste Text / Upload File / Enter URL. Text area with character count, min 100 chars validation. Loading state during analysis |
| 11.8 | Match score display | `apps/dashboard` | Large circular gauge with match % (color-coded: green/amber/red), label ("Excellent Match"/"Good Match"/"Partial Match") |
| 11.9 | Gap analysis view | `apps/dashboard` | Expandable accordion: Skills Match (which required skills you have), Missing Skills (red), Missing Keywords (red), Suggested Additions. Each gap item links to relevant suggestion |
| 11.10 | Saved matches | `apps/dashboard` | List of saved job matches for comparison. Delete option |
| 11.11 | No resume state | `apps/dashboard` | If no resume uploaded, prompt: "Upload your resume first to see your match score" with link to upload |

**Deliverable:** Users can paste/upload/fetch job descriptions, see match percentage with detailed gap analysis, and get targeted suggestions for improving their match.

---

### Week 12 — Full Export Suite & Additional Formats

**Backend:**

| # | Task | Package/App | Details |
|---|------|-------------|---------|
| 12.1 | PDF (Human-Readable) export | `packages/export` | Visual design PDF with modern layout, subtle colors, proper typography. Still ATS-parseable but visually polished |
| 12.2 | DOCX export | `packages/export` | Word document generation using `docx` library. Standard formatting, editable by user |
| 12.3 | Plain Text export | `packages/export` | Clean plain text output for pasting into application forms. Proper line breaks, section headers |
| 12.4 | Markdown export | `packages/export` | Markdown-formatted resume with headers, bullet points, emphasis |
| 12.5 | Export format selection API | `apps/api` | Extend `export.create` to accept format parameter. Route to appropriate generator |

**Frontend:**

| # | Task | Package/App | Details |
|---|------|-------------|---------|
| 12.6 | Export format selection cards | `apps/dashboard` | Card-based format picker: PDF (ATS-Optimized) [recommended badge], PDF (Human-Readable), Word, Plain Text, Markdown. Each with brief description and file size estimate |
| 12.7 | Export history | `apps/dashboard` | Recent exports list for quick re-download. Format icon, filename, date, download button |
| 12.8 | Share functionality | `apps/dashboard` | System share sheet (mobile) / copy download link (desktop) |

**Deliverable:** All five export formats functional. Users can export their resume in whichever format suits their application context.

---

### Week 13 — AI Refinement & Scoring Polish

**Backend:**

| # | Task | Package/App | Details |
|---|------|-------------|---------|
| 13.1 | Achievement scoring refinement | `packages/achievements` | Improve LLM prompts based on beta feedback. Add few-shot examples for each score dimension. Validate score distributions (avoid all-7s problem). Add improvement suggestions per dimension |
| 13.2 | ATS scoring calibration | `packages/resume-scanner` | Compare scores against known-good and known-bad resumes. Adjust weights. Add ATS system simulation (Taleo, Greenhouse, Lever scoring differences) |
| 13.3 | Suggestion quality improvement | `packages/resume-scanner` | Refine LLM prompts for suggestion generation. Add before/after examples. Filter out low-confidence suggestions (<60%). Track acceptance rates per category for feedback loop |
| 13.4 | Resume phrase refinement | `packages/resume-generator` | Improve AI polish of raw achievement text into resume bullets. Better action verb selection, quantification encouragement, conciseness |
| 13.5 | AI response caching | `packages/cache` | Cache AI responses keyed by input hash. Avoid re-scoring identical content. TTL 24 hours |
| 13.6 | AI usage monitoring | `apps/api` | Track token usage, latency, error rates per AI endpoint. Alert on anomalies |

**Frontend:**

| # | Task | Package/App | Details |
|---|------|-------------|---------|
| 13.7 | Achievement score breakdown | `apps/dashboard` | Per-dimension progress bars (impact, verb, quantification, skills). "Why this score?" expandable explanation per dimension |
| 13.8 | Suggestion confidence display | `apps/dashboard` | Show confidence percentage on each suggestion. Sort by confidence * impact |
| 13.9 | Score improvement celebrations | `apps/dashboard` | Micro-animations when score crosses thresholds (e.g., 59→60 amber→"Good", 79→80 green→"Excellent"). Confetti optional |

**Deliverable:** AI scoring is more accurate and nuanced. Suggestions are higher quality. Achievement scoring shows clear dimension breakdowns.

---

### Week 14 — Analytics, Notifications & Settings

**Backend:**

| # | Task | Package/App | Details |
|---|------|-------------|---------|
| 14.1 | Analytics events | `apps/dashboard`, `apps/api` | OpenPanel integration: track resume_uploaded, score_viewed, suggestion_applied, suggestion_dismissed, achievement_added, achievement_scored, job_match_analyzed, resume_exported, version_created, preferences_set |
| 14.2 | Retention cohort tracking | `apps/api` | Track user activity dates for D1/D7/D30 retention calculation. Weekly aggregate job |
| 14.3 | Notification system | `packages/notifications` | Time-based only. Weekly check-in email (optional): "Ready to polish your resume this week? Current score: X". Bi-weekly progress email: "Your score improved X points" |
| 14.4 | Scheduled jobs | `packages/jobs` | Trigger.dev jobs: weekly check-in (Mondays), bi-weekly progress summary, temp file cleanup (daily) |
| 14.5 | User data deletion | `apps/api` | tRPC mutation `user.deleteAllData`: cascade delete all user data (resumes, achievements, scores, issues, suggestions, exports, preferences, versions). Irreversible with confirmation |
| 14.6 | Account settings API | `apps/api` | Update profile (name, email), notification preferences (enable/disable weekly/biweekly emails), delete account |

**Frontend:**

| # | Task | Package/App | Details |
|---|------|-------------|---------|
| 14.7 | Settings page | `apps/dashboard` | Profile section (name, email), Career Preferences link, Notification toggles (weekly check-in, progress updates), Delete All Data button (red, with confirmation dialog), Sign Out |
| 14.8 | Notification preferences | `apps/dashboard` | Toggle switches for each notification type. Default: all on |
| 14.9 | Data deletion flow | `apps/dashboard` | Confirmation dialog: "This will permanently delete all your data including resumes, achievements, and scores. This action cannot be undone." Type "DELETE" to confirm |
| 14.10 | Resume Readiness Score | `apps/dashboard` | North Star composite metric on home screen: ATS compatibility (40%) + achievement count (30%) + section completeness (20%) + target role match (10%). Visual progress toward "resume ready" |

**Deliverable:** Analytics tracking is live. Notification emails are configured. Users can manage settings and delete all data. Resume Readiness Score provides holistic progress.

---

## Phase 4: Polish (Weeks 15-16)

**Goal:** Production hardening, performance optimization, accessibility audit, and launch preparation.

### Week 15 — Performance, Accessibility & Bug Fixes

| # | Task | Owner | Details |
|---|------|-------|---------|
| 15.1 | Performance audit | Engineering | Lighthouse audit on all dashboard pages. Target: <2s page load, <5s resume scoring, <3s achievement scoring. Optimize: code splitting, lazy loading, image optimization |
| 15.2 | API response time audit | Engineering | Profile all tRPC endpoints. Target: <500ms for reads, <5s for AI-dependent writes. Identify and fix slow queries (add indexes, optimize joins) |
| 15.3 | Accessibility audit | Engineering + QA | WCAG 2.1 AA compliance check: contrast ratios (4.5:1), touch targets (44px), keyboard navigation for all flows, ARIA labels on all interactive elements, screen reader testing (VoiceOver + NVDA), focus states visible, 200% text scaling |
| 15.4 | Cross-browser testing | QA | Chrome, Firefox, Safari, Edge (latest versions). Fix rendering issues |
| 15.5 | Mobile responsiveness testing | QA | iPhone 12+ (Safari), Samsung Galaxy S20+ (Chrome), iPad Pro (Safari). Fix layout issues, verify touch interactions |
| 15.6 | Error handling sweep | Engineering | Verify all error paths show user-friendly messages. No raw error strings. All AI failures gracefully degrade. All network errors have retry options |
| 15.7 | Security hardening | Engineering | Rate limiting on all AI endpoints and URL fetching. CSRF protection. Input sanitization audit. SQL injection prevention verification (Drizzle parameterized queries). XSS protection |
| 15.8 | Load testing | Engineering | Simulate 100+ concurrent users. Verify queue processing under load. Identify bottlenecks |
| 15.9 | Bug fix sprint | Engineering | Triage and fix all P0/P1 bugs from beta period. Address top user-reported issues |

---

### Week 16 — Launch Preparation & Deploy

| # | Task | Owner | Details |
|---|------|-------|---------|
| 16.1 | Production infrastructure verification | DevOps | Verify: Vercel (dashboard + website) auto-deploy from main, Fly.io (API + Worker) deployed with appropriate scaling, Supabase production project with backups enabled, Upstash Redis with appropriate limits, Sentry configured for all apps, SSL certificates valid |
| 16.2 | Marketing website | Marketing + FE | Landing page with: hero (tagline + score preview), feature sections (Scanner, Living Resume, Job Match, Export), persona-driven copy, CTA to sign up. Privacy page. Terms page |
| 16.3 | Email templates | Marketing + BE | Welcome email, weekly check-in, bi-weekly progress summary. Build with `@humblebrag/email` (React Email + Resend) |
| 16.4 | Monitoring dashboards | Engineering | Sentry error alerts (Slack), OpenPanel analytics dashboard (key events), Baselime APM (API latency, worker queue depth), uptime monitoring |
| 16.5 | On-call rotation | Engineering | Define escalation path. Set up PagerDuty or Slack alerts for P0 issues |
| 16.6 | Rollback plan | Engineering | Document rollback procedure for each deployment target. Test rollback on staging |
| 16.7 | Final regression testing | QA | Full end-to-end pass through all user flows: sign up → upload → score → issues → suggestions → apply → achieve → score achievement → generate resume → export → job match → version history → settings → delete account |
| 16.8 | Launch communications | Marketing | Press release, social media posts (Twitter/X, LinkedIn), launch email to waitlist, Product Hunt preparation |
| 16.9 | Production deploy | Engineering | Deploy all apps to production. Verify health checks. Run smoke tests. Monitor error rates for 2 hours post-deploy |
| 16.10 | Post-launch monitoring | Engineering + PM | First 48 hours: monitor error rates, latency, queue depths, sign-up funnel, first-upload rate. Daily standup for first week |

---

## Post-Launch (Weeks 17+)

### First Week After Launch

| Day | Focus |
|-----|-------|
| Day 1-2 | Monitor error rates, latency, sign-up funnel. Fix P0 bugs immediately |
| Day 3-4 | Review first retention cohort data (D1). Review user feedback channels |
| Day 5 | First metrics review: sign-ups, uploads, scores, suggestions applied, achievements added, exports |
| Day 7 | D1 retention check against >50% target. Decision: iterate on core loop or proceed to enhancements |

### Ongoing Iteration Priorities

Based on retention data and user feedback, prioritize from this backlog:

| Priority | Enhancement | Trigger |
|----------|-------------|---------|
| High | AI scoring accuracy improvements | Low suggestion acceptance rate (<40%) |
| High | Onboarding flow optimization | Low upload completion rate |
| High | Achievement capture UX simplification | Low achievement capture rate (<50%) |
| Medium | Additional ATS system simulations | User requests for specific ATS compatibility |
| Medium | Resume template selection | User requests for visual variety |
| Medium | Bulk achievement import (CSV) | Power user requests |
| Low | Offline achievement capture (PWA) | Mobile usage patterns |
| Low | Collaborative resume review (share link) | User requests (post-v1.0 consideration) |

---

## Dependency Graph

```
Week 1: Monorepo + Infrastructure
    ↓
Week 2: Auth + DB Schema + Design System
    ↓
Week 3: File Upload + Resume Parsing
    ↓
Week 4: ATS Scoring Engine + Score Display
    ↓                              ↓
Week 5: Issue Detection        Week 7: Achievement Capture
    ↓                              ↓
Week 6: Smart Suggestions      Week 8: Resume Generation + Export
    ↓                              ↓
    └──────── CORE LOOP SHIPS (Week 8) ────────┘
                    ↓
Week 9: Onboarding + Preferences
    ↓
Week 10: Version History + Score Trends
    ↓
Week 11: Job Match Scoring
    ↓
Week 12: Full Export Suite
    ↓
Week 13: AI Refinement
    ↓
Week 14: Analytics + Notifications + Settings
    ↓
Week 15: Polish + Accessibility + Performance
    ↓
Week 16: Launch Preparation + Deploy
```

**Critical path:** Weeks 1-4 are strictly sequential (each depends on the previous). Weeks 5-6 (issues + suggestions) and Week 7 (achievements) can be parallelized across frontend and backend developers. Week 8 (generation + export) depends on both tracks completing.

---

## Team Allocation

| Role | Weeks 1-4 | Weeks 5-8 | Weeks 9-12 | Weeks 13-16 |
|------|-----------|-----------|------------|-------------|
| **Engineering Lead** | Architecture, infra, code review | API design, AI pipeline, code review | Job match engine, code review | Performance, security, launch |
| **Backend Dev 1** | API scaffold, auth, DB schema | Scoring engine, issue detection, suggestions | Job match, export formats | AI refinement, analytics |
| **Backend Dev 2** | Worker scaffold, file parsing | Achievement scoring worker, resume gen | Version history, notifications | Bug fixes, load testing |
| **Frontend Dev 1** | Dashboard shell, auth pages, design system | Score display, issue/suggestion UI | Job match UI, export UI | Accessibility, polish |
| **Frontend Dev 2** | Upload component, loading states | Achievement capture UI, score animations | Onboarding, settings, preferences | Cross-browser, mobile responsiveness |
| **AI/ML Engineer** | -- | ATS scoring algorithm, suggestion prompts | Achievement scoring prompts, job match | Scoring calibration, prompt tuning |
| **Designer** | Design system, component specs | Issue/suggestion card designs, achievement UI | Job match UI, export flow, onboarding | Polish, micro-interactions |
| **QA Engineer** | -- | -- | Functional testing begins | Full regression, accessibility, load testing |
| **Product Manager** | Requirements, prioritization | Beta user recruitment, metrics definition | User feedback analysis | Launch coordination, go-to-market |

---

## Risk Checkpoints

| Week | Checkpoint | Action if Failing |
|------|-----------|-------------------|
| 4 | Upload-to-score works in <5s on staging | Profile and optimize parsing + scoring pipeline. Consider simplifying initial scoring to rule-based only |
| 8 | Core loop (upload → score → suggest → capture → generate → export) works end-to-end | Delay Phase 3 features. Fix core loop reliability before adding breadth |
| 8 | Beta D1 retention >50% | If <50%: run user interviews, identify drop-off point, iterate on onboarding and first-score experience |
| 12 | Suggestion acceptance rate >30% | If <30%: AI suggestions are not useful enough. Dedicate Week 13-14 entirely to prompt engineering and suggestion quality |
| 14 | All analytics events firing correctly | If not: delay launch by 1 week. Cannot launch without retention measurement |
| 16 | <1% error rate on production | If >1%: delay launch. Fix critical errors. No launches with known P0 bugs |

---

## Definition of Done — Version 1.0

Version 1.0 is done when all of the following are true:

1. **Resume Scanner** works: upload PDF/DOCX → parse → score (0-100) → show issues → show suggestions → apply suggestion → score updates. All within 5 seconds.
2. **Living Resume** works: add achievement → AI scores (1-10) → categorizes → suggests placement. Edit, delete with undo. Max 100 per user.
3. **Resume Generation** works: generate resume from achievements → preview → edit sections → shows completeness indicator.
4. **Export** works: at least PDF (ATS-Optimized) format generates a valid, downloadable file.
5. **Job Match** works: paste job description → match % → gap analysis → suggestions.
6. **Version History** works: versions auto-created on changes, viewable, restorable, comparable.
7. **Onboarding** works: welcome screens → upload prompt → career preferences → instant score.
8. **Auth** works: sign up, sign in, sign out, password reset.
9. **Settings** works: profile editing, notification preferences, data deletion.
10. **Analytics** tracking: all key events instrumented, retention cohort tracking live.
11. **Performance**: page load <2s, scoring <5s, achievement scoring <3s, export <5s.
12. **Accessibility**: WCAG 2.1 AA compliance, keyboard navigable, screen reader compatible.
13. **Security**: HTTPS enforced, data encrypted at rest, rate limiting active, no known vulnerabilities.
14. **Monitoring**: Sentry errors, OpenPanel analytics, uptime monitoring, on-call rotation.
15. **Privacy**: no external integrations, no data sharing, user data deletion functional.

---

*Development Plan for HumbleBrag.so v1.0*
*References: PRD-HumbleBrag.md, product-pitch.md, user-stories.md, humblebrag-habit-forming-product.md, launch-checklists.md*
