# Jibby Jobber — Architecture Overview

## Overview

Jibby Jobber is a single-file React application (~3,400 lines / 151KB) that runs inside Claude's artifact sandbox. It provides an AI-powered job search workflow: analyze postings, research companies, generate cover letters, and track applications. All AI prompts are built dynamically from the user's editable profile.

## System Context

```
┌──────────────┐     ┌──────────────────────────────────────────┐
│   User        │◄───►│  Claude Artifact Sandbox                  │
│   (Browser)   │     │                                          │
└──────────────┘     │  ┌────────────────────────────────────┐  │
                      │  │  Jibby Jobber (React SPA)           │  │
                      │  │                                      │  │
                      │  │  Profile ◄──► AI Prompts             │  │
                      │  │  Workflow Wizard (4 steps)           │  │
                      │  │  Job Tracker + Search Links          │  │
                      │  └──────┬──────────┬───────────────────┘  │
                      │         │          │                       │
                      │         ▼          ▼                       │
                      │  window.storage   Anthropic API            │
                      │  (3 keys)         (no key needed)          │
                      └──────────────────────────────────────────┘
                                           │
                      ┌────────────────────┼────────────────────┐
                      ▼                    ▼                    ▼
               LinkedIn Jobs        Indeed Jobs          4 other boards
               (external URLs)      (external URLs)      (external URLs)
```

## Component Hierarchy

```
JobSearchApp (root)
├── Header
│   ├── Search button
│   ├── Saved Jobs button (with count badge)
│   ├── Profile button
│   └── Settings dropdown (export/import/reset)
│
├── Wizard Stepper Nav (4 steps, gated)
│
├── Setup Prompt (shown when profile incomplete)
│
├── Workflow Panels (gated behind profile completion)
│   ├── AnalyzeTab
│   ├── ResearchTab
│   ├── CompleteAnalysisTab
│   └── CoverLetterTab
│
├── JobSearchTab
├── SavedJobsTab
└── ProfileTab
    ├── ProfileSearchDefaultsSection    (via EditableSection pattern)
    ├── ProfileSummarySection           (via EditableSection)
    ├── ProfileExperienceSection        (via EditableSection)
    ├── ProfileEducationSection         (via EditableSection)
    ├── ProfileTagListSection (Skills)  (custom edit state)
    ├── ProfileTagListSection (Clients) (custom edit state)
    └── ProfileTemplatesSection         (custom edit state)
```

## State Management

All application state is lifted to `JobSearchApp` and passed down as props. No context providers or external state libraries.

### State categories

| Category | Location | Persistence |
|---|---|---|
| Profile data | `profileHeader` state | `profile-header` storage key |
| Tracked jobs | `savedJobs` state | `saved-jobs` storage key |
| Tab inputs/results | Individual `useState` hooks | `app-state` storage key (debounced) |
| Active job index | `activeJobIdx` state | Included in `app-state` |
| Token usage | `tokenUsage` state `{ totalInput, totalOutput, calls }` | Session only (not persisted) |
| UI state (menus, tabs) | Component-local state | Not persisted |

### Storage lifecycle

```
App Mount
  └── useEffect: load from window.storage (3 parallel gets)
        ├── profile-header → setProfileHeader
        ├── saved-jobs → setSavedJobs
        └── app-state → restore tab inputs/results
        └── setStorageReady(true)

State Change
  ├── profileHeader → useEffect: immediate write to storage
  ├── savedJobs → useEffect: immediate write to storage
  └── tab state → useEffect: debounced (300ms) write to storage

Export → JSON.stringify({ version, exportedAt, profile, savedJobs })
Import → JSON.parse → setProfileHeader + setSavedJobs + explicit storage.set
Reset  → empty defaults → explicit storage.set with empty values
```

## Data Flow: AI Prompts

Every AI-powered step builds its prompt from `profileHeader` via the `buildCandidateProfile()` helper:

```
profileHeader (state)
  │
  ▼
buildCandidateProfile(profileHeader)
  │  Extracts: name, jobTitle, summary, experience (recent + previous),
  │  portfolio link, email, skills, education, clients, location
  │
  ▼
Prompt Template (per tab)
  │  Wraps candidate profile in XML tags
  │  Adds job posting, research, analysis context
  │  Specifies output format headers
  │
  ▼
askClaude(prompt, systemPrompt)
  │  POST to api.anthropic.com/v1/messages
  │  model: claude-sonnet-4-20250514
  │  Returns: { text, usage: { input_tokens, output_tokens } }
  │
  ▼
Token Usage Tracking
  │  onTokenUsage(usage) → cumulative totals in JobSearchApp state
  │  Displayed in ⚙️ menu: calls, input/output tokens, est. cost
  │
  ▼
Response Parsing
  │  getSection(raw, "HEADER") extracts text between headers
  │  Structured into result objects per tab
  │
  ▼
Tab State + Auto-attach to Active Job
```

