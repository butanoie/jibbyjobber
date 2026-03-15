# Jibby Jobber

An AI-powered job search toolkit that runs inside Claude. Paste a job posting, get a match analysis, research the company, generate a tailored cover letter, and track everything in one place.

I vibe-coded this in a few hours for my own personal use. There's much improvement that can be done around automating the entire experience using Claude API, but that would be some additional costs that I am not willing to incur at the moment.

## What it does

Jibby Jobber is a single-file React application designed to run as a Claude artifact. It uses your professional profile to power every step of the job search process:

**5-Step Workflow**

1. **Analyze** — Paste a job posting. Claude scores your fit, identifies strengths and gaps, and extracts job details.
2. **Research** — Generates a deep research prompt about the company. Copy it into a new Claude conversation with web search enabled, then paste the results back.
3. **Deep Fit** — Synthesizes your initial analysis with the company research to produce refined scoring, company-informed strengths/gaps, resume suggestions, and interview prep.
4. **Cover Letter** — Selects the best template from your library and generates a tailored cover letter using your profile, the job posting, research, and deep analysis.
5. **Saved Jobs** — Track all your applications with status, timestamps, and a mini progress stepper showing which steps are complete.

**Additional Features**

- **Job Search** — Generate pre-built search URLs across LinkedIn, Indeed, Glassdoor, Welcome to the Jungle, WeWorkRemotely, and a11yjobs based on your target roles and filters.
- **Profile** — Fully editable profile with work experience, education, skills, clients, cover letter templates, and search defaults. All AI prompts pull from your profile data dynamically.
- **Export / Import** — Back up your entire profile and tracked jobs as a single JSON file. Import to restore or share.
- **Token Usage Tracking** — Tracks API calls, input/output tokens, and estimated cost (Sonnet 4 pricing) per session. Visible in the ⚙️ settings menu.
- **First-Run Setup** — Clean onboarding for new users with prerequisite indicators.

## Quick Start

