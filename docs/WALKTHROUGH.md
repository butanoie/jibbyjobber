# Jibby Jobber — Feature Walkthrough

A visual guide to every screen and feature in Jibby Jobber.

> **Note:** Screenshots should be captured at 1280px wide for consistency. Use the sample backup data for screenshots to avoid exposing personal information.

---

## 1. First Run — Setup Prompt

**What you see:** The app header with Search, Saved Jobs, Profile, and ⚙️ buttons. Below, a centered card with the message "Set up your profile to get started", four prerequisite chips (Name ✕, Summary ✕, Experience ✕, Skills ✕ — all red), and two action buttons: "Set Up Profile" and "Import Backup".

**Screenshot name:** `01-first-run.png`

**Key points:**
- The wizard stepper is hidden until the profile is complete
- Profile and Saved Jobs tabs are always accessible
- Import Backup button lets returning users restore from a backup file

---

## 2. Profile — Editing Experience

**What you see:** The Profile tab with all 8 sections. The Work Experience section is in edit mode, showing a position card with Company, Job Title, date range dropdowns, description textarea, and ↑↓✕ reorder/remove controls.

**Screenshot name:** `02-profile-experience-edit.png`

**Key points:**
- Edit/Save/Cancel pattern on every section
- Positions are reorderable with arrow buttons
- Date ranges use month dropdowns + year text input
- Descriptions support Markdown formatting

---

## 3. Profile — Search Defaults

**What you see:** The Search Defaults section at the top of the Profile tab, showing target roles as blue chips, Work Type and Experience Level as checkbox groups, and Salary Range and Date Posted as dropdowns.

**Screenshot name:** `03-profile-search-defaults.png`

**Key points:**
- These defaults pre-populate the Search tab
- Work Type and Experience Level support multiple selections
- Target Roles are managed as a tag list (add/remove)

---

## 4. Profile — Cover Letter Templates

**What you see:** The Cover Letter Templates section in edit mode, showing an accordion with a template expanded. The content textarea shows highlighted tokens ([COMPANY NAME] in blue), insert-at-cursor token buttons below, and a missing token warning.

**Screenshot name:** `04-profile-templates.png`

**Key points:**
- Token highlighting shows [COMPANY NAME] and [JOB TITLE] as blue badges
- Insert buttons add tokens at cursor position or replace selected text
- Missing token warnings appear automatically
- Multiple templates for different role types

---

## 5. Job Search Tab

**What you see:** The Search tab with Target Roles tag list, Location text field, Work Type and Experience Level checkbox groups, Salary Range and Date Posted dropdowns, and an Additional Keywords field. Below, one card per target role, each with 6 job board link buttons (LinkedIn, Indeed, Glassdoor, Welcome to the Jungle, WeWorkRemotely, a11yjobs). Active filter summary shown in each card header.

**Screenshot name:** `05-job-search.png`

**Key points:**
- Filters pre-populated from Profile's Search Defaults
- Each role generates its own set of board links
- Filter summary shows active filters at a glance
- Each button opens the respective job board in a new tab with the search pre-built

---

## 6. Workflow — Step 1: Initial Analysis

**What you see:** The wizard stepper showing step 1 (Analysis) as active, steps 2-4 as locked. Below, a textarea for pasting a job posting, Company and Job Title fields auto-extracted, and a "🔍 Analyze" button. After analysis: a match score badge (e.g. "82%"), job details, strengths (green bullets), and gaps (amber bullets).

**Screenshot name:** `06-analyze-result.png`

**Key points:**
- Paste any job posting text
- Claude extracts company, title, location, salary automatically
- Match score with color-coded badge (green >70, amber 40-70, red <40)
- Token usage displayed inline next to the timestamp (e.g. "Mar 14, 2:30 PM (4,521 tok)")
- "Save as New" creates a tracked job; results auto-attach if a job is already active

---

## 7. Workflow — Step 2: Company Research

**What you see:** Step 2 active in the wizard, showing a generated research prompt in a read-only textarea with a "📋 Copy Prompt" button. Below, a paste area for research results with "💾 Save Research" button.