## Shared Utilities (DRY Architecture)

Six shared components/functions eliminate boilerplate across profile sections:

| Utility | Purpose | Used by |
|---|---|---|
| `EditableSection` | Wraps a card with edit/save/cancel header, manages `editing` + `draft` state, syncs draft on prop change | Summary, Experience, Education |
| `CheckboxGroup` | Multi-select checkbox list with label | SearchDefaults (2x), JobSearchTab (2x) |
| `ItemControls` | Reorder (↑↓) and remove (✕) button group | Experience, Education |
| `DateRangeFields` | Start/end month+year field pair with MONTHS dropdown | Experience, Education |
| `fmtDates(item)` | Formats `{startMonth, startYear, endMonth, endYear}` into readable string | Experience, Education, buildCandidateProfile |
| `swapItems(arr, idx, dir)` | Immutable array reorder | Experience, Education, Templates |

## Wizard Gating Logic

```javascript
stepStatus = {}
allPriorDone = true

for each tab in [analyze, research, complete, letter]:
  if allPriorDone:
    status = stepCompleted[tab] ? "completed" : "unlocked"
    if not completed: allPriorDone = false
  else:
    status = "locked"

// Step 1 always unlocked
stepStatus["analyze"] = "unlocked"
```

Completion criteria:
- **Analyze**: `analyzeResult` is truthy
- **Research**: `researchResult` is truthy
- **Complete**: `completeResult` is truthy
- **Letter**: `clLetter` is truthy

## Job Search: URL Generation

The Search tab generates URLs by combining user filters with board-specific query parameter formats:

```
Target Role + Keywords + Experience Level
  │
  ▼
buildQuery(role) → query string
  │
  ▼
JOB_BOARDS[].buildUrl({ query, location, workType, datePosted, ... })
  │
  ├── LinkedIn:  f_WT params for work type, f_TPR for date
  ├── Indeed:    remotejob param, fromage for date
  ├── Glassdoor: combinedKeyword + locKeyword
  ├── WTTJ:     refinementList + aroundQuery
  ├── WWR:      term param
  └── a11yjobs: q param
```

## Profile Completeness Gate

The workflow tabs and wizard stepper are hidden until the profile meets minimum requirements:

```javascript
function isProfileComplete(p) {
  return !!(
    p.name?.trim() &&
    p.summary?.trim() &&
    p.experience?.length > 0 &&
    p.skills?.length > 0
  );
}
```

When incomplete, users see:
- A loading spinner while storage initializes
- A setup prompt card with prerequisite chips (green ✓ / red ✕)
- "Set Up Profile" and "Import Backup" action buttons
- Profile and Saved Jobs tabs remain accessible

## Token Usage Tracking

Each AI call (`askClaude`) returns a `usage` object from the Anthropic API containing `input_tokens` and `output_tokens`. The app tracks usage at two levels:

### Session-level (cumulative)

```
askClaude() → { text, usage }
                        │
                        ▼
              onTokenUsage(usage)
                        │
                        ▼
            setTokenUsage(prev => ({
              totalInput:  prev.totalInput  + usage.input_tokens,
              totalOutput: prev.totalOutput + usage.output_tokens,
              calls:       prev.calls + 1,
            }))
```

Displayed in the ⚙️ settings menu as:
- API calls (count)
- Input tokens (cumulative, formatted with locale separators)
- Output tokens (cumulative)
- Estimated cost: `(input * $3 + output * $15) / 1,000,000` based on Sonnet 4 pricing

Session usage resets on page reload (not persisted).

### Per-job (persistent)

Each AI-powered step stores its token usage alongside the timestamp on the saved job:

| Field | Stored on | Displayed in |
|---|---|---|
| `analysisUsage` | `savedJobs[].analysisUsage` | Tab header, Saved Jobs expanded view |
| `completeAnalysisUsage` | `savedJobs[].completeAnalysisUsage` | Tab header, Saved Jobs expanded view |
| `coverLetterUsage` | `savedJobs[].coverLetterUsage` | Tab header, Saved Jobs expanded view |

Per-job usage is persisted with the job data and survives page reloads. It is displayed inline as "(X,XXX tok)" next to the timestamp in both the active workflow tab headers and the Saved Jobs expanded section summaries. The `Timestamp` component accepts an optional `usage` prop to render this.

## Security and Privacy

- No API key stored or required (sandbox handles authentication)
- All data stays in the user's browser via `window.storage`
- Export files contain only what the user entered
- No analytics, no telemetry, no external data transmission
- Reset requires typing "reset" to prevent accidental data loss