1. Open [Claude](https://claude.ai) (requires Claude Pro or Max plan for artifacts)
2. Start a new conversation
3. Copy the contents of `jibbyjobber.jsx` and paste it as a message
4. Claude will render it as an interactive artifact
5. Click **👤 Profile** to set up your information, or **📤 Import Backup** to load existing data

### Using the sample data

A [`sample-backup.json`](docs/sample-backup.json) file is included with fictional profile data so you can try the app without entering your own information first. Click the **📤 Import Backup** button and select the file.

## How it works

### Architecture

Jibby Jobber is a single `.jsx` file (~3,400 lines) that runs entirely within Claude's artifact sandbox. No build step, no dependencies beyond what the sandbox provides (React, hooks).

```
┌─────────────────────────────────────────────────┐
│  Claude Artifact Sandbox                         │
│                                                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────────┐  │
│  │ Profile   │  │ Workflow  │  │ Saved Jobs   │  │
│  │ Editor    │  │ Wizard    │  │ Tracker      │  │
│  └─────┬────┘  └─────┬────┘  └──────┬───────┘  │
│        │              │              │           │
│        ▼              ▼              ▼           │
│  ┌──────────────────────────────────────────┐   │
│  │        Shared State (lifted to App)       │   │
│  └─────────────────┬────────────────────────┘   │
│                    │                             │
│        ┌───────────┼───────────┐                │
│        ▼           ▼           ▼                │
│  window.storage   Anthropic   Job Board         │
│  (persistence)    API (AI)    URLs (search)     │
└─────────────────────────────────────────────────┘
```

### Key design decisions

- **Profile-driven prompts** — Every AI prompt is built dynamically from `profileHeader` state via `buildCandidateProfile()`. No hardcoded personal data in the codebase.
- **Wizard gating** — Each workflow step unlocks only when the prior step is complete. Prevents users from generating a cover letter without an analysis.
- **Storage abstraction** — Uses `window.storage` (Claude's persistent key-value store) with explicit writes on import/reset for reliability. Three keys: `profile-header`, `saved-jobs`, `app-state`.
- **Empty-state onboarding** — `DEFAULT_PROFILE_HEADER` is blank. First-run shows a setup prompt with prerequisite indicators (name, summary, experience, skills). Profile and Saved Jobs tabs are always accessible.
- **Export/Import portability** — Versioned JSON format (`{ version, exportedAt, profile, savedJobs }`). Backward-compatible with older job-only exports.
- **DRY component architecture** — Shared utilities (`EditableSection`, `CheckboxGroup`, `ItemControls`, `DateRangeFields`, `fmtDates`, `swapItems`) eliminate boilerplate across 8 profile sections.

### Storage schema

| Key | Contents |
|---|---|
| `profile-header` | Full profile: name, title, location, summary, experience, education, skills, clients, links, cover letter templates, search defaults |
| `saved-jobs` | Array of tracked jobs with postings, analyses, research, cover letters, timestamps, and per-step token usage |
| `app-state` | Current tab inputs and results (session continuity) |

### Profile fields used in AI prompts

| Field | Analyze | Research | Deep Fit | Cover Letter |
|---|---|---|---|---|
| Name | ✓ | ✓ | ✓ | ✓ |
| Job Title | ✓ | ✓ | ✓ | ✓ |
| Summary | ✓ | ✓ | ✓ | ✓ |
| Experience | ✓ | ✓ | ✓ | ✓ |
| Skills | ✓ | ✓ | ✓ | ✓ |
| Education | ✓ | ✓ | ✓ | ✓ |
| Clients | ✓ | ✓ | ✓ | ✓ |
| Location | ✓ | ✓ | ✓ | ✓ |
| Links (portfolio) | ✓ | ✓ | ✓ | ✓ |
| Cover Letter Templates | — | — | — | ✓ |
| Search Defaults | — | — | — | — |

## Feature Walkthrough

### First Run
When you open Jibby Jobber for the first time, you see a setup prompt with four prerequisite chips (Name, Summary, Experience, Skills). Fill these in through the Profile tab or import a backup to get started.

### Profile
Eight editable sections, each with an Edit/Save/Cancel pattern:
- **Search Defaults** — Target roles, work type, experience level, salary range, date posted. Pre-populates the Search tab.
- **Professional Summary** — Markdown-enabled text area.
- **Work Experience** — Multiple positions with company, role, date ranges, and description. Reorderable.
- **Education & Certifications** — Program, institution, date ranges. Reorderable.
- **Skills** — Tag list with duplicate detection and inline rename.
- **Clients** — Tag list for notable client names.
- **Cover Letter Templates** — Accordion editor with token highlighting (`[COMPANY NAME]`, `[JOB TITLE]`), insert-at-cursor buttons, and missing token warnings.

### Job Search
Set your target roles and filters (work type, experience level, salary range, date posted, keywords), then click individual job board buttons to open pre-built search URLs. Supports LinkedIn, Indeed, Glassdoor, Welcome to the Jungle, WeWorkRemotely, and a11yjobs.

### Workflow
Paste a job posting and work through the 4-step wizard. Results auto-attach to the active tracked job. The "Working on" banner shows which job you're building a case for.

### Saved Jobs
Track jobs with status (Interested, Applied, Interview, Offer, Passed, Rejected). Each job shows a mini progress stepper with timestamps. Expand any job to review its full analysis, research, and cover letter. Load a job to continue working on it.

### Settings
The ⚙️ menu provides Export All Data, Import Data, and Reset All Data (with type-to-confirm safety). After any AI-powered step, a Session Usage section appears showing cumulative API calls, input/output token counts, and estimated cost based on Sonnet 4 pricing ($3/M input, $15/M output). Usage resets on page reload.

## Requirements

- Claude Pro or Max plan (for artifact rendering and Anthropic API access)
- A modern browser

## Limitations

- AI features require Claude's artifact sandbox (the API calls have no key — auth is handled by the sandbox)
- Storage uses `window.storage` (Claude's persistent storage API), not `localStorage`
- Company research step requires manual copy/paste to a separate Claude conversation with web search
- File size is ~151KB which is near the artifact rendering limit

## License

MIT

## Credits

Built by [Sing Chan](https://portfolio.singchan.com) using Claude Code as an AI development partner.