**Screenshot name:** `07-research.png`

**Key points:**
- The research prompt is generated from your profile + the job posting
- Copy it into a new Claude conversation with web search enabled
- Paste the full results back and save
- Saved research shows in read-only mode with Edit button

---

## 8. Workflow — Step 3: Deep Fit Analysis

**What you see:** Step 3 active, showing a refined match score, company-informed strengths and gaps, resume suggestions, recommended template, talking points, and interview preparation. All in organized card sections.

**Screenshot name:** `08-deep-fit.png`

**Key points:**
- Synthesizes initial analysis + company research + your full profile
- Score may differ from initial analysis based on research findings
- Resume suggestions are specific to this company
- Interview prep includes predicted questions and suggested answers
- Token usage shown inline next to timestamp

---

## 9. Workflow — Step 4: Cover Letter

**What you see:** Step 4 active, showing prerequisite chips (all green), a template selector dropdown, optional notes field, and "✍️ Generate Cover Letter" button. After generation: the cover letter text with a copy button.

**Screenshot name:** `09-cover-letter.png`

**Key points:**
- Requires all 3 prior steps to be completed (shown as prerequisite chips)
- Template selected from your profile's cover letter library
- Optional notes field for special instructions
- Generated letter uses your profile, the posting, research, and deep analysis
- Token usage shown inline next to timestamp

---

## 10. Saved Jobs

**What you see:** The Saved Jobs tab showing a list of tracked jobs. Each job row has the company name, role title, score badge, status dropdown, and a mini wizard stepper with 4 labeled pills (Analysis → Research → Deep Fit → Letter). Green checkmarks for completed steps, relative timestamps below each pill.

**Screenshot name:** `10-saved-jobs.png`

**Key points:**
- Mini stepper shows progress at a glance
- Relative timestamps (today, 1d ago, Mar 14)
- Status dropdown: Interested, Applied, Interview, Offer, Passed, Rejected
- Click "Load" to resume working on any job
- Expand to see full analysis, research, and cover letter with per-step token usage displayed alongside timestamps

---

## 11. Settings — Data Management & Usage

**What you see:** The ⚙️ dropdown menu showing "Export All Data", "Import Data", and "Reset All Data" (in red). Below the data actions, a "Session Usage" section showing API calls count, input/output token counts in monospace, and an estimated cost figure. The Reset section can be expanded, showing a warning message, a text input with "reset" placeholder, and Confirm/Cancel buttons.

**Screenshot name:** `11-settings-menu.png`

**Key points:**
- Export downloads a JSON backup with profile + all tracked jobs
- Import restores from a backup file (supports old and new formats)
- Reset requires typing "reset" to confirm (prevents accidental data loss)
- Session Usage section appears after the first AI call
- Shows cumulative input/output tokens and estimated cost (Sonnet 4 pricing)
- Usage resets on page reload (not persisted)

---

## 12. Working On Banner

**What you see:** The wizard stepper with a "Working on: Senior Front-End Engineer at Notion (results will auto-attach)" banner above the active tab panel, with a ✕ Clear button.

**Screenshot name:** `12-working-on-banner.png`

**Key points:**
- Shows which tracked job will receive results
- Auto-attaches analysis, research, and cover letter to the active job
- Clear button disconnects without deleting the job

---

## Screenshot Capture Checklist

- [ ] 01 — First run setup prompt
- [ ] 02 — Profile with experience in edit mode
- [ ] 03 — Profile search defaults section
- [ ] 04 — Profile cover letter templates with token highlighting
- [ ] 05 — Job Search tab with filters and board links
- [ ] 06 — Analysis result with match score
- [ ] 07 — Research tab with prompt and paste area
- [ ] 08 — Deep fit analysis results
- [ ] 09 — Cover letter generation
- [ ] 10 — Saved jobs list with mini steppers
- [ ] 11 — Settings dropdown with token usage and reset confirmation
- [ ] 12 — Working on banner
