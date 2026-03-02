# HumbleBrag.so - User Stories with Acceptance Criteria

## Overview

This document contains detailed user stories for all core features of HumbleBrag.so. Each story follows the specified format: user story statement, acceptance criteria with Given/When/Then structure, edge cases, technical considerations, and design notes.

The product has two core features: Resume Scanner (ATS scoring, feedback, suggestions) and Living Resume (achievement capture with AI scoring and ordering). Additional features include job matching, export, and onboarding.

---

# Epic 1: Resume Scanner

## Story 1.1: Upload Resume for Analysis

**As a** job seeker  
**I want to** upload my resume to the app  
**So that** I can get an ATS compatibility score and improvement suggestions

### Acceptance Criteria

**Happy Path:**
- Given I am on the app homepage
- When I tap "Upload Resume" and select a valid PDF or DOCX file
- Then the app should parse the resume and display a loading indicator
- And within 5 seconds, display the ATS score and dashboard

**File Validation:**
- Given I attempt to upload a file
- When the file is not PDF, DOCX, DOC, TXT, or RTF
- Then display error message: "Please upload a PDF, Word document, or text file"

- Given I attempt to upload a file
- When the file is larger than 5MB
- Then display error message: "File too large. Maximum size is 5MB"

- Given I attempt to upload a file
- When the file is corrupted or unreadable
- Then display error message: "Could not read file. Please try a different file"

- Given I attempt to upload a file
- When the file contains no extractable text
- Then display error message: "No text found in resume. Please ensure the file contains text."

**Multiple Upload Attempts:**
- Given I have already uploaded a resume
- When I upload a new resume
- Then prompt: "Replace existing resume or create new version?"
- And allow user to choose between replace or keep both versions

### Edge Cases

- User uploads password-protected PDF → Display error asking them to remove password protection first
- User uploads scanned image PDF without OCR → Display error with option to use OCR or upload different file
- Resume contains non-English characters → Support Unicode and display correctly
- Very long resume (10+ pages) → Process and warn user about ATS compatibility for long documents

### Technical Considerations

- Use PDF.js for PDF text extraction
- Use mammoth.js for DOCX parsing
- Implement file size validation before upload attempt
- Show parsing progress indicator during extraction
- Store parsed content in structured format for re-analysis

### Design Notes

- Primary action button on home screen: "Upload Resume" with document icon
- Drag-and-drop zone for desktop users
- Show upload progress bar
- Animate score appearance with a counting-up effect
- Use skeleton loader during parsing phase

---

## Story 1.2: View ATS Score

**As a** job seeker  
**I want to** see my ATS compatibility score  
**So that** I know how likely my resume is to pass automated filters

### Acceptance Criteria

**Score Display:**
- Given I have uploaded a resume
- When the analysis completes
- Then display a score from 0-100 prominently on the dashboard
- And display a label: "ATS Compatibility Score"
- And show last updated timestamp

**Score Breakdown:**
- Given I am viewing my score
- When I tap on the score or "View Details"
- Then display a breakdown showing: keyword match percentage (0-100%), format compatibility (0-100%), structure score (0-100%), content length score (0-100%), and readability score (0-100%)

**Color Coding:**
- Given I am viewing my score
- When score is 80-100
- Then display score in green (#16A34A) with label "Excellent - Ready to Apply"

- Given I am viewing my score
- When score is 60-79
- Then display score in amber (#F59E0B) with label "Good - Some Improvements Recommended"

- Given I am viewing my score
- When score is below 60
- Then display score in red (#DC2626) with label "Needs Work - Major Improvements Needed"

**Trend Indicator:**
- Given I have multiple resume versions
- When I view the current score
- Then show trend arrow (up/down/stable) compared to previous version

**Empty State:**
- Given I view the score screen without uploading
- Then display prompt card: "Upload your resume to see your score"
- And show a prominent upload button

### Edge Cases

- Score exactly at boundary (60, 80) → Default to lower category to be conservative
- User uploads resume but analysis fails → Show error with retry option
- Very short resume (<100 words) → Calculate score but warn about limited content

### Technical Considerations

- ATS score algorithm should simulate common ATS systems (Taleo, Greenhouse, Lever)
- Store score with version history for trend tracking
- Score calculation should complete within 3 seconds of parsing completion
- Breakdown scores should be individually stored for detailed comparison

### Design Notes

- Score displayed in large circular gauge (48px font)
- Breakdown section uses expandable cards
- Each breakdown item shows both score and brief explanation
- Use subtle animation when score first appears

---

## Story 1.3: View Identified Issues

**As a** job seeker  
**I want to** see specific issues with my resume  
**So that** I know exactly what to fix

### Acceptance Criteria

**Issue List:**
- Given I have uploaded a resume
- When I view the issues section
- Then display a list of issues grouped by severity: Critical (red - likely to cause ATS rejection), Warning (amber - may impact ATS performance), and Suggestion (blue - improvements to strengthen resume)

**Issue Details:**
- Given I am viewing an issue
- When I tap on the issue to expand
- Then display: issue title (e.g., "Missing Keywords"), detailed description, specific location in resume (e.g., "Skills section, line 3"), and one or more suggested fixes

**Issue Count:**
- Given I am viewing issues
- Then show count badge next to each severity level
- And show total issues count in header
- And display "X issues found" summary

**No Issues State:**
- Given I have uploaded a resume
- When no issues are found
- Then display: "Your resume looks great! No critical issues found."
- And show a checkmark icon in green
- And display a "Share your success" option

**Sorting:**
- Given I am viewing issues
- When I tap "Sort by"
- Then allow sorting by: severity (Critical first), impact (largest score improvement first), or location (section order)

**Dismiss/Track:**
- Given I view an issue
- When I dismiss it
- Then mark as "Acknowledged" rather than removing
- And allow filter to show/hide dismissed issues

### Edge Cases

- More than 20 issues → Paginate with 10 per page
- Very long issue descriptions → Truncate with "Show more" option
- Same issue appears in multiple sections → Show all locations in one issue entry

### Technical Considerations

- Issue detection should use both rule-based and ML-based approaches
- Store dismissed issues for future analysis
- Provide specific line/character references when possible
- Prioritize issues by ATS impact weight

### Design Notes

- Issues displayed as cards with severity indicator strip on left
- Expand/collapse animation for issue details
- Each issue shows potential score impact (e.g., "+5 points")
- Use icons for issue categories (key icon for keywords)

---

## Story 1.4: Smart Suggestions Engine

**As a** job seeker  
**I want to** receive AI-powered suggestions to improve my resume  
**So that** I can make targeted improvements

### Acceptance Criteria

**Suggestion Generation:**
- Given I have uploaded a resume
- When viewing suggestions
- Then display at least 5 actionable suggestions
- And each suggestion should be specific to content in the resume

**Suggestion Categories:**
- Given I am viewing suggestions
- Then organize them into categories: Keywords (missing or weak), Quantification (adding numbers), Action Verbs (upgrading weak verbs), Structure (section organization), Formatting (length, spacing), Content (clarity, relevance)

**Priority Ordering:**
- Given I am viewing suggestions
- When sorted by priority
- Then display highest impact suggestions first
- And show estimated score improvement for each suggestion

**Suggestion Details:**
- Given I am viewing a suggestion
- Then display: title, detailed explanation, current state vs recommended state, and example of improvement

**Apply/Dismiss:**
- Given I view a suggestion
- When I tap "Apply"
- Then preview the change
- And apply to resume draft
- And update score to reflect change

- Given I view a suggestion
- When I tap "Dismiss"
- Then remove from active suggestions
- And allow undo within 5 seconds

**Auto-Apply:**
- Given I enable auto-apply
- When suggestions are generated
- Then apply high-confidence suggestions automatically
- And show me what was applied

### Edge Cases

- Suggestion conflicts with another → Show conflict resolution dialog
- User manually edits content matching suggestion → Mark suggestion as resolved
- Suggestion requires external data (market salaries) → Show placeholder with "Update" option

### Technical Considerations

- Use fine-tuned language model for suggestion generation
- Confidence score should be displayed (0-100%)
- Store user acceptance/dismissal rates for suggestion quality tracking
- Apply suggestions as reversible edits in version history

### Design Notes

- Suggestions displayed as horizontal cards with swipe actions
- "Apply" shows preview before confirmation
- Use checkmark animation on successful apply
- Group suggestions by category with expandable sections

---

# Epic 2: Living Resume (Achievement Capture)

## Story 2.1: Capture Achievement

**As a** job seeker  
**I want to** quickly log a career achievement  
**So that** I can build a repository of accomplishments for my resume

### Acceptance Criteria

**Quick Capture Flow:**
- Given I am on the app home screen or achievements section
- When I tap "Add Achievement" or floating action button
- Then display a simple input form with: text area for description (required, max 500 characters), date picker (defaults to today), category dropdown (Leadership, Technical, Communication, Results, Problem Solving - optional)

**Text Input:**
- Given I am in the capture form
- When I type my achievement description
- Then show character count (X/500)
- And provide basic formatting hints (e.g., "Start with action verb")

**Placeholder Suggestions:**
- Given I am in the capture form
- When I tap inside the text area
- Then show optional placeholder examples: "Led a team of...", "Increased revenue by...", "Built a system that..."

**AI Scoring (Automatic):**
- Given I have entered an achievement
- When I tap "Save" or "Add"
- Then process through AI scoring engine
- And display loading state for up to 3 seconds
- Then display: impact score (1-10) with label, suggested category, suggested resume section placement, one improvement suggestion (if applicable)

**Duplicate Detection:**
- Given I am entering an achievement
- When the content is more than 80% similar to existing achievements
- Then display warning toast: "Similar achievement exists. Combine or keep separate?"
- And show option to view existing or continue

**Minimum Input:**
- Given I am in the capture form
- When I submit with empty text
- Then display error: "Please describe your achievement"
- And highlight the text area in red

### Edge Cases

- User captures achievement while offline → Queue locally, sync when online
- Very long achievement (500+ chars) → Auto-suggest truncation with "Show full" option
- User taps save multiple times → Debounce to prevent duplicate submissions

### Technical Considerations

- Store achievements in local database with cloud sync for premium users
- AI scoring should use a separate lightweight model for fast response
- Implement optimistic UI updates
- Track capture timestamp for analytics

### Design Notes

- Full-screen modal for mobile, side panel for desktop
- Large text area with comfortable padding
- Show scoring animation (counting up) after submission
- Use bottom sheet on mobile for completion feedback

---

## Story 2.2: View Achievement Repository

**As a** job seeker  
**I want to** view all my captured achievements  
**So that** I can review and manage my career highlights

### Acceptance Criteria

**Achievement List:**
- Given I have captured achievements
- When I navigate to the Achievements section
- Then display all achievements sorted by date (newest first by default)
- And show for each achievement: date (formatted as "Jan 15, 2024" or "3 months ago"), description preview (first 50 characters with ellipsis), impact score badge (color-coded), category tag

**Empty State:**
- Given I have no achievements
- When I view the achievements section
- Then display: illustration or icon, message "No achievements yet", CTA button "Add your first achievement"

**Filtering:**
- Given I am viewing achievements
- When I apply a filter (by category)
- Then update the list to show only matching achievements
- And show active filter indicator

- Given I am viewing achievements
- When I apply a date range filter
- Then show achievements within selected range

**Search:**
- Given I am viewing achievements
- When I tap search icon and enter keyword
- Then filter achievements containing that keyword in description
- And highlight matching terms

**Edit Achievement:**
- Given I am viewing an achievement
- When I tap on it to view details
- Then display full achievement with all fields
- And show "Edit" button
- When editing, allow modification of description, date, category
- And re-run AI scoring on save

**Delete Achievement:**
- Given I am viewing an achievement
- When I tap delete or swipe left
- Then show confirmation: "Delete this achievement? This cannot be undone."
- And on confirm, remove from repository with undo option for 5 seconds

**Bulk Actions:**
- Given I am in the achievements list
- When I select multiple achievements
- Then allow bulk delete or bulk categorize

### Edge Cases

- More than 50 achievements → Paginate with infinite scroll
- Search with no results → Show "No achievements match your search" with clear option

### Technical Considerations

- Use efficient pagination (20 items per page)
- Cache filtered results for performance
- Implement soft delete with undo capability
- Sync achievements to cloud when online

### Design Notes

- List uses card layout with subtle shadow
- Swipe actions visible on mobile (swipe right to edit, left to delete)
- Pull-to-refresh gesture
- Floating action button for quick add

---

## Story 2.3: AI Achievement Scoring

**As a** job seeker  
**I want to** have my achievements scored by AI  
**So that** I understand their impact and how to position them

### Acceptance Criteria

**Scoring Dimensions:**
- Given I submit an achievement for scoring
- When AI analyzes it
- Then generate scores for: Impact magnitude (1-10) - revenue, efficiency, scale, Action verb strength (1-10), Quantification clarity (1-10), Skills relevance (1-10), Overall impact score (weighted average)

**Score Display:**
- Given scoring is complete
- When I view the achievement
- Then display: large overall score (1-10), breakdown of each dimension with individual scores, score explanation (what makes it strong, what to improve)

**Category Assignment:**
- Given I submit an achievement for scoring
- When AI analyzes it
- Then assign a primary category: Leadership (team management, mentoring), Technical Skills (implementation, tools), Communication (collaboration, presentations), Results & Impact (revenue, metrics), Problem Solving (challenges, innovation)

**Placement Suggestion:**
- Given I submit an achievement for scoring
- When AI analyzes it
- Then suggest optimal resume section: Work Experience (for job-related), Projects (for project-based), Skills (for skill demonstrations), Summary (for headline items)

**Score Color Coding:**
- Given I view a scored achievement
- When overall score is 8-10
- Then display in green: "Strong achievement"

- Given I view a scored achievement
- When overall score is 5-7
- Then display in amber: "Good - can be strengthened"

- Given I view a scored achievement
- When overall score is 1-4
- Then display in red: "Needs improvement - see suggestions"

### Edge Cases

- Scoring service unavailable → Show cached score if available, or "Score unavailable" with retry
- Achievement in non-English → Process with available language support or show "Limited scoring for non-English"
- Very short achievement (<20 chars) → Warn that scoring may be less accurate

### Technical Considerations

- Use pre-trained model fine-tuned on resume achievement data
- Target less than 3 seconds for scoring response
- Cache scores to avoid re-scoring
- Store scoring inputs and outputs for model improvement

### Design Notes

- Score displayed as circular badge with number
- Score breakdown uses horizontal progress bars
- "Why this score?" expands to show explanation
- Suggestions appear below score as actionable items

---

## Story 2.4: Auto-Generate Resume from Achievements

**As a** job seeker  
**I want to** have my captured achievements automatically populate my resume  
**So that** I have an always-updated resume ready to use

### Acceptance Criteria

**Auto-Population:**
- Given I have captured achievements
- When I view my resume draft
- Then display all achievements organized by: resume section (Work Experience, Projects, Skills), reverse chronological order (within sections), with AI-suggested phrasing (refined from raw input)

**Resume Structure:**
- Given I am viewing the auto-generated resume
- Then display sections in standard resume order: Header (name, contact - user can edit), Professional Summary (auto-generated from top-scoring achievements), Work Experience (achievements mapped to roles), Projects (achievements categorized as projects), Skills (keywords extracted from achievements), Education (user can add manually)

**Editing:**
- Given I am viewing the auto-generated resume
- When I want to edit any section
- Then allow direct editing of text
- And changes persist when saved

**Reordering:**
- Given I am viewing achievements in resume
- When I drag to reorder within a section
- Then update the resume order
- And preserve order in achievement repository

**Manual Additions:**
- Given I am viewing the auto-generated resume
- When I want to add content not from achievements
- Then allow adding custom entries to any section
- And distinguish between AI-generated and manual entries

**Resume Completeness Indicator:**
- Given I am viewing my resume
- Then show a progress indicator: "X% Complete", missing sections highlighted, suggestions for improving completeness

### Edge Cases

- No achievements captured → Show empty resume template with placeholder text
- All achievements belong to one category → Warn user about potential resume imbalance
- Duplicate content detected → Highlight duplicates and offer to merge

### Technical Considerations

- Use GPT or similar for phrase refinement
- Store original achievement alongside refined version
- Track which achievements are mapped to which resume section
- Export preserves formatting across formats

### Design Notes

- Use standard resume paper proportions
- WYSIWYG editor with real-time preview
- Toggle between edit mode and preview mode
- Use standard font (Inter, Arial) for universal compatibility

---

# Epic 3: Job Match Scoring

## Story 3.1: Input Job Description

**As a** job seeker  
**I want to** paste a job description  
**So that** I can see how well my resume matches the role

### Acceptance Criteria

**Input Methods:**
- Given I am on the job match screen
- When I want to input a job
- Then allow: paste text directly into text area, upload job description file (PDF, DOCX, TXT), enter job posting URL (if supported)

**Manual Input:**
- Given I am using paste input
- When I paste job description text
- Then show character count
- And allow submission with minimum 100 characters

**File Upload:**
- Given I upload a job description file
- Then accept same formats as resume upload
- And parse using same extraction methods

**URL Input:**
- Given I enter a job posting URL
- When I tap "Fetch"
- Then attempt to fetch and parse the page
- And display loading state
- Then show extracted job description for review

**Validation:**
- Given I paste a job description
- When text is empty or too short (less than 100 characters)
- Then display error: "Job description too short to analyze. Please add at least 100 characters."

- Given I enter a URL
- When the URL is invalid
- Then display error: "Please enter a valid URL"

- Given I enter a URL
- When the page cannot be fetched
- Then display error: "Could not fetch job posting. Please paste the description manually."

### Edge Cases

- Job posting behind login → Prompt for manual paste
- Non-English job posting → Support with available language models
- Very long job posting (10,000+ chars) → Show warning about potential processing time

### Technical Considerations

- Use web scraping service for URL fetch (with proper headers)
- Implement rate limiting for URL fetching
- Cache parsed job descriptions for future reference
- Store job description with match results

### Design Notes

- Input area should be prominent with clear instructions
- Use tabs or segmented control for input method selection
- Show loading spinner during URL fetch
- Display "Analyzing..." state during processing

---

## Story 3.2: View Match Score

**As a** job seeker  
**I want to** see how well my resume matches a job  
**So that** I know which applications to prioritize

### Acceptance Criteria

**Match Score Display:**
- Given I have a resume and job description
- When analysis completes
- Then display match percentage (0-100%)
- And display prominently (e.g., "78% Match")

**Match Breakdown:**
- Given I am viewing match details
- When I expand the analysis
- Then show: Skills match (which required skills I have), Experience match (years/level alignment), Keyword match (common terms found), Format match (resume structure compatibility)

**Gap Analysis:**
- Given I am viewing match details
- When there are gaps
- Then display: Missing skills (red), Missing keywords (red), Suggested additions to my resume, Each gap item linked to relevant suggestion

**Match Categories:**
- Given I have a match score
- When score is 80-100%
- Then display "Excellent Match - Strong Candidate"

- Given I have a match score
- When score is 60-79%
- Then display "Good Match - Some Gaps"

- Given I have a match score
- When score is below 60%
- Then display "Partial Match - Key Gaps to Address"

**No Resume State:**
- Given I attempt job match without a resume
- Then prompt: "Upload your resume first to see your match score"
- And provide direct link to upload

**Save Job Match:**
- Given I complete a job match
- When I tap "Save"
- Then add to saved job matches
- And allow comparing multiple job matches

### Edge Cases

- Multiple similar jobs → Allow saving job description to compare matches
- Job description changes → Re-analyze on demand
- Job match calculated with stale resume → Warn "Resume updated since last analysis" if relevant

### Technical Considerations

- Store job descriptions with user account
- Limit saved jobs to prevent abuse (50 jobs)
- Re-analyze on resume update if user requests

### Design Notes

- Match percentage in large circular gauge
- Breakdown in expandable accordion sections
- Gaps displayed as checklist with status indicators
- "View in Resume" link for each gap item

---

# Epic 4: Export & Versioning

## Story 4.1: Export Resume

**As a** job seeker  
**I want to** export my resume in different formats  
**So that** I can submit it to job applications

### Acceptance Criteria

**Export Format Selection:**
- Given I have a resume ready
- When I tap Export
- Then offer format options: PDF (ATS-Optimized) - clean simple formatting, PDF (Human-Readable) - visual design, Word Document (.docx), Plain Text (for application forms), Markdown (for ATS systems)

**Export Generation:**
- Given I select an export format
- When I confirm export
- Then generate file within 5 seconds
- And display download-ready file

**Download:**
- Given I confirm export
- Then trigger browser download
- Or show share sheet for mobile

**Filename:**
- Given I export a resume
- Then default filename: "Resume_[Name]_[Date].pdf"
- When editing filename, allow custom input
- And validate: no special characters, max 50 chars

**Email/Share:**
- Given I have exported
- When I tap share icon
- Then show system share sheet
- And offer options: Email, Message, Copy link, etc.

**ATS Optimization on Export:**
- Given I export to PDF (ATS-Optimized)
- When generating
- Then ensure: no images or graphics, standard fonts (Arial, Times New Roman, Calibri), no tables or columns (or flatten to text), proper encoding, clean margins and spacing

### Edge Cases

- Export fails → Show error with retry option
- Very large resume → Warn about potential parsing issues in some ATS
- Resume has special characters → Ensure UTF-8 encoding for all formats

### Technical Considerations

- Use PDFKit or similar for PDF generation
- Use docx library for Word document generation
- Store export history for re-download
- Apply ATS optimization rules as part of generation

### Design Notes

- Show format options as cards or segmented control
- Display file size estimate before generation
- Show success state with preview thumbnail
- Recent exports in history for quick re-download

---

## Story 4.2: Version History

**As a** job seeker  
**I want to** see my resume version history  
**So that** I can track changes over time and restore if needed

### Acceptance Criteria

**Version List:**
- Given I have made resume changes
- When I view version history
- Then show list of versions with: date and time, key changes (e.g., "Added 3 achievements"), score at that point, version number

**Create Version:**
- Given I make changes to resume
- When changes are significant
- Then auto-create new version
- Or prompt user to name version

**View Version:**
- Given I am in version history
- When I select a version
- Then display full resume preview
- And show comparison with current version

**Restore:**
- Given I am viewing a version
- When I tap "Restore"
- Then show confirmation: "Restore this version? Current changes will be saved as a new version."
- On confirm, restore to selected version
- And create new version from restore

**Compare:**
- Given I am in version history
- When I select two versions to compare
- Then show side-by-side diff
- And highlight: Additions (green), Removals (red), Modifications (yellow)

**Version Limit:**
- Given I have more than 10 versions
- When I access version history
- Then show most recent 10
- And offer option to view or delete older versions

### Edge Cases

- No changes made → Do not create version
- User manually creates version → Allow custom name
- Version data corrupted → Show "Unable to restore" and offer other versions

### Technical Considerations

- Store full resume content per version (not deltas for simplicity)
- Limit to 10 versions to manage storage
- Auto-name versions with change summary
- Allow manual naming override

### Design Notes

- Timeline-style list with version cards
- Use diff view with standard color coding
- Restore button prominent on version preview
- Swipe to delete older versions

---

# Epic 5: Onboarding & Setup

## Story 5.1: Initial Resume Upload

**As a** new user  
**I want to** upload my current resume on first use  
**So that** I can get immediate value from the app

### Acceptance Criteria

**First Launch:**
- Given I open the app for the first time
- When the app loads
- Then display welcome screen with: app logo and name, brief tagline "Optimize your resume. Land your dream job.", "Get Started" button

**Welcome Flow:**
- Given I am a new user
- When I tap "Get Started"
- Then show 3 screens maximum: Value proposition "AI-powered resume optimization", Value proposition "Track achievements as they happen", Value proposition "Get past ATS filters"

**Upload Prompt:**
- Given I complete welcome flow
- When I reach the home screen
- Then display prominent upload card: "Upload your resume to get started", large upload button, drag-and-drop zone for desktop

**Skip Option:**
- Given I am in onboarding
- When I want to skip upload
- Then allow skip with "Maybe later" option
- And redirect to empty home with persistent prompt

**Quick Win:**
- Given I upload a resume
- When analysis completes (within 5 seconds)
- Then immediately show: ATS score (prominently), top 3 critical issues, top 3 suggestions, all without additional taps

### Edge Cases

- User closes app before uploading → Show prompt on next launch
- User skips multiple times → Show "Upload your resume to unlock full features" after 3 skips

### Technical Considerations

- Onboarding state stored in user preferences
- Track completion in analytics
- Support deep linking to resume upload from marketing

### Design Notes

- Use clean, minimal onboarding screens
- Large, easy-to-tap buttons
- Progress indicator for multi-screen welcome
- Animate from onboarding to home screen

---

## Story 5.2: Set Career Preferences

**As a** job seeker  
**I want to** set my career preferences  
**So that** suggestions and job matches are relevant to my goals

### Acceptance Criteria

**Preference Categories:**
- Given I am setting preferences
- When prompted
- Then allow setting: target job titles (add multiple: e.g., "Product Manager"), target industries (select from: Tech, Finance, Healthcare, Retail), experience level (Entry, Mid, Senior, Lead, Executive), work location preference (Remote, Hybrid, Onsite), salary range (optional)

**Required Fields:**
- Given I am setting preferences
- Then mark only "Target job titles" as required
- All others optional

**Optional Skip:**
- Given I am setting preferences
- When I want to skip
- Then allow skip without blocking access
- And prompt again after 7 days

**Update Preferences:**
- Given I have set preferences
- When I want to change
- Then allow updates from Settings
- And reflect in future suggestions immediately

**Preference Impact:**
- Given I set target job titles
- When suggestions are generated
- Then prioritize keywords and skills relevant to those titles

- Given I set experience level
- When ATS score is calculated
- Then use appropriate benchmarks for that level

- Given I set location preference
- When job matching
- Then prioritize remote/hybrid jobs for remote preference

### Edge Cases

- User selects conflicting preferences → Show warning but allow
- No target jobs set → Show "Add target roles for personalized suggestions" in suggestions
- Preferences change after resume is analyzed → Offer to re-analyze

### Technical Considerations

- Store preferences in user profile
- Update suggestion engine when preferences change
- Anonymize preference data for aggregate insights

### Design Notes

- Use chip/tag input for job titles
- Use dropdown or picker for single-select fields
- Use multi-select for industries
- Show progress indicator for completion
- Allow editing in-line without navigating away

---

# Technical Considerations Summary

## Performance Targets

| Metric | Target |
|--------|--------|
| App launch to interactive | Less than 2 seconds |
| Resume upload to score display | Less than 5 seconds |
| Achievement save to score | Less than 3 seconds |
| Job match analysis | Less than 10 seconds |
| Export generation | Less than 5 seconds |

## Security and Privacy

- All user data encrypted at rest (AES-256)
- No data shared with third parties
- User can delete all data on request
- Resume files stored temporarily, cleaned after processing
- HTTPS for all API communications

## Supported File Formats

- PDF (all versions)
- DOCX, DOC (Word 2007 and later)
- TXT, RTF
- Image PDFs (with OCR processing)

## Storage

- Local storage for free tier
- Cloud sync for premium tier
- Maximum file size: 5MB
- Version history: 10 versions maximum

---

# Design Notes Summary

## Color System

| Purpose | Color Code | Usage |
|---------|------------|-------|
| Primary | #2563EB | Buttons, links, highlights |
| Success | #16A34A | High scores, positive feedback |
| Warning | #F59E0B | Medium scores, warnings |
| Error | #DC2626 | Low scores, errors |
| Background | #F8FAFC | Main background |
| Surface | #FFFFFF | Cards, inputs |
| Text Primary | #1E293B | Main text |
| Text Secondary | #64748B | Secondary text |

## Typography

- Headings: Inter Bold, 24px/20px/16px
- Body: Inter Regular, 14px
- Score Display: Inter Bold, 48px
- Monospace: For technical terms

## Layout Principles

- Mobile-first design
- Bottom navigation: Home, Resume, Achievements, Settings
- 16px standard padding
- 44px minimum touch targets
- Cards with 8px border radius

## Accessibility

- 4.5:1 minimum contrast ratio
- 44x44px minimum touch targets
- Screen reader compatible
- Support 200% text scaling

---

*User Stories for HumbleBrag.so - Version 1.0*
*All stories follow: User Story format with As a/I want to/So that, Acceptance Criteria with Given/When/Then, Edge Cases, Technical Considerations, Design Notes*