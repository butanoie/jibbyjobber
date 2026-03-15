import { useState, useCallback, useEffect, useRef } from "react";

// ─── Design Tokens ──────────────────────────────────────────────────────────
const T = {
  bg: "#0B0F14",
  surface: "#131921",
  surfaceHover: "#1A2332",
  elevated: "#1E2A3A",
  border: "#243044",
  borderActive: "#3B82F6",
  text: "#E8ECF1",
  textMuted: "#8899AA",
  textDim: "#5A6B7D",
  accent: "#3B82F6",
  accentHover: "#2563EB",
  accentSoft: "rgba(59,130,246,0.12)",
  green: "#10B981",
  greenSoft: "rgba(16,185,129,0.12)",
  amber: "#F59E0B",
  amberSoft: "rgba(245,158,11,0.12)",
  red: "#EF4444",
  redSoft: "rgba(239,68,68,0.12)",
  purple: "#8B5CF6",
  purpleSoft: "rgba(139,92,246,0.12)",
  font: "'DM Sans', sans-serif",
  mono: "'JetBrains Mono', 'Fira Code', monospace",
  radius: "8px",
  radiusLg: "12px",
};

// ─── Default Profile Header (editable in Profile tab) ──────────────────────
const LINK_TYPES = ["url", "email", "tel"];

const DEFAULT_PROFILE_HEADER = {
  name: "",
  jobTitle: "",
  location: "",
  summary: "",
  experience: [],
  skills: [],
  clients: [],
  education: [],
  coverLetterTemplates: [],
  links: [],
  searchDefaults: {
    targetRoles: [],
    workType: [],
    expLevel: [],
    salaryRange: "Any",
    datePosted: "Any time",
  },
};

/** Check if the profile has enough data to run analyses */
function isProfileComplete(p) {
  return !!(p.name?.trim() && p.summary?.trim() && p.experience?.length > 0 && p.skills?.length > 0);
}

// ─── Styles ─────────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=JetBrains+Mono:wght@400;500&display=swap');

  * { margin: 0; padding: 0; box-sizing: border-box; }

  body {
    font-family: ${T.font};
    background: ${T.bg};
    color: ${T.text};
    line-height: 1.6;
    -webkit-font-smoothing: antialiased;
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }

  .app { max-width: 1120px; margin: 0 auto; padding: 24px 20px 80px; }

  .header {
    display: flex; align-items: center; gap: 14px;
    margin-bottom: 32px; padding-bottom: 20px;
    border-bottom: 1px solid ${T.border};
  }
  .header-icon {
    width: 40px; height: 40px; border-radius: 10px;
    background: linear-gradient(135deg, ${T.accent}, #6366F1);
    display: flex; align-items: center; justify-content: center;
    font-size: 20px; flex-shrink: 0;
  }
  .header h1 {
    font-size: 22px; font-weight: 600; letter-spacing: -0.3px;
    color: ${T.text};
  }
  .header p { font-size: 13px; color: ${T.textMuted}; margin-top: 2px; }

  /* Wizard Steps */
  .tabs {
    display: flex; gap: 0; margin-bottom: 28px;
    padding: 0; overflow-x: auto; -webkit-overflow-scrolling: touch;
  }
  .step {
    display: flex; align-items: center; gap: 10px;
    padding: 12px 16px; font-size: 13px; font-weight: 500;
    color: ${T.textDim}; background: none; border: none;
    cursor: default; white-space: nowrap;
    font-family: ${T.font};
    transition: color 0.15s;
    position: relative; flex: 1;
  }
  .step.unlocked { cursor: pointer; color: ${T.textMuted}; }
  .step.unlocked:hover { color: ${T.text}; }
  .step.active { color: ${T.accent}; }
  .step.completed { color: ${T.green}; }
  .step:focus-visible {
    outline: 2px solid ${T.accent}; outline-offset: -2px;
    border-radius: 4px;
  }
  .step-number {
    width: 26px; height: 26px; border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-size: 12px; font-weight: 700; flex-shrink: 0;
    border: 2px solid ${T.border};
    color: ${T.textDim}; background: ${T.bg};
    transition: all 0.15s;
  }
  .step.unlocked .step-number { border-color: ${T.textMuted}; color: ${T.textMuted}; }
  .step.active .step-number { border-color: ${T.accent}; color: ${T.accent}; background: ${T.accentSoft}; }
  .step.completed .step-number { border-color: ${T.green}; color: white; background: ${T.green}; }
  .step-connector {
    position: absolute; top: 50%; right: 0;
    width: 20px; height: 2px; background: ${T.border};
    transform: translateX(50%);
  }
  .step.completed .step-connector { background: ${T.green}; }
  .step:last-child .step-connector { display: none; }
  @media (max-width: 600px) {
    .step { padding: 10px 8px; font-size: 12px; gap: 6px; }
    .step-label { display: none; }
    .step-number { width: 28px; height: 28px; font-size: 13px; }
    .step-connector { width: 10px; }
  }

  /* Card */
  .card {
    background: ${T.surface}; border: 1px solid ${T.border};
    border-radius: ${T.radiusLg}; padding: 24px;
    margin-bottom: 16px;
  }
  .card-header {
    font-size: 15px; font-weight: 600; margin-bottom: 16px;
    display: flex; align-items: center; gap: 10px;
  }
  .card-header .icon { font-size: 18px; }

  /* Form Elements */
  textarea, input[type="text"], select {
    width: 100%; padding: 12px 14px;
    background: ${T.elevated}; border: 1px solid ${T.border};
    border-radius: ${T.radius}; color: ${T.text};
    font-family: ${T.font}; font-size: 14px; line-height: 1.5;
    transition: border-color 0.15s;
    resize: vertical;
  }
  textarea:focus, input[type="text"]:focus, select:focus {
    outline: none; border-color: ${T.accentHover};
    box-shadow: 0 0 0 3px ${T.accentSoft};
  }
  textarea::placeholder, input::placeholder {
    color: ${T.textDim};
  }

  label {
    display: block; font-size: 13px; font-weight: 500;
    color: ${T.textMuted}; margin-bottom: 6px;
  }

  select {
    appearance: none; cursor: pointer;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238899AA' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 12px center;
    padding-right: 36px;
  }

  /* Buttons */
  .btn {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 10px 20px; border-radius: ${T.radius};
    font-family: ${T.font}; font-size: 13px; font-weight: 600;
    cursor: pointer; border: none;
    transition: background 0.15s, transform 0.1s;
  }
  .btn:active { transform: scale(0.98); }
  .btn:focus-visible {
    outline: 2px solid ${T.accent}; outline-offset: 2px;
  }
  .btn-primary {
    background: ${T.accent}; color: white;
  }
  .btn-primary:hover { background: ${T.accentHover}; }
  .btn-primary:disabled {
    opacity: 0.5; cursor: not-allowed; transform: none;
  }
  .btn-secondary {
    background: ${T.elevated}; color: ${T.text};
    border: 1px solid ${T.border};
  }
  .btn-secondary:hover { background: ${T.surfaceHover}; }
  .btn-sm { padding: 6px 14px; font-size: 12px; }
  .btn-ghost {
    background: none; color: ${T.textMuted}; border: 1px solid ${T.border};
  }
  .btn-ghost:hover { background: ${T.elevated}; color: ${T.text}; }

  /* Badge / Chip */
  .badge {
    display: inline-flex; align-items: center; gap: 4px;
    padding: 3px 10px; border-radius: 99px;
    font-size: 11px; font-weight: 600; letter-spacing: 0.02em;
  }
  .badge-green { background: ${T.greenSoft}; color: ${T.green}; }
  .badge-amber { background: ${T.amberSoft}; color: ${T.amber}; }
  .badge-red { background: ${T.redSoft}; color: ${T.red}; }
  .badge-blue { background: ${T.accentSoft}; color: ${T.accent}; }
  .badge-purple { background: ${T.purpleSoft}; color: ${T.purple}; }

  /* Match Score */
  .match-bar {
    height: 6px; border-radius: 3px; background: ${T.elevated};
    overflow: hidden; margin-top: 6px;
  }
  .match-fill {
    height: 100%; border-radius: 3px;
    transition: width 0.6s ease;
  }

  /* AI Output */
  .ai-output {
    background: ${T.elevated}; border: 1px solid ${T.border};
    border-radius: ${T.radius}; padding: 20px;
    font-size: 14px; line-height: 1.7;
    white-space: pre-wrap; word-wrap: break-word;
    max-height: 600px; overflow-y: auto;
  }
  .ai-output h3 {
    font-size: 14px; font-weight: 600; color: ${T.accent};
    margin: 16px 0 8px; text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .ai-output h3:first-child { margin-top: 0; }

  /* Loading */
  .loading {
    display: flex; align-items: center; gap: 12px;
    padding: 16px; color: ${T.textMuted}; font-size: 14px;
  }
  @keyframes pulse {
    0%, 100% { opacity: 0.4; }
    50% { opacity: 1; }
  }
  .loading-dot {
    width: 6px; height: 6px; border-radius: 50%;
    background: ${T.accent}; animation: pulse 1.4s infinite;
  }
  .loading-dot:nth-child(2) { animation-delay: 0.2s; }
  .loading-dot:nth-child(3) { animation-delay: 0.4s; }

  /* Saved Jobs Table */
  .jobs-list { display: flex; flex-direction: column; gap: 8px; }
  .job-row {
    display: grid; grid-template-columns: 1fr auto auto auto;
    gap: 12px; align-items: center;
    padding: 14px 16px; background: ${T.elevated};
    border: 1px solid ${T.border}; border-radius: ${T.radius};
    transition: border-color 0.15s;
  }
  .job-row:hover { border-color: ${T.borderActive}; }
  .job-title { font-size: 14px; font-weight: 500; }
  .job-company { font-size: 12px; color: ${T.textMuted}; margin-top: 2px; }
  .job-date { font-size: 11px; color: ${T.textDim}; white-space: nowrap; }

  /* Mini wizard stepper for saved job rows */
  .mini-stepper {
    display: flex; align-items: center; gap: 0;
  }
  .mini-step {
    display: flex; align-items: center; gap: 3px;
    padding: 2px 8px; border-radius: 99px;
    font-size: 10px; font-weight: 600; flex-shrink: 0;
    border: 1.5px solid ${T.border}; color: ${T.textDim}; background: ${T.bg};
    letter-spacing: 0.02em;
  }
  .mini-step.done { border-color: ${T.green}; color: ${T.green}; background: ${T.greenSoft}; }
  .mini-step.partial { border-color: ${T.amber}; color: ${T.amber}; background: ${T.amberSoft}; }
  .mini-connector {
    width: 8px; height: 1.5px; background: ${T.border}; flex-shrink: 0;
  }
  .mini-connector.done { background: ${T.green}; }

  /* Status select in saved jobs */
  .status-select {
    padding: 4px 28px 4px 10px; font-size: 11px;
    border-radius: 99px; font-weight: 600;
  }

  /* Sections */
  .section-row {
    display: grid; grid-template-columns: 1fr 1fr; gap: 16px;
    margin-bottom: 16px;
  }
  @media (max-width: 700px) {
    .section-row { grid-template-columns: 1fr; }
    .job-row { grid-template-columns: 1fr; gap: 8px; }
  }

  /* Cover letter output */
  .letter-output {
    background: ${T.bg}; border: 1px solid ${T.border};
    border-radius: ${T.radius}; padding: 24px;
    font-size: 14px; line-height: 1.8;
    white-space: pre-wrap; word-wrap: break-word;
    max-height: 500px; overflow-y: auto;
    font-family: 'Georgia', serif;
    color: ${T.text};
  }

  .field-group { margin-bottom: 16px; }
  .field-row { display: flex; gap: 12px; margin-bottom: 16px; }
  .field-row > * { flex: 1; }
  @media (max-width: 600px) { .field-row { flex-direction: column; } }

  .empty-state {
    text-align: center; padding: 60px 20px;
    color: ${T.textDim}; font-size: 14px;
  }
  .empty-state .icon { font-size: 40px; margin-bottom: 12px; opacity: 0.5; }

  .actions-bar {
    display: flex; gap: 8px; margin-top: 16px; flex-wrap: wrap;
  }

  .divider {
    height: 1px; background: ${T.border}; margin: 20px 0;
  }

  .sr-only {
    position: absolute; width: 1px; height: 1px;
    padding: 0; margin: -1px; overflow: hidden;
    clip: rect(0,0,0,0); white-space: nowrap; border: 0;
  }

  /* Markdown rendered content */
  .md-content { font-size: 13px; color: ${T.textMuted}; line-height: 1.7; }
  .md-content p { margin: 0 0 8px; }
  .md-content p:last-child { margin-bottom: 0; }
  .md-content strong { color: ${T.text}; font-weight: 600; }
  .md-content em { font-style: italic; }
  .md-content ul, .md-content ol { margin: 4px 0 8px 20px; padding: 0; }
  .md-content li { margin-bottom: 2px; }
  .md-content code { font-family: ${T.mono}; font-size: 12px; background: ${T.elevated}; padding: 1px 5px; border-radius: 3px; }
`;

// ─── Lightweight Markdown Renderer ───────────────────────────────────────────
/** Renders a subset of markdown: paragraphs, **bold**, *italic*, `code`, - bullet lists, 1. numbered lists */
function Markdown({ text }) {
  if (!text) return null;

  const renderInline = (str) => {
    const parts = [];
    let remaining = str;
    let key = 0;
    const inlineRegex = /(\*\*(.+?)\*\*|\*(.+?)\*|`(.+?)`)/g;
    let lastIdx = 0;
    let match;
    while ((match = inlineRegex.exec(remaining)) !== null) {
      if (match.index > lastIdx) {
        parts.push(remaining.slice(lastIdx, match.index));
      }
      if (match[2]) parts.push(<strong key={key++}>{match[2]}</strong>);
      else if (match[3]) parts.push(<em key={key++}>{match[3]}</em>);
      else if (match[4]) parts.push(<code key={key++}>{match[4]}</code>);
      lastIdx = match.index + match[0].length;
    }
    if (lastIdx < remaining.length) parts.push(remaining.slice(lastIdx));
    return parts.length ? parts : str;
  };

  const lines = text.split("\n");
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Bullet list
    if (/^[\s]*[-•*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^[\s]*[-•*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^[\s]*[-•*]\s+/, ""));
        i++;
      }
      blocks.push(
        <ul key={blocks.length}>
          {items.map((item, j) => <li key={j}>{renderInline(item)}</li>)}
        </ul>
      );
      continue;
    }

    // Numbered list
    if (/^[\s]*\d+[.)]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^[\s]*\d+[.)]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^[\s]*\d+[.)]\s+/, ""));
        i++;
      }
      blocks.push(
        <ol key={blocks.length}>
          {items.map((item, j) => <li key={j}>{renderInline(item)}</li>)}
        </ol>
      );
      continue;
    }

    // Empty line (paragraph break)
    if (line.trim() === "") {
      i++;
      continue;
    }

    // Paragraph: collect consecutive non-empty, non-list lines
    const paraLines = [];
    while (i < lines.length && lines[i].trim() !== "" && !/^[\s]*[-•*]\s+/.test(lines[i]) && !/^[\s]*\d+[.)]\s+/.test(lines[i])) {
      paraLines.push(lines[i]);
      i++;
    }
    blocks.push(<p key={blocks.length}>{renderInline(paraLines.join(" "))}</p>);
  }

  return <div className="md-content">{blocks}</div>;
}

// ─── Helper: Build candidate profile text from profileHeader ────────────────
function buildCandidateProfile(p) {
  const lines = [];

  // Identity
  if (p.name) lines.push(`Name: ${p.name}`);
  if (p.jobTitle) lines.push(`Professional title: ${p.jobTitle}`);
  lines.push("");

  if (p.summary) lines.push(p.summary);
  lines.push("");

  // Experience
  if (p.experience?.length) {
    // Most recent role first
    const recent = p.experience[0];
    if (recent) {
      lines.push(`Most recent role: ${recent.role} at ${recent.company} (${fmtDates(recent)})`);
      if (recent.description) {
        lines.push("Key achievements:");
        recent.description.split(/[.!]\s+/).filter(Boolean).slice(0, 5).forEach(s => {
          lines.push(`- ${s.trim().replace(/\.$/, "")}`);
        });
      }
      lines.push("");
    }
    // Previous roles summary
    const prev = p.experience.slice(1);
    if (prev.length) {
      const prevSummary = prev.map(j => `${j.role} at ${j.company}`).join(", ");
      lines.push(`Previous: ${prevSummary}`);
    }
  }

  // Portfolio and contact links
  const portfolioLink = p.links?.find(l => l.type === "url" && l.label?.toLowerCase().includes("portfolio"));
  if (portfolioLink) lines.push(`Portfolio: ${portfolioLink.value}`);
  const emailLink = p.links?.find(l => l.type === "email");
  if (emailLink) lines.push(`Email: ${emailLink.value}`);

  // Skills
  if (p.skills?.length) lines.push(`Skills: ${p.skills.join(", ")}`);

  // Education
  if (p.education?.length) {
    lines.push(`Education: ${p.education.map(e => `${e.program} (${e.institution})`).join(", ")}`);
  }

  // Clients
  if (p.clients?.length) {
    lines.push(`${p.clients.length}+ clients including: ${p.clients.slice(0, 15).join(", ")}`);
  }

  // Location
  if (p.location) lines.push(`Location: ${p.location}`);

  return lines.join("\n");
}

// ─── Helper: Call Claude API ────────────────────────────────────────────────
async function askClaude(prompt, systemPrompt) {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4096,
      system: systemPrompt || "You are an expert career advisor and job search assistant.",
      messages: [{ role: "user", content: prompt }],
    }),
  });
  const data = await response.json();
  if (data.error) throw new Error(data.error.message || "API error");
  const text = data.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("\n");
  const usage = data.usage || { input_tokens: 0, output_tokens: 0 };
  return { text, usage };
}

// ─── Helper: Robust clipboard copy with fallback ───────────────────────────
function copyToClipboard(text) {
  // Try modern API first
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).then(() => true).catch(() => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}

function fallbackCopy(text) {
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    textarea.style.top = "-9999px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch (e) {
    return false;
  }
}

/** Reusable copy button with built-in feedback state */
function CopyButton({ text, label = "📋 Copy to Clipboard", className = "btn btn-secondary btn-sm" }) {
  const [state, setState] = useState("idle"); // idle | copied | failed
  const handleCopy = useCallback(async () => {
    const ok = await copyToClipboard(text);
    setState(ok ? "copied" : "failed");
    setTimeout(() => setState("idle"), 2000);
  }, [text]);

  return (
    <button className={className} onClick={handleCopy} aria-live="polite">
      {state === "copied" ? "✓ Copied!" : state === "failed" ? "⚠ Select & copy manually" : label}
    </button>
  );
}

// ─── Components ─────────────────────────────────────────────────────────────

/** Displays a formatted timestamp inline */
function Timestamp({ iso, usage }) {
  if (!iso) return null;
  try {
    const label = new Date(iso).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
    const tokens = usage ? (usage.input_tokens || 0) + (usage.output_tokens || 0) : 0;
    return (
      <span style={{ fontSize: 11, fontWeight: 400, color: T.textDim, marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 6 }}>
        {label}
        {tokens > 0 && (
          <span style={{ fontSize: 10, color: T.textDim, fontFamily: T.mono, opacity: 0.7 }}>
            ({tokens.toLocaleString()} tok)
          </span>
        )}
      </span>
    );
  } catch { return null; }
}

function LoadingIndicator({ text = "Thinking..." }) {
  return (
    <div className="loading" role="status" aria-live="polite">
      <div style={{ display: "flex", gap: 4 }}>
        <div className="loading-dot" />
        <div className="loading-dot" />
        <div className="loading-dot" />
      </div>
      {text}
    </div>
  );
}

function MatchScore({ score }) {
  const color = score >= 75 ? T.green : score >= 50 ? T.amber : T.red;
  const label = score >= 75 ? "Strong" : score >= 50 ? "Moderate" : "Low";
  const cls = score >= 75 ? "badge-green" : score >= 50 ? "badge-amber" : "badge-red";
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span className={`badge ${cls}`}>{label} — {score}%</span>
      </div>
      <div className="match-bar" role="progressbar" aria-valuenow={score} aria-valuemin={0} aria-valuemax={100} aria-label={`Match score: ${score}%`}>
        <div className="match-fill" style={{ width: `${score}%`, background: color }} />
      </div>
    </div>
  );
}

// ─── Tab: Paste & Analyze ───────────────────────────────────────────────────
function AnalyzeTab({ onSaveJob, input, setInput, loading, setLoading, result, setResult, error, setError, activeJobIdx, onUpdateJob, company, setCompany, jobTitle, setJobTitle, timestamp, usage, profileHeader, onTokenUsage }) {

  const lastUsageRef = useRef(null);

  const analyze = useCallback(async () => {
    if (!input.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const prompt = `Analyze this job posting and return a structured assessment.

<job_posting>
${input}
</job_posting>

<candidate_profile>
${buildCandidateProfile(profileHeader)}
</candidate_profile>

Return your analysis in this exact format (use the headers exactly as shown):

### JOB DETAILS
Title: [extracted title]
Company: [extracted company]
Location: [extracted location]
Type: [remote/hybrid/onsite]
Salary: [if mentioned, otherwise "Not listed"]

### MATCH SCORE
[A number from 0-100 representing how well the candidate matches based on the job posting alone]

### STRENGTHS
[3-5 bullet points of strong matches between candidate and requirements, each on its own line starting with •]

### GAPS
[2-4 bullet points of gaps or areas where the candidate is weaker, each on its own line starting with •]`;

      const { text: raw, usage } = await askClaude(prompt);
      lastUsageRef.current = usage || null;
      onTokenUsage?.(usage);
      // Parse the structured response
      const getSection = (text, header) => {
        const pattern = new RegExp(`### ${header}\\n([\\s\\S]*?)(?=### |$)`);
        const m = text.match(pattern);
        return m ? m[1].trim() : "";
      };
      const details = getSection(raw, "JOB DETAILS");
      const scoreMatch = getSection(raw, "MATCH SCORE").match(/\d+/);
      const score = scoreMatch ? parseInt(scoreMatch[0], 10) : 50;

      const parsedTitle = details.match(/Title:\s*(.+)/)?.[1] || "Unknown Role";
      const parsedCompany = details.match(/Company:\s*(.+)/)?.[1] || "Unknown Company";

      setResult({
        raw,
        details,
        score: Math.min(100, Math.max(0, score)),
        strengths: getSection(raw, "STRENGTHS"),
        gaps: getSection(raw, "GAPS"),
        title: parsedTitle,
        company: parsedCompany,
      });

      // Auto-fill company and job title if empty
      if (!company.trim() && parsedCompany !== "Unknown Company") setCompany(parsedCompany);
      if (!jobTitle.trim() && parsedTitle !== "Unknown Role") setJobTitle(parsedTitle);

      // Auto-attach to active tracked job
      if (activeJobIdx !== null) {
        onUpdateJob(activeJobIdx, {
          title: jobTitle.trim() || parsedTitle,
          company: company.trim() || parsedCompany,
          score: Math.min(100, Math.max(0, score)),
          jobPosting: input,
          analysis: {
            details,
            strengths: getSection(raw, "STRENGTHS"),
            gaps: getSection(raw, "GAPS"),
            raw,
          },
          analysisTimestamp: new Date().toISOString(),
          analysisUsage: usage || null,
        });
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [input, activeJobIdx, onUpdateJob, company, jobTitle]);

  return (
    <div>
      <div className="card">
        <div className="card-header"><span className="icon">📋</span> Initial Analysis</div>
        <div className="field-row">
          <div style={{ flex: 1 }}>
            <label htmlFor="analyze-company">Company name</label>
            <input
              type="text"
              id="analyze-company"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="e.g. Shopify, Clio, Hootsuite..."
            />
          </div>
          <div style={{ flex: 1 }}>
            <label htmlFor="analyze-role">Job title / Target role</label>
            <input
              type="text"
              id="analyze-role"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="e.g. Senior Product Manager"
            />
          </div>
        </div>
        <div className="field-group">
          <label htmlFor="job-input">Job posting text</label>
          <textarea
            id="job-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste the full job posting text here..."
            rows={8}
          />
        </div>
        <div className="actions-bar">
          <button className="btn btn-primary" onClick={analyze} disabled={loading || !input.trim()}>
            {loading ? "Analyzing..." : "⚡ Analyze"}
          </button>
          {input && (
            <button className="btn btn-ghost btn-sm" onClick={() => { setInput(""); setResult(null); }}>
              Clear
            </button>
          )}
        </div>
      </div>

      {loading && <LoadingIndicator text="Analyzing job posting against your profile..." />}
      {error && (
        <div className="card" style={{ borderColor: T.red }}>
          <p style={{ color: T.red, fontSize: 14 }}>⚠ {error}</p>
        </div>
      )}

      {result && (
        <>
          <div className="card">
            <div className="card-header"><span className="icon">🎯</span> Match Assessment<Timestamp iso={timestamp} usage={usage} /></div>
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 13, color: T.textMuted, marginBottom: 4 }}>
                {result.title} at {result.company}
              </div>
              <MatchScore score={result.score} />
            </div>
            <div className="divider" />
            <div className="section-row">
              <div style={{ fontSize: 13 }}>
                <div style={{ fontWeight: 600, color: T.green, marginBottom: 6 }}>Strengths</div>
                <div style={{ whiteSpace: "pre-wrap", color: T.textMuted, lineHeight: 1.7 }}>{result.strengths}</div>
              </div>
              <div style={{ fontSize: 13 }}>
                <div style={{ fontWeight: 600, color: T.amber, marginBottom: 6 }}>Gaps to Address</div>
                <div style={{ whiteSpace: "pre-wrap", color: T.textMuted, lineHeight: 1.7 }}>{result.gaps}</div>
              </div>
            </div>
            <div style={{ marginTop: 12, fontSize: 12, color: T.textDim }}>
              Complete the Company Research tab, then use Complete Analysis for informed recommendations.
            </div>
          </div>
          {activeJobIdx === null && (
            <div className="actions-bar">
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => onSaveJob({
                  title: jobTitle.trim() || result.title,
                  company: company.trim() || result.company,
                  score: result.score,
                  date: new Date().toLocaleDateString(),
                  jobPosting: input,
                  analysis: {
                    details: result.details,
                    strengths: result.strengths,
                    gaps: result.gaps,
                    raw: result.raw,
                  },
                  analysisTimestamp: new Date().toISOString(),
                  analysisUsage: lastUsageRef.current,
                  research: null,
                  researchTimestamp: null,
                  completeAnalysis: null,
                  completeAnalysisTimestamp: null,
                  coverLetter: null,
                  coverLetterTimestamp: null,
                })}
              >
                💾 Save as New Tracked Job
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ─── Tab: Company Research ──────────────────────────────────────────────────
function ResearchTab({ company, jobTitle, loading, setLoading, result, setResult, error, setError, activeJobIdx, onAttachResearch, timestamp, profileHeader }) {
  const [pastedResearch, setPastedResearch] = useState(result || "");
  const [editing, setEditing] = useState(false);

  // Sync textarea when result changes externally (e.g. loading a saved job)
  useEffect(() => {
    setPastedResearch(result || "");
    setEditing(false);
  }, [result]);

  const buildPrompt = useCallback(() => {
    const role = jobTitle.trim() || "Product Manager, Front-End Architect, or Product Engineer";
    const companyName = company.trim() || "[Company Name]";
    const p = profileHeader;
    const candidateName = p.name || "the applicant";
    return `Use deep research to conduct a comprehensive investigation of ${companyName} for a job applicant targeting a ${role} role. Search extensively across multiple sources including the company's website, engineering blog, Glassdoor, LinkedIn, Crunchbase, news outlets, and any relevant forums or communities.

<candidate_background>
${buildCandidateProfile(p)}
</candidate_background>

Research and report on the following areas. Be thorough. Cite specific sources where possible. If information is unavailable or uncertain, say so rather than speculating.

COMPANY OVERVIEW
What the company does, industry vertical, founding year, headquarters location, company size (employees), funding history and total raised, key investors, revenue estimates if available, leadership team (CEO, CTO, VP Product/Engineering).

PRODUCTS & TECHNOLOGY
Core products and services, target customers, tech stack (languages, frameworks, infrastructure), engineering blog or tech talks, open source contributions, architecture patterns if known, API/platform strategy.

ENGINEERING CULTURE
Team structure and size, development methodology (agile, sprints, etc.), deployment practices, code review culture, remote/hybrid policy, engineering values or principles, developer experience investments, how they talk about engineering in job postings and blog posts.

COMPANY CULTURE & WORKPLACE
Glassdoor ratings and sentiment summary (overall, culture, work-life balance, management), company values, notable perks and benefits, DEI initiatives, employee retention signals, what current and former employees say.

RECENT NEWS & TRAJECTORY
Funding rounds or acquisitions in the last 18 months, product launches, pivots, layoffs, leadership changes, partnerships, press coverage, growth signals or warning signs, competitive positioning.

ROLE-SPECIFIC INTELLIGENCE
For the ${role} role specifically: what they typically look for (based on current or recent job postings), salary range for this role at this company or similar companies in the ${p.location || "local area"}, interview process details (stages, types of interviews, common questions), hiring manager if identifiable, team size and reporting structure.

COMPETITIVE LANDSCAPE
Key competitors, how this company differentiates, market position, industry trends affecting them.

FIT ASSESSMENT
Based on ${candidateName}'s background, provide an honest assessment of: strongest alignment areas between their experience and what this company needs, potential gaps or concerns to prepare for, specific achievements or projects from their background to emphasize, suggested talking points for interviews, any cultural or values alignment observations, and overall fit rating (Strong/Moderate/Low) with reasoning.`;
  }, [company, jobTitle, profileHeader]);

  const saveResearch = useCallback(() => {
    if (!pastedResearch.trim()) return;
    setResult(pastedResearch.trim());
    if (activeJobIdx !== null) {
      onAttachResearch(activeJobIdx, pastedResearch.trim(), company);
    }
  }, [pastedResearch, setResult, activeJobIdx, onAttachResearch, company]);

  return (
    <div>
      <div className="card">
        <div className="card-header"><span className="icon">🔍</span> Company Research</div>
        <p style={{ fontSize: 13, color: T.textMuted, marginBottom: 16, lineHeight: 1.6 }}>
          Generate a tailored deep research prompt, copy it, and paste it into a new Claude conversation (where web search and deep research are available). Then paste the results back here to attach to your tracked jobs.
        </p>

        {company.trim() ? (
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, fontSize: 13 }}>
            <span className="badge badge-green">✓ From Initial Analysis:</span>
            <span style={{ color: T.text, fontWeight: 500 }}>{jobTitle.trim() ? `${jobTitle} at ` : ""}{company}</span>
          </div>
        ) : (
          <div style={{
            padding: "10px 14px", marginBottom: 16,
            background: T.amberSoft, border: `1px solid ${T.amber}33`,
            borderRadius: T.radius, fontSize: 12, color: T.amber,
          }}>
            Enter a company name and job title on the Initial Analysis tab first.
          </div>
        )}

        {company.trim() && (
          <>
            <div style={{ background: T.elevated, border: `1px solid ${T.border}`, borderRadius: T.radius, padding: 16, marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: T.textMuted, textTransform: "uppercase", letterSpacing: "0.04em" }}>Generated Research Prompt</span>
                <CopyButton text={buildPrompt()} label="📋 Copy Prompt" className="btn btn-primary btn-sm" />
              </div>
              <div style={{ fontSize: 12, color: T.textDim, lineHeight: 1.6, maxHeight: 180, overflowY: "auto", whiteSpace: "pre-wrap", fontFamily: T.mono }}>
                {buildPrompt()}
              </div>
            </div>

            <div style={{ fontSize: 12, color: T.textMuted, padding: "8px 0", lineHeight: 1.6 }}>
              <strong style={{ color: T.accent }}>Next steps:</strong> Copy the prompt above → Open a new Claude conversation → Paste and send → Copy Claude's research response → Come back here and paste it below.
            </div>
          </>
        )}
      </div>

      <div className="card">
        <div className="card-header" style={{ justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span className="icon">📥</span> {result ? "Research Results" : "Paste Research Results"}
          </div>
          {result && !editing && (
            <span style={{ fontSize: 12, color: T.green, display: "flex", alignItems: "center", gap: 6 }}>
              ✓ Saved
              <Timestamp iso={timestamp} />
            </span>
          )}
        </div>
        <div className="field-group">
          <label htmlFor="research-paste">
            {!result ? "Paste Claude's research response here" : editing ? "Edit research results" : "Saved research (read-only)"}
          </label>
          <textarea
            id="research-paste"
            value={pastedResearch}
            onChange={(e) => setPastedResearch(e.target.value)}
            placeholder="Paste the full research results from your Claude conversation..."
            rows={10}
            readOnly={!!result && !editing}
            style={result && !editing ? { opacity: 0.8, cursor: "default" } : undefined}
          />
        </div>
        <div className="actions-bar">
          {!result ? (
            <button className="btn btn-primary" onClick={saveResearch} disabled={!pastedResearch.trim()}>
              💾 Save Research
            </button>
          ) : editing ? (
            <>
              <button className="btn btn-primary" onClick={() => { saveResearch(); setEditing(false); }} disabled={!pastedResearch.trim()}>
                💾 Save Changes
              </button>
              <button className="btn btn-ghost btn-sm" onClick={() => { setPastedResearch(result); setEditing(false); }}>
                Cancel
              </button>
            </>
          ) : (
            <button className="btn btn-secondary btn-sm" onClick={() => setEditing(true)}>
              ✏️ Edit
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Tab: Complete Analysis ─────────────────────────────────────────────────
function CompleteAnalysisTab({ analyzeResult, analyzeInput, researchResult, result, setResult, loading, setLoading, error, setError, activeJobIdx, onUpdateJob, company, jobTitle, timestamp, usage, profileHeader, onTokenUsage }) {

  const hasInitialAnalysis = !!analyzeResult;
  const hasResearch = !!researchResult;
  const canRun = hasInitialAnalysis && hasResearch;

  const runCompleteAnalysis = useCallback(async () => {
    if (!canRun) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const prompt = `You are performing a complete fit analysis for a job candidate. You have three sources of information: the original job posting, an initial match analysis, and a detailed company research brief. Synthesize all three to produce deep, informed recommendations.

<job_posting>
${analyzeInput}
</job_posting>

<initial_analysis>
Match Score: ${analyzeResult.score}%

Strengths:
${analyzeResult.strengths}

Gaps:
${analyzeResult.gaps}
</initial_analysis>

<company_research>
${researchResult}
</company_research>

<candidate_profile>
${buildCandidateProfile(profileHeader)}
</candidate_profile>

Now provide a COMPLETE analysis using these exact headers:

### REFINED MATCH SCORE
[A number 0-100 — this may differ from the initial score now that you know the company's actual tech stack, culture, and needs. Explain briefly why it changed or stayed the same.]

### COMPANY-INFORMED STRENGTHS
[4-6 bullet points. Go beyond the job posting — use the research to identify alignment the initial analysis couldn't see. For example, if the research reveals they use React/TypeScript, highlight the candidate's deep expertise. If they value accessibility, highlight WCAG 2.2 work. Each on its own line starting with •]

### COMPANY-INFORMED GAPS
[2-4 bullet points. Use the research to identify real gaps. Maybe they use a framework the candidate hasn't listed, or their engineering culture emphasizes something the candidate lacks. Be honest and specific. Each on its own line starting with •]

### RESUME SUGGESTIONS
[3-5 specific, actionable suggestions for tailoring the resume to THIS company based on research. Not generic advice — reference specific things from the research brief. Each on its own line starting with •]

### RECOMMENDED TEMPLATE
[Which cover letter template best fits: "Front-End Architect", "Product Manager", "Senior Front-End Developer", or "Product Engineer". Explain why in 1-2 sentences based on the role AND what the research reveals about the company.]

### KEY TALKING POINTS
[4-6 specific points to emphasize in the cover letter and interviews. These should reference concrete company details from the research — their products, tech stack, culture, recent developments. Each on its own line starting with •]

### INTERVIEW PREPARATION
[3-5 things to prepare for based on the company research — likely interview topics, questions to ask them, areas where the candidate should brush up. Each on its own line starting with •]`;

      const { text: raw, usage } = await askClaude(prompt, "You are a senior career strategist who combines job market expertise with deep company intelligence. Your recommendations are specific, actionable, and grounded in research, not generic advice.");
      onTokenUsage?.(usage);

      const getSection = (text, header) => {
        const pattern = new RegExp(`### ${header}\\n([\\s\\S]*?)(?=### |$)`);
        const m = text.match(pattern);
        return m ? m[1].trim() : "";
      };

      const scoreMatch = getSection(raw, "REFINED MATCH SCORE").match(/\d+/);
      const refinedScore = scoreMatch ? Math.min(100, Math.max(0, parseInt(scoreMatch[0], 10))) : analyzeResult.score;

      const parsed = {
        raw,
        refinedScore,
        scoreExplanation: getSection(raw, "REFINED MATCH SCORE").replace(/^\d+%?\s*/, "").trim(),
        strengths: getSection(raw, "COMPANY-INFORMED STRENGTHS"),
        gaps: getSection(raw, "COMPANY-INFORMED GAPS"),
        resumeSuggestions: getSection(raw, "RESUME SUGGESTIONS"),
        template: getSection(raw, "RECOMMENDED TEMPLATE"),
        talkingPoints: getSection(raw, "KEY TALKING POINTS"),
        interviewPrep: getSection(raw, "INTERVIEW PREPARATION"),
      };

      setResult(parsed);

      // Auto-attach to active job
      if (activeJobIdx !== null) {
        onUpdateJob(activeJobIdx, { completeAnalysis: parsed, score: refinedScore, completeAnalysisTimestamp: new Date().toISOString(), completeAnalysisUsage: usage || null });
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [canRun, analyzeInput, analyzeResult, researchResult, activeJobIdx, onUpdateJob]);

  return (
    <div>
      <div className="card">
        <div className="card-header"><span className="icon">🔬</span> Complete Analysis</div>
        <p style={{ fontSize: 13, color: T.textMuted, marginBottom: 16, lineHeight: 1.6 }}>
          Combines your initial posting analysis with company research to generate informed recommendations for your resume, cover letter template, talking points, and interview preparation.
        </p>

        <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
          <span className={`badge ${hasInitialAnalysis ? "badge-green" : "badge-red"}`}>
            {hasInitialAnalysis ? "✓" : "✕"} Initial Analysis
          </span>
          <span className={`badge ${hasResearch ? "badge-green" : "badge-red"}`}>
            {hasResearch ? "✓" : "✕"} Company Research
          </span>
        </div>

        {!canRun && (
          <div style={{
            padding: "10px 14px", marginBottom: 16,
            background: T.amberSoft, border: `1px solid ${T.amber}33`,
            borderRadius: T.radius, fontSize: 12, color: T.amber, lineHeight: 1.6,
          }}>
            {!hasInitialAnalysis && "Run an initial analysis on the job posting first. "}
            {!hasResearch && "Complete company research and paste results before running complete analysis."}
          </div>
        )}

        <div className="actions-bar">
          <button className="btn btn-primary" onClick={runCompleteAnalysis} disabled={loading || !canRun}>
            {loading ? "Analyzing..." : "🔬 Run Complete Analysis"}
          </button>
        </div>
      </div>

      {loading && <LoadingIndicator text="Running deep fit analysis with research context..." />}
      {error && (
        <div className="card" style={{ borderColor: T.red }}>
          <p style={{ color: T.red, fontSize: 14 }}>⚠ {error}</p>
        </div>
      )}

      {result && (
        <>
          <div className="card">
            <div className="card-header"><span className="icon">🎯</span> Refined Match Assessment<Timestamp iso={timestamp} usage={usage} /></div>
            <div style={{ marginBottom: 8 }}>
              <MatchScore score={result.refinedScore} />
              {result.scoreExplanation && (
                <div style={{ fontSize: 12, color: T.textMuted, marginTop: 6, lineHeight: 1.6 }}>{result.scoreExplanation}</div>
              )}
            </div>
            <div className="divider" />
            <div className="section-row">
              <div style={{ fontSize: 13 }}>
                <div style={{ fontWeight: 600, color: T.green, marginBottom: 6 }}>Company-Informed Strengths</div>
                <div style={{ whiteSpace: "pre-wrap", color: T.textMuted, lineHeight: 1.7 }}>{result.strengths}</div>
              </div>
              <div style={{ fontSize: 13 }}>
                <div style={{ fontWeight: 600, color: T.amber, marginBottom: 6 }}>Company-Informed Gaps</div>
                <div style={{ whiteSpace: "pre-wrap", color: T.textMuted, lineHeight: 1.7 }}>{result.gaps}</div>
              </div>
            </div>
          </div>

          <div className="section-row">
            <div className="card">
              <div className="card-header"><span className="icon">📝</span> Recommendations</div>
              <div style={{ fontSize: 13, marginBottom: 12 }}>
                <div style={{ fontWeight: 600, color: T.purple, marginBottom: 6 }}>Resume Suggestions</div>
                <div style={{ whiteSpace: "pre-wrap", color: T.textMuted, lineHeight: 1.7 }}>{result.resumeSuggestions}</div>
              </div>
              <div className="divider" />
              <div style={{ fontSize: 13, marginBottom: 12 }}>
                <div style={{ fontWeight: 600, color: T.accent, marginBottom: 6 }}>Recommended Template</div>
                <div style={{ whiteSpace: "pre-wrap", color: T.textMuted, lineHeight: 1.7 }}>{result.template}</div>
              </div>
              <div className="divider" />
              <div style={{ fontSize: 13 }}>
                <div style={{ fontWeight: 600, color: T.accent, marginBottom: 6 }}>Key Talking Points</div>
                <div style={{ whiteSpace: "pre-wrap", color: T.textMuted, lineHeight: 1.7 }}>{result.talkingPoints}</div>
              </div>
            </div>
            <div className="card">
              <div className="card-header"><span className="icon">🎤</span> Interview Preparation</div>
              <div style={{ fontSize: 13 }}>
                <div style={{ whiteSpace: "pre-wrap", color: T.textMuted, lineHeight: 1.7 }}>{result.interviewPrep}</div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ─── Tab: Cover Letter Generator ────────────────────────────────────────────
function CoverLetterTab({ template, setTemplate, notes, setNotes, loading, setLoading, letter, setLetter, error, setError, onAttachLetter, activeJobIdx, analyzeInput, researchBrief, analyzeCompany, completeResult, timestamp, usage, templatesList, profileHeader, onTokenUsage }) {

  // Build lookup from templates array
  const tplMap = {};
  const tplNames = [];
  (templatesList || []).forEach((t) => { tplMap[t.role] = t.content; tplNames.push(t.role); });

  // Auto-suggest template from complete analysis
  const suggestedTemplate = completeResult?.template?.trim() || "";
  const matchedTemplate = tplNames.find(
    (t) => suggestedTemplate.toLowerCase().includes(t.toLowerCase())
  );
  const hasTemplateSuggestion = matchedTemplate && matchedTemplate !== template;

  const effectiveCompany = analyzeCompany || "";

  // Prerequisite checks
  const hasPosting = !!(analyzeInput || "").trim();
  const hasResearch = !!researchBrief;
  const hasComplete = !!completeResult;
  const canGenerate = hasPosting && hasResearch && hasComplete;

  const generate = useCallback(async () => {
    if (!canGenerate) return;
    setLoading(true);
    setError(null);
    setLetter(null);
    try {
      const baseTemplate = tplMap[template] || tplMap[tplNames[0]] || "";
      const prompt = `Generate a customized cover letter for the following job posting.

<cover_letter_template>
${baseTemplate}
</cover_letter_template>

<job_posting>
${analyzeInput}
</job_posting>

<company_name>${effectiveCompany}</company_name>

<candidate_resume>
${buildCandidateProfile(profileHeader)}
</candidate_resume>

${notes ? `<additional_notes>${notes}</additional_notes>` : ""}

<company_research>
${researchBrief}
</company_research>

<complete_analysis>
Refined Match Score: ${completeResult.refinedScore}%
${completeResult.scoreExplanation || ""}

Company-Informed Strengths:
${completeResult.strengths}

Company-Informed Gaps:
${completeResult.gaps}

Key Talking Points:
${completeResult.talkingPoints}

Recommended Template: ${completeResult.template}
</complete_analysis>

Instructions:
1. Use the template as a structural guide but customize heavily for this specific posting
2. Replace [COMPANY NAME] with the actual company name
3. Mirror the job posting's language and priorities
4. Emphasize the most relevant achievements for THIS specific role
5. Keep the authentic, conversational tone — avoid superlatives and marketing language
6. Do NOT use em dashes (—) or semicolons — use commas or periods instead
7. Keep it to one page (roughly 400-500 words)
8. Output ONLY the letter text, no preamble or explanation
9. Weave in 1-2 specific references to the company's products, tech stack, culture, or recent developments from the research — enough to show informed interest without sounding like a Wikipedia summary
10. Use the key talking points from the complete analysis to guide which achievements to emphasize`;

      const { text, usage } = await askClaude(prompt, "You are a professional cover letter writer. Write in a warm, authentic voice. Avoid corporate buzzwords, superlatives, and AI-sounding phrases. The letter should sound like a real person wrote it.");
      onTokenUsage?.(usage);
      setLetter(text);
      if (activeJobIdx !== null) {
        onAttachLetter(activeJobIdx, text, template, effectiveCompany, usage);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [template, effectiveCompany, notes, activeJobIdx, onAttachLetter, researchBrief, analyzeInput, completeResult, canGenerate]);

  return (
    <div>
      <div className="card">
        <div className="card-header"><span className="icon">✉️</span> Generate Cover Letter</div>
        <p style={{ fontSize: 13, color: T.textMuted, marginBottom: 16, lineHeight: 1.6 }}>
          Generates a tailored cover letter using your job posting analysis, company research, and complete analysis recommendations.
        </p>

        {/* Prerequisite chips */}
        <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
          <span className={`badge ${hasPosting ? "badge-green" : "badge-red"}`}>
            {hasPosting ? "✓" : "✕"} Job Posting
          </span>
          <span className={`badge ${hasResearch ? "badge-green" : "badge-red"}`}>
            {hasResearch ? "✓" : "✕"} Company Research
          </span>
          <span className={`badge ${hasComplete ? "badge-green" : "badge-red"}`}>
            {hasComplete ? "✓" : "✕"} Complete Analysis
          </span>
          {effectiveCompany && (
            <span style={{ fontSize: 12, color: T.textMuted, alignSelf: "center", marginLeft: 4 }}>
              for <strong style={{ color: T.text }}>{effectiveCompany}</strong>
            </span>
          )}
        </div>

        {!canGenerate && (
          <div style={{
            padding: "10px 14px", marginBottom: 16,
            background: T.amberSoft, border: `1px solid ${T.amber}33`,
            borderRadius: T.radius, fontSize: 12, color: T.amber, lineHeight: 1.6,
          }}>
            {!hasPosting && "Analyze a job posting in the Initial Analysis tab. "}
            {!hasResearch && "Complete company research in the Company Research tab. "}
            {!hasComplete && "Run a complete analysis in the Complete Analysis tab."}
          </div>
        )}

        <div className="field-group">
          <label htmlFor="template-select">Template</label>
          <select id="template-select" value={template} onChange={(e) => setTemplate(e.target.value)}>
            {tplNames.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          {hasTemplateSuggestion && (
            <button
              className="btn btn-sm"
              style={{ marginTop: 6, fontSize: 11, background: T.accentSoft, color: T.accent, border: "none" }}
              onClick={() => setTemplate(matchedTemplate)}
            >
              Suggestion from Complete Analysis: use {matchedTemplate}
            </button>
          )}
        </div>

        <div className="field-group">
          <label htmlFor="extra-notes">Additional notes (optional)</label>
          <textarea
            id="extra-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any specific points to emphasize, connections at the company, why you're excited about this role..."
            rows={3}
          />
        </div>
        <div className="actions-bar">
          <button className="btn btn-primary" onClick={generate} disabled={loading || !canGenerate}>
            {loading ? "Generating..." : "✨ Generate Letter"}
          </button>
        </div>
      </div>

      {loading && <LoadingIndicator text="Crafting your cover letter..." />}
      {error && (
        <div className="card" style={{ borderColor: T.red }}>
          <p style={{ color: T.red, fontSize: 14 }}>⚠ {error}</p>
        </div>
      )}
      {letter && (
        <div className="card">
          <div className="card-header">
            <span className="icon">📄</span> Cover Letter — {template} at {effectiveCompany}<Timestamp iso={timestamp} usage={usage} />
          </div>
          <div className="letter-output">{letter}</div>
          <div className="actions-bar">
            <CopyButton text={letter} />
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Tab: Profile ───────────────────────────────────────────────────────────

// ─── Shared Utilities ───────────────────────────────────────────────────────

/** Format start/end dates from {startMonth, startYear, endMonth, endYear} */
function fmtDates(item) {
  const start = [item.startMonth, item.startYear].filter(Boolean).join(" ");
  const end = [item.endMonth, item.endYear].filter(Boolean).join(" ");
  if (start && end) return `${start} – ${end}`;
  if (start) return start;
  if (end) return end;
  return "";
}

/** Swap two items in an array by index */
function swapItems(arr, idx, dir) {
  const result = [...arr];
  const target = idx + dir;
  if (target < 0 || target >= result.length) return arr;
  [result[idx], result[target]] = [result[target], result[idx]];
  return result;
}

/** Reusable reorder + remove button group */
function ItemControls({ idx, total, onMove, onRemove }) {
  return (
    <div style={{ display: "flex", gap: 4 }}>
      <button className="btn btn-ghost btn-sm" onClick={() => onMove(idx, -1)} disabled={idx === 0} style={{ padding: "2px 6px", fontSize: 11 }}>↑</button>
      <button className="btn btn-ghost btn-sm" onClick={() => onMove(idx, 1)} disabled={idx === total - 1} style={{ padding: "2px 6px", fontSize: 11 }}>↓</button>
      <button className="btn btn-ghost btn-sm" onClick={() => onRemove(idx)} style={{ padding: "2px 6px", fontSize: 11, color: T.red }}>✕</button>
    </div>
  );
}

/** Reusable checkbox group for multi-select filters */
function CheckboxGroup({ label, options, selected, onChange }) {
  return (
    <div style={{ flex: 1 }}>
      {label && <label>{label}</label>}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 4 }}>
        {options.map(opt => {
          const checked = (selected || []).includes(opt);
          return (
            <label key={opt} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: T.textMuted, cursor: "pointer" }}>
              <input type="checkbox" checked={checked}
                onChange={() => onChange(checked ? selected.filter(v => v !== opt) : [...(selected || []), opt])}
                style={{ accentColor: T.accent }}
              />
              {opt}
            </label>
          );
        })}
      </div>
    </div>
  );
}

/** Editable card section with built-in edit/save/cancel state management */
function EditableSection({ title, icon, value, onSave, renderRead, renderEdit, saveDisabled }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    if (!editing) setDraft(value);
  }, [value, editing]);

  return (
    <div className="card">
      <div className="card-header" style={{ justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span className="icon">{icon}</span> {title}
        </div>
        {!editing ? (
          <button className="btn btn-secondary btn-sm" onClick={() => setEditing(true)}>
            ✏️ Edit
          </button>
        ) : (
          <div style={{ display: "flex", gap: 6 }}>
            <button className="btn btn-primary btn-sm" onClick={() => { onSave(draft); setEditing(false); }} disabled={saveDisabled?.(draft)}>
              💾 Save
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => { setDraft(value); setEditing(false); }}>
              Cancel
            </button>
          </div>
        )}
      </div>
      {editing ? renderEdit(draft, setDraft) : renderRead(value)}
    </div>
  );
}

/** Editable professional summary section */
function ProfileSummarySection({ summary, onSave }) {
  return (
    <EditableSection title="Professional Summary" icon="📄" value={summary} onSave={onSave}
      renderRead={(val) => <Markdown text={val} />}
      renderEdit={(draft, setDraft) => (
        <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={6}
          style={{ width: "100%", fontSize: 13, lineHeight: 1.7 }}
          placeholder="Write your professional summary. Supports **bold**, *italic*, and - bullet lists."
        />
      )}
    />
  );
}

const MONTHS = ["", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** Reusable date range fields (start/end month+year) */
function DateRangeFields({ item, onChange, endLabel = "End" }) {
  return (
    <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
      <div style={{ flex: 1 }}>
        <label>Start</label>
        <div style={{ display: "flex", gap: 6 }}>
          <select value={item.startMonth} onChange={(e) => onChange("startMonth", e.target.value)} style={{ flex: 1, fontSize: 12 }}>
            {MONTHS.map((m) => <option key={m} value={m}>{m || "Month (optional)"}</option>)}
          </select>
          <input type="text" value={item.startYear} onChange={(e) => onChange("startYear", e.target.value)} placeholder="Year" style={{ width: 70, flex: "none" }} />
        </div>
      </div>
      <div style={{ flex: 1 }}>
        <label>{endLabel}</label>
        <div style={{ display: "flex", gap: 6 }}>
          <select value={item.endMonth} onChange={(e) => onChange("endMonth", e.target.value)} style={{ flex: 1, fontSize: 12 }}>
            {MONTHS.map((m) => <option key={m} value={m}>{m || "Month (optional)"}</option>)}
          </select>
          <input type="text" value={item.endYear} onChange={(e) => onChange("endYear", e.target.value)} placeholder="Year" style={{ width: 70, flex: "none" }} />
        </div>
      </div>
    </div>
  );
}

/** Editable work experience section */
function ProfileExperienceSection({ experience, onSave }) {
  const updateItem = (draft, setDraft, idx, field, value) => setDraft(d => d.map((j, i) => i === idx ? { ...j, [field]: value } : j));

  return (
    <EditableSection title="Work Experience" icon="💼" value={experience} onSave={onSave}
      renderRead={(val) => (
        <div>
          {val.map((job, i) => (
            <div key={i} style={{ marginBottom: i < val.length - 1 ? 16 : 0 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: T.text }}>{job.company}</div>
              <div style={{ fontSize: 12, color: T.accent, marginTop: 2 }}>
                {job.role}
                {fmtDates(job) && <span style={{ color: T.textDim }}> ({fmtDates(job)})</span>}
              </div>
              {job.description && <div style={{ marginTop: 4 }}><Markdown text={job.description} /></div>}
              {i < val.length - 1 && <div className="divider" />}
            </div>
          ))}
        </div>
      )}
      renderEdit={(draft, setDraft) => (
        <div>
          {draft.map((job, i) => (
            <div key={i} style={{ padding: 12, background: T.elevated, borderRadius: T.radius, border: `1px solid ${T.border}`, marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: T.textDim }}>Position {i + 1}</span>
                <ItemControls idx={i} total={draft.length} onMove={(idx, dir) => setDraft(d => swapItems(d, idx, dir))} onRemove={(idx) => setDraft(d => d.filter((_, j) => j !== idx))} />
              </div>
              <div className="field-row">
                <div style={{ flex: 1 }}>
                  <label>Company</label>
                  <input type="text" value={job.company} onChange={(e) => updateItem(draft, setDraft, i, "company", e.target.value)} placeholder="Company name" />
                </div>
                <div style={{ flex: 1 }}>
                  <label>Job Title / Role</label>
                  <input type="text" value={job.role} onChange={(e) => updateItem(draft, setDraft, i, "role", e.target.value)} placeholder="e.g. VP, Product" />
                </div>
              </div>
              <DateRangeFields item={job} onChange={(field, value) => updateItem(draft, setDraft, i, field, value)} />
              <div>
                <label>Description</label>
                <textarea value={job.description} onChange={(e) => updateItem(draft, setDraft, i, "description", e.target.value)} placeholder="Key responsibilities and achievements. Supports **bold**, *italic*, and - bullet lists." rows={5} />
              </div>
            </div>
          ))}
          <button className="btn btn-secondary btn-sm" onClick={() => setDraft(d => [...d, { company: "", role: "", startMonth: "", startYear: "", endMonth: "", endYear: "", description: "" }])} style={{ width: "100%" }}>
            + Add Position
          </button>
        </div>
      )}
    />
  );
}

/** Reusable editable tag list with duplicate detection (used for Skills, Clients, etc.) */
function ProfileTagListSection({ title, icon, items, onSave, badgeClass = "badge-blue", placeholder = "Add an item...", itemLabel = "item" }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(items);
  const [newItem, setNewItem] = useState("");

  // Edit mode always uses badge-blue for visibility; read mode uses the specified badgeClass
  const editBadgeClass = "badge-blue";

  useEffect(() => {
    if (!editing) setDraft(items);
  }, [items, editing]);

  const isDuplicate = (value, excludeIdx) => {
    const normalized = value.trim().toLowerCase();
    if (!normalized) return false;
    return draft.some((s, i) => i !== excludeIdx && s.trim().toLowerCase() === normalized);
  };

  const newItemDuplicate = isDuplicate(newItem, -1);

  const addItem = () => {
    const val = newItem.trim();
    if (!val || newItemDuplicate) return;
    setDraft((d) => [...d, val]);
    setNewItem("");
  };

  const removeItem = (idx) => setDraft((d) => d.filter((_, i) => i !== idx));
  const updateItem = (idx, value) => setDraft((d) => d.map((s, i) => i === idx ? value : s));

  // Read-mode badge style: blue badges for skills, subtle chips for clients
  const readBadgeStyle = badgeClass === "badge-blue" ? undefined : {
    fontSize: 11, color: T.textMuted, padding: "2px 8px",
    background: T.elevated, borderRadius: 4, border: `1px solid ${T.border}`,
  };

  return (
    <div className="card">
      <div className="card-header" style={{ justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span className="icon">{icon}</span> {title}
          <span style={{ fontSize: 11, color: T.textDim, fontWeight: 400 }}>({(editing ? draft : items).length})</span>
        </div>
        {!editing ? (
          <button className="btn btn-secondary btn-sm" onClick={() => setEditing(true)}>
            ✏️ Edit
          </button>
        ) : (
          <div style={{ display: "flex", gap: 6 }}>
            <button className="btn btn-primary btn-sm" onClick={() => { onSave(draft); setEditing(false); }}
              disabled={draft.some((s, i) => isDuplicate(s, i))}
            >
              💾 Save
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => { setDraft(items); setEditing(false); setNewItem(""); }}>
              Cancel
            </button>
          </div>
        )}
      </div>

      {editing ? (
        <div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
            {draft.map((s, i) => {
              const dup = isDuplicate(s, i);
              return (
                <span key={i} className={`badge ${dup ? "badge-red" : editBadgeClass}`}
                  style={{ display: "inline-flex", alignItems: "center", gap: 4, cursor: "default" }}
                >
                  <input
                    type="text" value={s}
                    onChange={(e) => updateItem(i, e.target.value)}
                    style={{
                      background: "transparent", border: "none", color: "inherit",
                      fontSize: 11, fontWeight: 600, width: Math.max(40, s.length * 7),
                      padding: 0, outline: "none", fontFamily: T.font,
                    }}
                    aria-label={`Edit ${itemLabel}: ${s}`}
                  />
                  <button onClick={() => removeItem(i)}
                    style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", fontSize: 11, padding: 0, lineHeight: 1, opacity: 0.7 }}
                    aria-label={`Remove ${s}`}
                  >✕</button>
                </span>
              );
            })}
          </div>
          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <input
              type="text" value={newItem}
              onChange={(e) => setNewItem(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") addItem(); }}
              placeholder={placeholder}
              style={{ flex: 1, borderColor: newItemDuplicate ? T.red : undefined }}
            />
            <button className="btn btn-secondary btn-sm" onClick={addItem} disabled={!newItem.trim() || newItemDuplicate} style={{ flex: "none" }}>
              + Add
            </button>
          </div>
          {newItemDuplicate && (
            <div style={{ fontSize: 11, color: T.red, marginTop: 4 }}>
              "{newItem.trim()}" already exists
            </div>
          )}
        </div>
      ) : (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {items.map((s, i) => (
            readBadgeStyle
              ? <span key={i} style={readBadgeStyle}>{s}</span>
              : <span key={i} className={`badge ${badgeClass}`}>{s}</span>
          ))}
        </div>
      )}
    </div>
  );
}

/** Editable education & certifications section */
function ProfileEducationSection({ education, onSave }) {
  const updateItem = (draft, setDraft, idx, field, value) => setDraft(d => d.map((e, i) => i === idx ? { ...e, [field]: value } : e));

  return (
    <EditableSection title="Education & Certifications" icon="🎓" value={education} onSave={onSave}
      renderRead={(val) => (
        <div>
          {val.map((entry, i) => (
            <div key={i} style={{ fontSize: 13, color: T.textMuted, marginBottom: 6, lineHeight: 1.5 }}>
              <span style={{ fontWeight: 500, color: T.text }}>{entry.program}</span>
              <span style={{ color: T.textDim }}>
                {entry.institution && ` — ${entry.institution}`}
                {fmtDates(entry) && `, ${fmtDates(entry)}`}
              </span>
            </div>
          ))}
        </div>
      )}
      renderEdit={(draft, setDraft) => (
        <div>
          {draft.map((entry, i) => (
            <div key={i} style={{ padding: 12, background: T.elevated, borderRadius: T.radius, border: `1px solid ${T.border}`, marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: T.textDim }}>Entry {i + 1}</span>
                <ItemControls idx={i} total={draft.length} onMove={(idx, dir) => setDraft(d => swapItems(d, idx, dir))} onRemove={(idx) => setDraft(d => d.filter((_, j) => j !== idx))} />
              </div>
              <div className="field-row">
                <div style={{ flex: 1 }}>
                  <label>Degree / Course / Certificate</label>
                  <input type="text" value={entry.program} onChange={(e) => updateItem(draft, setDraft, i, "program", e.target.value)} placeholder="e.g. Certified ScrumMaster" />
                </div>
                <div style={{ flex: 1 }}>
                  <label>Institution</label>
                  <input type="text" value={entry.institution} onChange={(e) => updateItem(draft, setDraft, i, "institution", e.target.value)} placeholder="e.g. Scrum Alliance" />
                </div>
              </div>
              <DateRangeFields item={entry} onChange={(field, value) => updateItem(draft, setDraft, i, field, value)} endLabel="End (optional)" />
            </div>
          ))}
          <button className="btn btn-secondary btn-sm" onClick={() => setDraft(d => [...d, { program: "", institution: "", startMonth: "", startYear: "", endMonth: "", endYear: "" }])} style={{ width: "100%" }}>
            + Add Entry
          </button>
        </div>
      )}
    />
  );
}

const TEMPLATE_TOKENS = ["[COMPANY NAME]", "[JOB TITLE]"];

/** Renders text with tokens highlighted */
function HighlightTokens({ text }) {
  if (!text) return null;
  const regex = /(\[COMPANY NAME\]|\[JOB TITLE\])/g;
  const parts = [];
  let lastIdx = 0;
  let match;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIdx) parts.push(text.slice(lastIdx, match.index));
    parts.push(
      <span key={match.index} style={{
        background: T.accentSoft, color: T.accent, padding: "1px 4px",
        borderRadius: 3, fontWeight: 600, fontSize: "inherit",
      }}>{match[0]}</span>
    );
    lastIdx = match.index + match[0].length;
  }
  if (lastIdx < text.length) parts.push(text.slice(lastIdx));
  return <>{parts}</>;
}

/** Editable cover letter templates section */
function ProfileTemplatesSection({ templates, onSave }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(templates);
  const [expandedIdx, setExpandedIdx] = useState(null);

  useEffect(() => {
    if (!editing) setDraft(templates);
  }, [templates, editing]);

  const updateTemplate = (idx, field, value) => setDraft((d) => d.map((t, i) => i === idx ? { ...t, [field]: value } : t));
  const removeTemplate = (idx) => { setDraft((d) => d.filter((_, i) => i !== idx)); if (expandedIdx === idx) setExpandedIdx(null); };
  const addTemplate = () => {
    setDraft((d) => [...d, { role: "", content: `I'm writing to express my interest in the [JOB TITLE] position at [COMPANY NAME].` }]);
    setExpandedIdx(draft.length);
  };
  const moveTemplate = (idx, dir) => {
    setDraft((d) => {
      const arr = [...d];
      const target = idx + dir;
      if (target < 0 || target >= arr.length) return d;
      [arr[idx], arr[target]] = [arr[target], arr[idx]];
      return arr;
    });
    if (expandedIdx === idx) setExpandedIdx(idx + dir);
    else if (expandedIdx === idx + dir) setExpandedIdx(idx);
  };

  const getTokenWarnings = (content) => {
    const missing = TEMPLATE_TOKENS.filter((t) => !content.includes(t));
    return missing;
  };

  return (
    <div className="card">
      <div className="card-header" style={{ justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span className="icon">✉️</span> Cover Letter Templates
          <span style={{ fontSize: 11, color: T.textDim, fontWeight: 400 }}>({(editing ? draft : templates).length})</span>
        </div>
        {!editing ? (
          <button className="btn btn-secondary btn-sm" onClick={() => setEditing(true)}>
            ✏️ Edit
          </button>
        ) : (
          <div style={{ display: "flex", gap: 6 }}>
            <button className="btn btn-primary btn-sm" onClick={() => { onSave(draft); setEditing(false); setExpandedIdx(null); }}>
              💾 Save
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => { setDraft(templates); setEditing(false); setExpandedIdx(null); }}>
              Cancel
            </button>
          </div>
        )}
      </div>

      {editing ? (
        <div>
          {draft.map((tpl, i) => {
            const isExpanded = expandedIdx === i;
            const warnings = getTokenWarnings(tpl.content);
            return (
              <div key={i} style={{ padding: 12, background: T.elevated, borderRadius: T.radius, border: `1px solid ${T.border}`, marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: isExpanded ? 8 : 0 }}>
                  <button
                    onClick={() => setExpandedIdx(isExpanded ? null : i)}
                    style={{ background: "none", border: "none", color: T.text, cursor: "pointer", fontSize: 13, fontWeight: 600, fontFamily: T.font, padding: 0, display: "flex", alignItems: "center", gap: 6 }}
                  >
                    <span style={{ color: T.textDim }}>{isExpanded ? "▾" : "▸"}</span>
                    {tpl.role || `Template ${i + 1}`}
                    {warnings.length > 0 && <span style={{ fontSize: 10, color: T.amber }}>⚠ {warnings.length} missing token{warnings.length > 1 ? "s" : ""}</span>}
                  </button>
                  <div style={{ display: "flex", gap: 4 }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => moveTemplate(i, -1)} disabled={i === 0} style={{ padding: "2px 6px", fontSize: 11 }}>↑</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => moveTemplate(i, 1)} disabled={i === draft.length - 1} style={{ padding: "2px 6px", fontSize: 11 }}>↓</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => removeTemplate(i)} style={{ padding: "2px 6px", fontSize: 11, color: T.red }}>✕</button>
                  </div>
                </div>
                {isExpanded && (
                  <div>
                    <div className="field-group">
                      <label>Role</label>
                      <input type="text" value={tpl.role} onChange={(e) => updateTemplate(i, "role", e.target.value)} placeholder="e.g. Product Manager" />
                    </div>
                    <div className="field-group">
                      <label>Content</label>
                      <textarea
                        id={`tpl-content-${i}`}
                        value={tpl.content}
                        onChange={(e) => updateTemplate(i, "content", e.target.value)}
                        rows={12}
                        placeholder="Write your cover letter template. Use [COMPANY NAME] and [JOB TITLE] as tokens."
                      />
                    </div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                      <span style={{ fontSize: 11, color: T.textDim }}>Tokens:</span>
                      {TEMPLATE_TOKENS.map((t) => (
                        <button
                          key={t}
                          className="btn btn-ghost btn-sm"
                          style={{ padding: "2px 8px", fontSize: 11 }}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            const el = document.getElementById(`tpl-content-${i}`);
                            if (el) {
                              const start = el.selectionStart;
                              const end = el.selectionEnd;
                              const newContent = tpl.content.slice(0, start) + t + tpl.content.slice(end);
                              updateTemplate(i, "content", newContent);
                              requestAnimationFrame(() => {
                                el.focus();
                                el.selectionStart = el.selectionEnd = start + t.length;
                              });
                            } else {
                              updateTemplate(i, "content", tpl.content + t);
                            }
                          }}
                        >
                          + {t}
                        </button>
                      ))}
                      {warnings.length > 0 && (
                        <span style={{ fontSize: 11, color: T.amber, marginLeft: "auto" }}>
                          Missing: {warnings.join(", ")}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          <button className="btn btn-secondary btn-sm" onClick={addTemplate} style={{ width: "100%" }}>
            + Add Template
          </button>
        </div>
      ) : (
        <div>
          {templates.map((tpl, i) => (
            <div key={i} style={{ marginBottom: i < templates.length - 1 ? 16 : 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: T.accent, marginBottom: 6 }}>{tpl.role}</div>
              <div style={{
                fontSize: 12, color: T.textDim, lineHeight: 1.6,
                maxHeight: 120, overflowY: "auto",
                padding: "10px 12px", background: T.elevated,
                borderRadius: T.radius, border: `1px solid ${T.border}`,
                whiteSpace: "pre-wrap",
              }}>
                <HighlightTokens text={tpl.content} />
              </div>
              {i < templates.length - 1 && <div className="divider" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Search Filter Constants ────────────────────────────────────────────────
const WORK_TYPES = ["Remote", "Hybrid", "On-site"];
const EXP_LEVELS = ["Entry", "Mid", "Senior", "Lead/Manager", "Director+"];
const SALARY_RANGES = ["Any", "$50K+", "$75K+", "$100K+", "$125K+", "$150K+", "$175K+", "$200K+"];
const DATE_POSTED = ["Any time", "Past 24 hours", "Past week", "Past month"];

/** Editable search defaults section */
function ProfileSearchDefaultsSection({ defaults, onSave }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(defaults);
  const [newRole, setNewRole] = useState("");

  useEffect(() => {
    if (!editing) setDraft(defaults);
  }, [defaults, editing]);

  const addRole = () => {
    const val = newRole.trim();
    if (!val || draft.targetRoles.some(r => r.toLowerCase() === val.toLowerCase())) return;
    setDraft(d => ({ ...d, targetRoles: [...d.targetRoles, val] }));
    setNewRole("");
  };
  const removeRole = (idx) => setDraft(d => ({ ...d, targetRoles: d.targetRoles.filter((_, i) => i !== idx) }));

  return (
    <div className="card">
      <div className="card-header" style={{ justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span className="icon">🔎</span> Search Defaults
        </div>
        {!editing ? (
          <button className="btn btn-secondary btn-sm" onClick={() => setEditing(true)}>
            ✏️ Edit
          </button>
        ) : (
          <div style={{ display: "flex", gap: 6 }}>
            <button className="btn btn-primary btn-sm" onClick={() => { onSave(draft); setEditing(false); }}>
              💾 Save
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => { setDraft(defaults); setEditing(false); setNewRole(""); }}>
              Cancel
            </button>
          </div>
        )}
      </div>

      {editing ? (
        <div>
          <div className="field-group">
            <label>Target Roles</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
              {draft.targetRoles.map((r, i) => (
                <span key={i} className="badge badge-blue" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                  {r}
                  <button onClick={() => removeRole(i)} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", fontSize: 11, padding: 0, opacity: 0.7 }}>✕</button>
                </span>
              ))}
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <input type="text" value={newRole} onChange={(e) => setNewRole(e.target.value)} placeholder="e.g. Product Manager" style={{ flex: 1 }}
                onKeyDown={(e) => { if (e.key === "Enter") addRole(); }}
              />
              <button className="btn btn-secondary btn-sm" onClick={addRole} disabled={!newRole.trim()} style={{ flex: "none" }}>+ Add</button>
            </div>
          </div>
          <div className="field-row">
            <CheckboxGroup label="Work Type" options={WORK_TYPES} selected={draft.workType || []}
              onChange={(val) => setDraft(d => ({ ...d, workType: val }))} />
            <CheckboxGroup label="Experience Level" options={EXP_LEVELS} selected={draft.expLevel || []}
              onChange={(val) => setDraft(d => ({ ...d, expLevel: val }))} />
          </div>
          <div className="field-row">
            <div style={{ flex: 1 }}>
              <label>Salary Range</label>
              <select value={draft.salaryRange} onChange={(e) => setDraft(d => ({ ...d, salaryRange: e.target.value }))}>
                {SALARY_RANGES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label>Date Posted</label>
              <select value={draft.datePosted} onChange={(e) => setDraft(d => ({ ...d, datePosted: e.target.value }))}>
                {DATE_POSTED.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>
        </div>
      ) : (
        <div>
          {defaults.targetRoles.length > 0 && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 12, color: T.textDim, marginBottom: 4 }}>Target Roles</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {defaults.targetRoles.map((r, i) => <span key={i} className="badge badge-blue">{r}</span>)}
              </div>
            </div>
          )}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, fontSize: 12, color: T.textMuted }}>
            {defaults.workType?.length > 0 && <span>Work: <strong style={{ color: T.text }}>{defaults.workType.join(", ")}</strong></span>}
            {defaults.expLevel?.length > 0 && <span>Level: <strong style={{ color: T.text }}>{defaults.expLevel.join(", ")}</strong></span>}
            {defaults.salaryRange !== "Any" && <span>Salary: <strong style={{ color: T.text }}>{defaults.salaryRange}</strong></span>}
            {defaults.datePosted !== "Any time" && <span>Posted: <strong style={{ color: T.text }}>{defaults.datePosted}</strong></span>}
            {!(defaults.workType?.length > 0) && !(defaults.expLevel?.length > 0) && defaults.salaryRange === "Any" && defaults.datePosted === "Any time" && defaults.targetRoles.length === 0 && (
              <span style={{ color: T.textDim }}>No defaults configured. The Search tab will use blank filters.</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function ProfileTab({ profileHeader, setProfileHeader }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(profileHeader);
  const [newLinkType, setNewLinkType] = useState("url");
  const [newLinkLabel, setNewLinkLabel] = useState("");
  const [newLinkValue, setNewLinkValue] = useState("");

  // Sync draft when profileHeader changes externally (e.g. storage load)
  useEffect(() => {
    if (!editing) setDraft(profileHeader);
  }, [profileHeader, editing]);

  // Migrate old format: if draft has urls instead of links, convert
  const links = draft.links || (draft.urls || []).map((u) => ({
    type: u.url?.startsWith("mailto:") ? "email" : u.url?.startsWith("tel:") ? "tel" : "url",
    label: u.label,
    value: u.url?.replace(/^mailto:|^tel:/, "") || u.url,
  }));

  const save = () => {
    setProfileHeader({ ...draft, links, urls: undefined });
    setEditing(false);
  };
  const cancel = () => {
    setDraft(profileHeader);
    setEditing(false);
    setNewLinkLabel(""); setNewLinkValue(""); setNewLinkType("url");
  };
  const updateDraft = (field, value) => setDraft((d) => ({ ...d, [field]: value }));
  const updateLink = (idx, field, value) => {
    const updated = links.map((l, i) => i === idx ? { ...l, [field]: value } : l);
    setDraft((d) => ({ ...d, links: updated }));
  };
  const removeLink = (idx) => setDraft((d) => ({ ...d, links: links.filter((_, i) => i !== idx) }));
  const addLink = () => {
    if (!newLinkValue.trim()) return;
    const defaultLabel = newLinkType === "email" ? "Email" : newLinkType === "tel" ? "Phone" : newLinkValue.trim();
    setDraft((d) => ({ ...d, links: [...links, { type: newLinkType, label: newLinkLabel.trim() || defaultLabel, value: newLinkValue.trim() }] }));
    setNewLinkLabel(""); setNewLinkValue(""); setNewLinkType("url");
  };
  const moveLink = (idx, dir) => {
    const updated = [...links];
    const target = idx + dir;
    if (target < 0 || target >= updated.length) return;
    [updated[idx], updated[target]] = [updated[target], updated[idx]];
    setDraft((d) => ({ ...d, links: updated }));
  };

  const getLinkHref = (link) => {
    if (link.type === "email") return `mailto:${link.value}`;
    if (link.type === "tel") return `tel:${link.value}`;
    return link.value;
  };
  const getLinkIcon = (type) => type === "email" ? "✉️" : type === "tel" ? "📞" : "🔗";

  return (
    <div>
      {/* ── Editable Header ── */}
      <div className="card">
        <div className="card-header" style={{ justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span className="icon">👤</span> Profile Header
          </div>
          {!editing ? (
            <button className="btn btn-secondary btn-sm" onClick={() => setEditing(true)}>
              ✏️ Edit
            </button>
          ) : (
            <div style={{ display: "flex", gap: 6 }}>
              <button className="btn btn-primary btn-sm" onClick={save}>
                💾 Save
              </button>
              <button className="btn btn-ghost btn-sm" onClick={cancel}>
                Cancel
              </button>
            </div>
          )}
        </div>

        {editing ? (
          <div>
            <div className="field-row">
              <div style={{ flex: 1 }}>
                <label htmlFor="profile-name">Name</label>
                <input type="text" id="profile-name" value={draft.name} onChange={(e) => updateDraft("name", e.target.value)} placeholder="Your full name" />
              </div>
              <div style={{ flex: 1 }}>
                <label htmlFor="profile-jobtitle">Job Title / Tagline</label>
                <input type="text" id="profile-jobtitle" value={draft.jobTitle} onChange={(e) => updateDraft("jobTitle", e.target.value)} placeholder="e.g. Technical Product Leader" />
              </div>
            </div>
            <div className="field-group">
              <label htmlFor="profile-location">Location</label>
              <input type="text" id="profile-location" value={draft.location} onChange={(e) => updateDraft("location", e.target.value)} placeholder="e.g. Vancouver, BC" />
            </div>

            {/* Typed links editor */}
            <div style={{ marginTop: 8 }}>
              <label>Links</label>
              {links.map((l, i) => (
                <div key={i} style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 6 }}>
                  <select
                    value={l.type}
                    onChange={(e) => updateLink(i, "type", e.target.value)}
                    style={{ width: 80, flex: "none", padding: "8px 28px 8px 8px", fontSize: 12 }}
                    aria-label={`Link type for ${l.label}`}
                  >
                    {LINK_TYPES.map((t) => (
                      <option key={t} value={t}>{t === "url" ? "URL" : t === "email" ? "Email" : "Phone"}</option>
                    ))}
                  </select>
                  <input
                    type="text" value={l.label}
                    onChange={(e) => updateLink(i, "label", e.target.value)}
                    placeholder="Label" style={{ width: 110, flex: "none" }}
                  />
                  <input
                    type="text" value={l.value}
                    onChange={(e) => updateLink(i, "value", e.target.value)}
                    placeholder={l.type === "email" ? "name@example.com" : l.type === "tel" ? "+1 604 555 0123" : "https://..."}
                    style={{ flex: 1 }}
                  />
                  <button className="btn btn-ghost btn-sm" onClick={() => moveLink(i, -1)} disabled={i === 0} style={{ padding: "2px 6px", fontSize: 11 }} aria-label="Move up">↑</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => moveLink(i, 1)} disabled={i === links.length - 1} style={{ padding: "2px 6px", fontSize: 11 }} aria-label="Move down">↓</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => removeLink(i)} style={{ padding: "2px 6px", fontSize: 11, color: T.red }} aria-label={`Remove ${l.label}`}>✕</button>
                </div>
              ))}
              <div style={{ display: "flex", gap: 6, alignItems: "center", marginTop: 4 }}>
                <select
                  value={newLinkType}
                  onChange={(e) => setNewLinkType(e.target.value)}
                  style={{ width: 80, flex: "none", padding: "8px 28px 8px 8px", fontSize: 12 }}
                  aria-label="New link type"
                >
                  {LINK_TYPES.map((t) => (
                    <option key={t} value={t}>{t === "url" ? "URL" : t === "email" ? "Email" : "Phone"}</option>
                  ))}
                </select>
                <input type="text" value={newLinkLabel} onChange={(e) => setNewLinkLabel(e.target.value)} placeholder="Label" style={{ width: 110, flex: "none" }} />
                <input type="text" value={newLinkValue} onChange={(e) => setNewLinkValue(e.target.value)}
                  placeholder={newLinkType === "email" ? "name@example.com" : newLinkType === "tel" ? "+1 604 555 0123" : "https://..."}
                  style={{ flex: 1 }}
                  onKeyDown={(e) => { if (e.key === "Enter") addLink(); }}
                />
                <button className="btn btn-secondary btn-sm" onClick={addLink} disabled={!newLinkValue.trim()} style={{ padding: "4px 10px", flex: "none" }}>+ Add</button>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 600, color: T.text, marginBottom: 4 }}>{profileHeader.name}</h2>
            <p style={{ fontSize: 14, color: T.accent, marginBottom: 4 }}>{profileHeader.jobTitle}</p>
            <p style={{ fontSize: 12, color: T.textMuted, marginBottom: 4 }}>{profileHeader.location}</p>
            {links.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 4 }}>
                {links.map((l, i) => (
                  <a key={i} href={getLinkHref(l)} target={l.type === "url" ? "_blank" : undefined} rel={l.type === "url" ? "noopener noreferrer" : undefined}
                    style={{ fontSize: 12, color: T.accent, textDecoration: "none", padding: "2px 10px", background: T.accentSoft, borderRadius: 99, border: `1px solid ${T.accent}33`, display: "inline-flex", alignItems: "center", gap: 4 }}
                  >
                    <span style={{ fontSize: 10 }}>{getLinkIcon(l.type)}</span> {l.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <ProfileSearchDefaultsSection
        defaults={profileHeader.searchDefaults || DEFAULT_PROFILE_HEADER.searchDefaults}
        onSave={(val) => setProfileHeader((p) => ({ ...p, searchDefaults: val }))}
      />

      <ProfileSummarySection summary={profileHeader.summary} onSave={(val) => setProfileHeader((p) => ({ ...p, summary: val }))} />

      <ProfileExperienceSection experience={profileHeader.experience || []} onSave={(val) => setProfileHeader((p) => ({ ...p, experience: val }))} />

      <ProfileEducationSection education={profileHeader.education || DEFAULT_PROFILE_HEADER.education} onSave={(val) => setProfileHeader((p) => ({ ...p, education: val }))} />

      <ProfileTagListSection title="Skills" icon="🛠" items={profileHeader.skills || []} onSave={(val) => setProfileHeader((p) => ({ ...p, skills: val }))} badgeClass="badge-blue" placeholder="Add a skill..." itemLabel="skill" />

      <ProfileTagListSection title="Clients" icon="🏢" items={profileHeader.clients || []} onSave={(val) => setProfileHeader((p) => ({ ...p, clients: val }))} badgeClass="badge-subtle" placeholder="Add a client..." itemLabel="client" />

      <ProfileTemplatesSection
        templates={profileHeader.coverLetterTemplates || DEFAULT_PROFILE_HEADER.coverLetterTemplates}
        onSave={(val) => setProfileHeader((p) => ({ ...p, coverLetterTemplates: val }))}
      />
    </div>
  );
}

// ─── Tab: Job Search (Link Aggregator) ──────────────────────────────────────
const JOB_BOARDS = [
  {
    name: "LinkedIn",
    icon: "🔗",
    buildUrl: ({ query, location, workType, datePosted }) => {
      const params = new URLSearchParams({ keywords: query, location });
      const wt = workType || [];
      if (wt.includes("Remote")) params.append("f_WT", "2");
      if (wt.includes("Hybrid")) params.append("f_WT", "3");
      if (wt.includes("On-site")) params.append("f_WT", "1");
      if (datePosted === "Past 24 hours") params.set("f_TPR", "r86400");
      else if (datePosted === "Past week") params.set("f_TPR", "r604800");
      else if (datePosted === "Past month") params.set("f_TPR", "r2592000");
      return `https://www.linkedin.com/jobs/search/?${params}`;
    },
  },
  {
    name: "Indeed",
    icon: "🔍",
    buildUrl: ({ query, location, workType, datePosted }) => {
      const params = new URLSearchParams({ q: query, l: location });
      const wt = workType || [];
      if (wt.includes("Remote")) params.set("remotejob", "032b3046-06a3-4876-8dfd-474eb5e7ed11");
      if (datePosted === "Past 24 hours") params.set("fromage", "1");
      else if (datePosted === "Past week") params.set("fromage", "7");
      else if (datePosted === "Past month") params.set("fromage", "30");
      return `https://www.indeed.com/jobs?${params}`;
    },
  },
  {
    name: "Glassdoor",
    icon: "🪟",
    buildUrl: ({ query, location }) => {
      const params = new URLSearchParams({ sc: "GD_JOB_VIEW", combinedKeyword: query, locT: "", locKeyword: location });
      return `https://www.glassdoor.com/Job/jobs.htm?${params}`;
    },
  },
  {
    name: "Welcome to the Jungle",
    icon: "🌴",
    buildUrl: ({ query, location }) => {
      const q = encodeURIComponent(query);
      const l = encodeURIComponent(location);
      return `https://www.welcometothejungle.com/en/jobs?query=${q}&refinementList%5Boffices.country_code%5D%5B%5D=CA&aroundQuery=${l}`;
    },
  },
  {
    name: "WeWorkRemotely",
    icon: "🌐",
    buildUrl: ({ query }) => {
      return `https://weworkremotely.com/remote-jobs/search?term=${encodeURIComponent(query)}`;
    },
  },
  {
    name: "a11yjobs",
    icon: "♿",
    buildUrl: ({ query }) => {
      return `https://www.a11yjobs.com/?q=${encodeURIComponent(query)}`;
    },
  },
];

function JobSearchTab({ profileHeader }) {
  const sd = profileHeader.searchDefaults || DEFAULT_PROFILE_HEADER.searchDefaults;
  const defaultRoles = sd.targetRoles?.length ? [...sd.targetRoles] : profileHeader.jobTitle ? [profileHeader.jobTitle] : [];
  const [roles, setRoles] = useState(defaultRoles);
  const [newRole, setNewRole] = useState("");
  const [location, setLocation] = useState(profileHeader.location || "");
  const [workType, setWorkType] = useState([...(sd.workType || [])]);
  const [expLevel, setExpLevel] = useState([...(sd.expLevel || [])]);
  const [salaryRange, setSalaryRange] = useState(sd.salaryRange || "Any");
  const [datePosted, setDatePosted] = useState(sd.datePosted || "Any time");
  const [customKeywords, setCustomKeywords] = useState("");

  // Sync from profile defaults when they change (e.g. after editing profile)
  useEffect(() => {
    if (!location && profileHeader.location) setLocation(profileHeader.location);
  }, [profileHeader.location]);

  useEffect(() => {
    const sd = profileHeader.searchDefaults || DEFAULT_PROFILE_HEADER.searchDefaults;
    if (sd.targetRoles?.length) setRoles([...sd.targetRoles]);
    if (sd.workType) setWorkType([...sd.workType]);
    if (sd.expLevel) setExpLevel([...sd.expLevel]);
    if (sd.salaryRange) setSalaryRange(sd.salaryRange);
    if (sd.datePosted) setDatePosted(sd.datePosted);
  }, [profileHeader.searchDefaults]);

  const addRole = () => {
    const val = newRole.trim();
    if (!val || roles.some(r => r.toLowerCase() === val.toLowerCase())) return;
    setRoles(r => [...r, val]);
    setNewRole("");
  };
  const removeRole = (idx) => setRoles(r => r.filter((_, i) => i !== idx));

  const buildQuery = (role) => {
    const parts = [role];
    if (customKeywords.trim()) parts.push(customKeywords.trim());
    if (expLevel.length > 0) parts.push(expLevel.join(" "));
    return parts.join(" ");
  };

  const searchRoles = roles.length > 0 ? roles : [""];

  return (
    <div>
      <div className="card">
        <div className="card-header"><span className="icon">🔎</span> Job Search</div>
        <p style={{ fontSize: 13, color: T.textMuted, marginBottom: 16, lineHeight: 1.6 }}>
          Generate search links across multiple job boards based on your target roles and filters.
        </p>

        <div className="field-group">
          <label>Target Roles</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
            {roles.map((r, i) => (
              <span key={i} className="badge badge-blue" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                {r}
                <button onClick={() => removeRole(i)} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", fontSize: 11, padding: 0, opacity: 0.7 }} aria-label={`Remove ${r}`}>✕</button>
              </span>
            ))}
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <input type="text" value={newRole} onChange={(e) => setNewRole(e.target.value)} placeholder="e.g. Product Manager, Front-End Architect..." style={{ flex: 1 }}
              onKeyDown={(e) => { if (e.key === "Enter") addRole(); }}
            />
            <button className="btn btn-secondary btn-sm" onClick={addRole} disabled={!newRole.trim()} style={{ flex: "none" }}>+ Add</button>
          </div>
        </div>

        <div className="field-row">
          <div style={{ flex: 1 }}>
            <label htmlFor="search-location">Location</label>
            <input type="text" id="search-location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Vancouver, BC" />
          </div>
          <CheckboxGroup label="Work Type" options={WORK_TYPES} selected={workType}
            onChange={setWorkType} />
        </div>

        <div className="field-row">
          <CheckboxGroup label="Experience Level" options={EXP_LEVELS} selected={expLevel}
            onChange={setExpLevel} />
          <div style={{ flex: 1 }}>
            <label htmlFor="search-salary">Salary Range</label>
            <select id="search-salary" value={salaryRange} onChange={(e) => setSalaryRange(e.target.value)}>
              {SALARY_RANGES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>

        <div className="field-row">
          <div style={{ flex: 1 }}>
            <label htmlFor="search-date">Date Posted</label>
            <select id="search-date" value={datePosted} onChange={(e) => setDatePosted(e.target.value)}>
              {DATE_POSTED.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div style={{ flex: 1 }}>
            <label htmlFor="search-keywords">Additional Keywords (optional)</label>
            <input type="text" id="search-keywords" value={customKeywords} onChange={(e) => setCustomKeywords(e.target.value)} placeholder="e.g. React, accessibility, SaaS..." />
          </div>
        </div>
      </div>

      {/* Generated search links */}
      {searchRoles.map((role, ri) => {
        const query = buildQuery(role || profileHeader.jobTitle || "software");
        const searchParams = { query, location, workType, datePosted, expLevel, salaryRange };
        return (
          <div key={ri} className="card">
            <div className="card-header" style={{ justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span className="icon">🎯</span> {role || "General Search"}
              </div>
              <span style={{ fontSize: 11, color: T.textDim }}>
                {[workType.length > 0 && workType.join(", "), expLevel.length > 0 && expLevel.join(", "), salaryRange !== "Any" && salaryRange, datePosted !== "Any time" && datePosted].filter(Boolean).join(" · ") || "No filters"}
              </span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {JOB_BOARDS.map((board) => {
                const url = board.buildUrl(searchParams);
                return (
                  <a
                    key={board.name}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "inline-flex", alignItems: "center", gap: 6,
                      padding: "8px 14px", fontSize: 13, fontWeight: 500,
                      background: T.elevated, border: `1px solid ${T.border}`,
                      borderRadius: T.radius, color: T.text, textDecoration: "none",
                      transition: "border-color 0.15s, background 0.15s",
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = T.accent; e.currentTarget.style.background = T.accentSoft; }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = T.border; e.currentTarget.style.background = T.elevated; }}
                  >
                    <span>{board.icon}</span> {board.name}
                  </a>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Tab: Saved Jobs ────────────────────────────────────────────────────────
const STATUSES = ["New", "Interested", "Applied", "Interviewing", "Offer", "Rejected", "Passed"];
const STATUS_COLORS = {
  New: "badge-blue", Interested: "badge-purple", Applied: "badge-amber",
  Interviewing: "badge-green", Offer: "badge-green", Rejected: "badge-red", Passed: "badge-red",
};

function SavedJobsTab({ jobs, setJobs, storageReady, onLoadJob, activeJobIdx }) {
  const [expanded, setExpanded] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearInput, setClearInput] = useState("");
  const removeJob = (idx) => {
    setJobs((prev) => prev.filter((_, i) => i !== idx));
    if (expanded === idx) setExpanded(null);
    else if (expanded > idx) setExpanded(expanded - 1);
  };
  const updateStatus = (idx, status) =>
    setJobs((prev) => prev.map((j, i) => (i === idx ? { ...j, status } : j)));
  const toggleExpand = (idx) => setExpanded(expanded === idx ? null : idx);

  if (!storageReady) {
    return <LoadingIndicator text="Loading saved jobs..." />;
  }

  if (jobs.length === 0) {
    return (
      <div className="card">
        <div className="empty-state">
          <div className="icon">📂</div>
          <p>No saved jobs yet.</p>
          <p style={{ marginTop: 4 }}>Analyze a job posting and click "Save to Tracked Jobs" to start tracking.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header" style={{ justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span className="icon">📂</span> Tracked Jobs ({jobs.length})
          <span style={{ fontSize: 11, color: T.textDim, fontWeight: 400 }}>Auto-saved</span>
        </div>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          {confirmClear ? (
            <span style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <span style={{ fontSize: 12, color: T.amber }}>Type</span>
              <input
                type="text"
                value={clearInput}
                onChange={(e) => setClearInput(e.target.value)}
                placeholder="clear all"
                autoFocus
                style={{
                  width: 90, padding: "3px 8px", fontSize: 12,
                  background: T.elevated, border: `1px solid ${T.border}`,
                  borderRadius: T.radius, color: T.text,
                  fontFamily: T.mono,
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && clearInput.toLowerCase().trim() === "clear all") {
                    setJobs([]); setConfirmClear(false); setClearInput(""); setExpanded(null);
                  } else if (e.key === "Escape") {
                    setConfirmClear(false); setClearInput("");
                  }
                }}
                aria-label="Type 'clear all' to confirm deletion"
              />
              <button
                className="btn btn-sm"
                style={{ background: T.redSoft, color: T.red, border: "none" }}
                disabled={clearInput.toLowerCase().trim() !== "clear all"}
                onClick={() => { setJobs([]); setConfirmClear(false); setClearInput(""); setExpanded(null); }}
              >
                Confirm
              </button>
              <button className="btn btn-ghost btn-sm" onClick={() => { setConfirmClear(false); setClearInput(""); }}>
                Cancel
              </button>
            </span>
          ) : (
            <>
              <button className="btn btn-ghost btn-sm" onClick={() => setConfirmClear(true)}>
                🗑 Clear All
              </button>
            </>
          )}
        </div>
      </div>
      <div className="jobs-list" role="list">
        {jobs.map((job, i) => (
          <div key={i} role="listitem">
            <div
              className="job-row"
              style={{
                cursor: "pointer",
                borderColor: activeJobIdx === i ? T.accent : expanded === i ? T.borderActive : undefined,
                background: activeJobIdx === i ? T.accentSoft : undefined,
              }}
              onClick={() => toggleExpand(i)}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleExpand(i); } }}
              tabIndex={0}
              role="button"
              aria-expanded={expanded === i}
              aria-label={`${job.title} at ${job.company}. Click to ${expanded === i ? "collapse" : "expand"} details.`}
            >
              <div>
                <div className="job-title">
                  <span style={{ marginRight: 6 }}>{expanded === i ? "▾" : "▸"}</span>
                  {job.company}{job.title ? ` — ${job.title}` : ""}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginLeft: 20, marginTop: 4 }}>
                  <span style={{ fontSize: 11, color: T.textDim }}>{job.date}</span>
                  {(() => {
                    const fmtDate = (iso) => {
                      if (!iso) return null;
                      try {
                        const d = new Date(iso);
                        const now = new Date();
                        const diffMs = now - d;
                        const diffDays = Math.floor(diffMs / 86400000);
                        if (diffDays === 0) return "today";
                        if (diffDays === 1) return "1d ago";
                        if (diffDays < 30) return `${diffDays}d ago`;
                        return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
                      } catch { return null; }
                    };
                    const steps = [
                      { label: "Analysis", done: !!job.analysis, ts: job.analysisTimestamp },
                      { label: "Research", done: !!job.research, ts: job.researchTimestamp },
                      { label: "Deep Fit", done: !!job.completeAnalysis, ts: job.completeAnalysisTimestamp },
                      { label: "Letter", done: !!job.coverLetter, ts: job.coverLetterTimestamp },
                    ];
                    const getStepClass = (step, idx) => {
                      if (!step.done) return "";
                      const priorIncomplete = steps.slice(0, idx).some(s => !s.done);
                      return priorIncomplete ? "partial" : "done";
                    };
                    return (
                      <div className="mini-stepper">
                        {steps.map((s, si) => {
                          const cls = getStepClass(s, si);
                          const prevDone = si > 0 && steps[si - 1].done && !steps.slice(0, si).some(p => !p.done);
                          const timeLabel = s.done ? fmtDate(s.ts) : null;
                          return (
                            <span key={si} style={{ display: "flex", alignItems: "center" }}>
                              {si > 0 && <span className={`mini-connector ${prevDone ? "done" : ""}`} />}
                              <span className={`mini-step ${cls}`} style={{ flexDirection: "column", padding: "3px 8px" }}>
                                <span>{s.done && "✓ "}{s.label}</span>
                                {timeLabel && <span style={{ fontSize: 8, opacity: 0.7, marginTop: -1 }}>{timeLabel}</span>}
                              </span>
                            </span>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>
              </div>
              <div>
                {job.score != null && <MatchScore score={job.score} />}
              </div>
              <div>
                <label htmlFor={`status-${i}`} className="sr-only">Status for {job.title}</label>
                <select
                  id={`status-${i}`}
                  className={`status-select badge ${STATUS_COLORS[job.status || "New"]}`}
                  value={job.status || "New"}
                  onChange={(e) => { e.stopPropagation(); updateStatus(i, e.target.value); }}
                  onClick={(e) => e.stopPropagation()}
                  style={{ background: "transparent", border: `1px solid ${T.border}` }}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={(e) => { e.stopPropagation(); onLoadJob(i); }}
                  aria-label={`Load ${job.title} at ${job.company} into all tabs`}
                  style={{ padding: "4px 12px" }}
                >
                  📂 Load
                </button>
              </div>
            </div>

            {expanded === i && (
              <div style={{ padding: "0 16px 16px", background: T.surface, border: `1px solid ${T.borderActive}`, borderTop: "none", borderRadius: `0 0 ${T.radiusLg} ${T.radiusLg}`, marginTop: -1 }}>

                {job.jobPosting && (
                  <details style={{ marginTop: 16 }}>
                    <summary style={{ fontSize: 13, fontWeight: 600, color: T.textMuted, cursor: "pointer", padding: "8px 0" }}>
                      📋 Original Job Posting
                    </summary>
                    <div style={{ fontSize: 13, color: T.textDim, whiteSpace: "pre-wrap", lineHeight: 1.6, maxHeight: 200, overflowY: "auto", padding: "8px 12px", background: T.elevated, borderRadius: T.radius, marginTop: 4 }}>
                      {job.jobPosting}
                    </div>
                  </details>
                )}

                {job.analysis && (
                  <details open style={{ marginTop: 12 }}>
                    <summary style={{ fontSize: 13, fontWeight: 600, color: T.accent, cursor: "pointer", padding: "8px 0", display: "flex", alignItems: "center", gap: 8 }}>
                      <span>🎯 Match Analysis</span>
                      {job.analysisTimestamp && <span style={{ fontSize: 10, fontWeight: 400, color: T.textDim }}>{new Date(job.analysisTimestamp).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}{job.analysisUsage ? ` (${((job.analysisUsage.input_tokens || 0) + (job.analysisUsage.output_tokens || 0)).toLocaleString()} tok)` : ""}</span>}
                    </summary>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 4 }}>
                      <div style={{ fontSize: 13 }}>
                        <div style={{ fontWeight: 600, color: T.green, marginBottom: 4 }}>Strengths</div>
                        <div style={{ whiteSpace: "pre-wrap", color: T.textMuted, lineHeight: 1.6 }}>{job.analysis.strengths}</div>
                      </div>
                      <div style={{ fontSize: 13 }}>
                        <div style={{ fontWeight: 600, color: T.amber, marginBottom: 4 }}>Gaps</div>
                        <div style={{ whiteSpace: "pre-wrap", color: T.textMuted, lineHeight: 1.6 }}>{job.analysis.gaps}</div>
                      </div>
                    </div>
                    <div style={{ marginTop: 8, fontSize: 13 }}>
                      <div style={{ fontWeight: 600, color: T.purple, marginBottom: 4 }}>Resume Suggestions</div>
                      <div style={{ whiteSpace: "pre-wrap", color: T.textMuted, lineHeight: 1.6 }}>{job.analysis.resumeSuggestions}</div>
                    </div>
                    <div style={{ marginTop: 8, fontSize: 13 }}>
                      <div style={{ fontWeight: 600, color: T.accent, marginBottom: 4 }}>Key Talking Points</div>
                      <div style={{ whiteSpace: "pre-wrap", color: T.textMuted, lineHeight: 1.6 }}>{job.analysis.talkingPoints}</div>
                    </div>
                    <div style={{ marginTop: 8 }}>
                      <span className="badge badge-blue">Template: {job.analysis.template}</span>
                    </div>
                  </details>
                )}

                {job.research && (
                  <details style={{ marginTop: 12 }}>
                    <summary style={{ fontSize: 13, fontWeight: 600, color: T.purple, cursor: "pointer", padding: "8px 0", display: "flex", alignItems: "center", gap: 8 }}>
                      <span>🔍 Company Research — {job.researchCompany || job.company}</span>
                      {job.researchTimestamp && <span style={{ fontSize: 10, fontWeight: 400, color: T.textDim }}>{new Date(job.researchTimestamp).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</span>}
                    </summary>
                    <div className="ai-output" style={{ marginTop: 4, maxHeight: 300 }}>{job.research}</div>
                  </details>
                )}

                {job.completeAnalysis && (
                  <details style={{ marginTop: 12 }}>
                    <summary style={{ fontSize: 13, fontWeight: 600, color: T.amber, cursor: "pointer", padding: "8px 0", display: "flex", alignItems: "center", gap: 8 }}>
                      <span>🔬 Complete Analysis — Refined Score: {job.completeAnalysis.refinedScore}%</span>
                      {job.completeAnalysisTimestamp && <span style={{ fontSize: 10, fontWeight: 400, color: T.textDim }}>{new Date(job.completeAnalysisTimestamp).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}{job.completeAnalysisUsage ? ` (${((job.completeAnalysisUsage.input_tokens || 0) + (job.completeAnalysisUsage.output_tokens || 0)).toLocaleString()} tok)` : ""}</span>}
                    </summary>
                    <div style={{ marginTop: 4 }}>
                      {job.completeAnalysis.scoreExplanation && (
                        <div style={{ fontSize: 12, color: T.textMuted, marginBottom: 8, lineHeight: 1.6 }}>{job.completeAnalysis.scoreExplanation}</div>
                      )}
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                        <div style={{ fontSize: 13 }}>
                          <div style={{ fontWeight: 600, color: T.green, marginBottom: 4 }}>Strengths</div>
                          <div style={{ whiteSpace: "pre-wrap", color: T.textMuted, lineHeight: 1.6 }}>{job.completeAnalysis.strengths}</div>
                        </div>
                        <div style={{ fontSize: 13 }}>
                          <div style={{ fontWeight: 600, color: T.amber, marginBottom: 4 }}>Gaps</div>
                          <div style={{ whiteSpace: "pre-wrap", color: T.textMuted, lineHeight: 1.6 }}>{job.completeAnalysis.gaps}</div>
                        </div>
                      </div>
                      <div style={{ marginTop: 8, fontSize: 13 }}>
                        <div style={{ fontWeight: 600, color: T.purple, marginBottom: 4 }}>Resume Suggestions</div>
                        <div style={{ whiteSpace: "pre-wrap", color: T.textMuted, lineHeight: 1.6 }}>{job.completeAnalysis.resumeSuggestions}</div>
                      </div>
                      <div style={{ marginTop: 8, fontSize: 13 }}>
                        <div style={{ fontWeight: 600, color: T.accent, marginBottom: 4 }}>Talking Points</div>
                        <div style={{ whiteSpace: "pre-wrap", color: T.textMuted, lineHeight: 1.6 }}>{job.completeAnalysis.talkingPoints}</div>
                      </div>
                      <div style={{ marginTop: 8, fontSize: 13 }}>
                        <div style={{ fontWeight: 600, color: T.accent, marginBottom: 4 }}>Interview Prep</div>
                        <div style={{ whiteSpace: "pre-wrap", color: T.textMuted, lineHeight: 1.6 }}>{job.completeAnalysis.interviewPrep}</div>
                      </div>
                    </div>
                  </details>
                )}

                {job.coverLetter && (
                  <details style={{ marginTop: 12 }}>
                    <summary style={{ fontSize: 13, fontWeight: 600, color: T.green, cursor: "pointer", padding: "8px 0", display: "flex", alignItems: "center", gap: 8 }}>
                      <span>✉️ Cover Letter — {job.coverLetterTemplate || "Custom"}</span>
                      {job.coverLetterTimestamp && <span style={{ fontSize: 10, fontWeight: 400, color: T.textDim }}>{new Date(job.coverLetterTimestamp).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}{job.coverLetterUsage ? ` (${((job.coverLetterUsage.input_tokens || 0) + (job.coverLetterUsage.output_tokens || 0)).toLocaleString()} tok)` : ""}</span>}
                    </summary>
                    <div className="letter-output" style={{ marginTop: 4, maxHeight: 300 }}>{job.coverLetter}</div>
                    <div style={{ marginTop: 8 }}>
                      <CopyButton text={job.coverLetter} />
                    </div>
                  </details>
                )}

                {!job.analysis && !job.research && !job.completeAnalysis && !job.coverLetter && (
                  <div style={{ padding: "16px 0", fontSize: 13, color: T.textDim }}>
                    No additional data saved yet. Load this job to start adding research and a cover letter.
                  </div>
                )}

                <div className="divider" />
                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={(e) => { e.stopPropagation(); removeJob(i); }}
                    style={{ color: T.red }}
                    aria-label={`Delete ${job.title} at ${job.company}`}
                  >
                    🗑 Delete This Job
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main App ───────────────────────────────────────────────────────────────
const TABS = [
  { id: "analyze", label: "Initial Analysis", icon: "⚡" },
  { id: "research", label: "Company Research", icon: "🔍" },
  { id: "complete", label: "Complete Analysis", icon: "🔬" },
  { id: "letter", label: "Cover Letter", icon: "✉️" },
];

export default function JobSearchApp() {
  const [activeTab, setActiveTab] = useState("analyze");
  const [savedJobs, setSavedJobs] = useState([]);
  const [storageReady, setStorageReady] = useState(false);

  // ─── Token usage tracking ───────────────────────────────────────────────
  const [tokenUsage, setTokenUsage] = useState({ totalInput: 0, totalOutput: 0, calls: 0 });
  const trackUsage = useCallback((usage) => {
    if (!usage) return;
    setTokenUsage((prev) => ({
      totalInput: prev.totalInput + (usage.input_tokens || 0),
      totalOutput: prev.totalOutput + (usage.output_tokens || 0),
      calls: prev.calls + 1,
    }));
  }, []);

  // ─── Lifted state: Initial Analysis tab ──────────────────────────────────
  const [analyzeInput, setAnalyzeInput] = useState("");
  const [analyzeLoading, setAnalyzeLoading] = useState(false);
  const [analyzeResult, setAnalyzeResult] = useState(null);
  const [analyzeError, setAnalyzeError] = useState(null);
  const [analyzeCompany, setAnalyzeCompany] = useState("");
  const [analyzeJobTitle, setAnalyzeJobTitle] = useState("");

  // ─── Lifted state: Research tab ─────────────────────────────────────────
  const [researchLoading, setResearchLoading] = useState(false);
  const [researchResult, setResearchResult] = useState(null);
  const [researchError, setResearchError] = useState(null);

  // ─── Lifted state: Complete Analysis tab ────────────────────────────────
  const [completeLoading, setCompleteLoading] = useState(false);
  const [completeResult, setCompleteResult] = useState(null);
  const [completeError, setCompleteError] = useState(null);

  // ─── Lifted state: Cover Letter tab ─────────────────────────────────────
  const [clTemplate, setClTemplate] = useState("Product Manager");
  const [clJobPosting, setClJobPosting] = useState("");
  const [clCompanyName, setClCompanyName] = useState("");
  const [clNotes, setClNotes] = useState("");
  const [clLoading, setClLoading] = useState(false);
  const [clLetter, setClLetter] = useState(null);
  const [clError, setClError] = useState(null);

  // ─── Active job tracking (which saved job is loaded into tabs) ──────────
  const [activeJobIdx, setActiveJobIdx] = useState(null);
  const activeJob = activeJobIdx !== null ? savedJobs[activeJobIdx] : null;

  // ─── Profile header (editable, persisted) ───────────────────────────────
  const [profileHeader, setProfileHeader] = useState(DEFAULT_PROFILE_HEADER);

  // ─── Load all state from persistent storage on mount ────────────────────
  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [jobsResult, stateResult, profileResult] = await Promise.allSettled([
          window.storage.get("saved-jobs"),
          window.storage.get("app-state"),
          window.storage.get("profile-header"),
        ]);
        if (cancelled) return;

        // Restore saved jobs
        if (jobsResult.status === "fulfilled" && jobsResult.value?.value) {
          setSavedJobs(JSON.parse(jobsResult.value.value));
        }

        // Restore profile header
        if (profileResult.status === "fulfilled" && profileResult.value?.value) {
          const { email: _legacyEmail, ...cleanProfile } = JSON.parse(profileResult.value.value);
          setProfileHeader({ ...DEFAULT_PROFILE_HEADER, ...cleanProfile });
        }

        // Restore app state
        if (stateResult.status === "fulfilled" && stateResult.value?.value) {
          const s = JSON.parse(stateResult.value.value);
          if (s.activeTab) setActiveTab(s.activeTab);
          if (s.analyzeInput) setAnalyzeInput(s.analyzeInput);
          if (s.analyzeResult) setAnalyzeResult(s.analyzeResult);
          // Restore company/jobTitle — migrate from old researchCompany if present
          if (s.analyzeCompany) setAnalyzeCompany(s.analyzeCompany);
          else if (s.researchCompany) setAnalyzeCompany(s.researchCompany);
          if (s.analyzeJobTitle) setAnalyzeJobTitle(s.analyzeJobTitle);
          if (s.researchResult) setResearchResult(s.researchResult);
          if (s.completeResult) setCompleteResult(s.completeResult);
          if (s.clTemplate) setClTemplate(s.clTemplate);
          if (s.clJobPosting) setClJobPosting(s.clJobPosting);
          if (s.clCompanyName) setClCompanyName(s.clCompanyName);
          if (s.clNotes) setClNotes(s.clNotes);
          if (s.clLetter) setClLetter(s.clLetter);
          if (s.activeJobIdx != null) setActiveJobIdx(s.activeJobIdx);
        }
      } catch (e) {
        console.log("No saved state found, starting fresh");
      } finally {
        if (!cancelled) setStorageReady(true);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  // ─── Persist saved jobs whenever they change ────────────────────────────
  useEffect(() => {
    if (!storageReady) return;
    window.storage.set("saved-jobs", JSON.stringify(savedJobs)).catch(
      (e) => console.error("Failed to persist saved jobs:", e)
    );
  }, [savedJobs, storageReady]);

  // ─── Persist profile header whenever it changes ─────────────────────────
  useEffect(() => {
    if (!storageReady) return;
    window.storage.set("profile-header", JSON.stringify(profileHeader)).catch(
      (e) => console.error("Failed to persist profile header:", e)
    );
  }, [profileHeader, storageReady]);

  // ─── Debounced persist of app state ─────────────────────────────────────
  const saveTimerRef = useRef(null);
  useEffect(() => {
    if (!storageReady) return;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      const appState = {
        activeTab,
        analyzeInput,
        analyzeResult,
        analyzeCompany,
        analyzeJobTitle,
        researchResult,
        completeResult,
        clTemplate,
        clJobPosting,
        clCompanyName,
        clNotes,
        clLetter,
        activeJobIdx,
      };
      window.storage.set("app-state", JSON.stringify(appState)).catch(
        (e) => console.error("Failed to persist app state:", e)
      );
    }, 800);
    return () => { if (saveTimerRef.current) clearTimeout(saveTimerRef.current); };
  }, [
    storageReady, activeTab, analyzeInput, analyzeResult,
    analyzeCompany, analyzeJobTitle, researchResult, completeResult, clTemplate, clJobPosting,
    clCompanyName, clNotes, clLetter, activeJobIdx,
  ]);

  const saveJob = useCallback((job) => {
    setSavedJobs((prev) => [{ ...job, status: "New" }, ...prev]);
    // New job is prepended at index 0, so adjust activeJobIdx
    setActiveJobIdx((prev) => prev !== null ? prev + 1 : null);
  }, []);

  const attachResearch = useCallback((jobIdx, research, companyName) => {
    setSavedJobs((prev) => prev.map((j, i) =>
      i === jobIdx ? { ...j, research, researchCompany: companyName, researchTimestamp: new Date().toISOString() } : j
    ));
  }, []);

  const attachLetter = useCallback((jobIdx, letter, templateName, companyName, usage) => {
    setSavedJobs((prev) => prev.map((j, i) =>
      i === jobIdx ? { ...j, coverLetter: letter, coverLetterTemplate: templateName, coverLetterTimestamp: new Date().toISOString(), coverLetterUsage: usage || null } : j
    ));
  }, []);

  // ─── Load a saved job into all tabs at once ──────────────────────────────
  const loadJob = useCallback((jobIdx) => {
    const job = savedJobs[jobIdx];
    if (!job) return;
    setActiveJobIdx(jobIdx);

    // ── Initial Analysis tab ──
    setAnalyzeInput(job.jobPosting || "");
    setAnalyzeCompany(job.company || "");
    const loadedTitle = job.title && job.title !== "Unknown Role" ? job.title
      : job.analysis?.title && job.analysis.title !== "Unknown Role" ? job.analysis.title
      : "";
    setAnalyzeJobTitle(loadedTitle);
    setAnalyzeResult(job.analysis ? {
      raw: job.analysis.raw || "",
      details: job.analysis.details || "",
      score: job.score || 50,
      strengths: job.analysis.strengths || "",
      gaps: job.analysis.gaps || "",
      title: job.title,
      company: job.company,
    } : null);
    setAnalyzeError(null);

    // ── Company Research tab ──
    setResearchResult(job.research || null);
    setResearchError(null);

    // ── Complete Analysis tab ──
    setCompleteResult(job.completeAnalysis || null);
    setCompleteError(null);

    // ── Cover Letter tab ──
    setClJobPosting(job.jobPosting || "");
    setClCompanyName("");
    // Use template from complete analysis if available, fall back to old analysis template
    const templateSource = job.completeAnalysis?.template || job.analysis?.template || job.coverLetterTemplate || "Product Manager";
    const tplRoles = (profileHeader.coverLetterTemplates || DEFAULT_PROFILE_HEADER.coverLetterTemplates).map(t => t.role);
    const matchedTpl = tplRoles.find(t => templateSource.toLowerCase().includes(t.toLowerCase()));
    setClTemplate(matchedTpl || tplRoles[0] || "Product Manager");
    setClLetter(job.coverLetter || null);
    setClNotes("");
    setClError(null);

    setActiveTab("analyze");
  }, [savedJobs, profileHeader]);

  // ─── Update fields on an existing saved job ─────────────────────────────
  const updateJob = useCallback((jobIdx, updates) => {
    setSavedJobs((prev) => prev.map((j, i) =>
      i === jobIdx ? { ...j, ...updates } : j
    ));
  }, []);

  // ─── Export / Import all user data ──────────────────────────────────────
  const [showDataMenu, setShowDataMenu] = useState(false);
  const [importError, setImportError] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetInput, setResetInput] = useState("");
  const fileInputRef = useRef(null);
  const dataMenuRef = useRef(null);

  const doReset = useCallback(async () => {
    // Clear in-memory state first
    setSavedJobs([]);
    setProfileHeader(DEFAULT_PROFILE_HEADER);
    setAnalyzeInput(""); setAnalyzeResult(null); setAnalyzeError(null);
    setAnalyzeCompany(""); setAnalyzeJobTitle("");
    setResearchResult(null); setResearchError(null);
    setCompleteResult(null); setCompleteError(null);
    setClTemplate(""); setClJobPosting(""); setClCompanyName("");
    setClNotes(""); setClLetter(null); setClError(null);
    setActiveJobIdx(null);
    setActiveTab("analyze");
    setShowDataMenu(false);
    setConfirmReset(false);
    setResetInput("");
    // Overwrite storage with empty data
    try {
      await Promise.allSettled([
        window.storage.set("saved-jobs", JSON.stringify([])),
        window.storage.set("app-state", JSON.stringify({})),
        window.storage.set("profile-header", JSON.stringify(DEFAULT_PROFILE_HEADER)),
      ]);
    } catch (e) { /* ignore */ }
  }, []);

  // Close data menu on click outside
  useEffect(() => {
    if (!showDataMenu) return;
    const handler = (e) => {
      if (dataMenuRef.current && !dataMenuRef.current.contains(e.target)) {
        setShowDataMenu(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showDataMenu]);

  const exportAllData = useCallback(() => {
    const data = {
      version: 1,
      exportedAt: new Date().toISOString(),
      profile: profileHeader,
      savedJobs,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `jibbyjobber-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setShowDataMenu(false);
  }, [profileHeader, savedJobs]);

  const handleImport = useCallback((e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const data = JSON.parse(evt.target.result);
        if (!data || typeof data !== "object") throw new Error("Invalid file format");

        // Support both old format (jobs-only array) and new format (versioned object)
        if (Array.isArray(data)) {
          setSavedJobs(data);
          await window.storage.set("saved-jobs", JSON.stringify(data)).catch(() => {});
        } else {
          if (data.profile) {
            const { email: _legacyEmail, ...cleanProfile } = data.profile;
            const merged = { ...DEFAULT_PROFILE_HEADER, ...cleanProfile };
            setProfileHeader(merged);
            await window.storage.set("profile-header", JSON.stringify(merged)).catch(() => {});
          }
          if (data.savedJobs && Array.isArray(data.savedJobs)) {
            setSavedJobs(data.savedJobs);
            await window.storage.set("saved-jobs", JSON.stringify(data.savedJobs)).catch(() => {});
          }
        }
        setShowDataMenu(false);
        // Navigate to saved jobs if profile is complete, otherwise profile
        const imported = data.profile ? { ...DEFAULT_PROFILE_HEADER, ...data.profile } : null;
        setActiveTab(imported && isProfileComplete(imported) ? "saved" : "profile");
      } catch (err) {
        setImportError(err.message || "Failed to parse file");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }, []);

  // ─── Step completion status ─────────────────────────────────────────────
  const stepCompleted = {
    analyze: !!analyzeResult,
    research: !!researchResult,
    complete: !!completeResult,
    letter: !!clLetter,
  };
  const stepStatus = {};
  let allPriorDone = true;
  TABS.forEach((tab) => {
    if (allPriorDone) {
      stepStatus[tab.id] = stepCompleted[tab.id] ? "completed" : "unlocked";
      if (!stepCompleted[tab.id]) allPriorDone = false;
    } else {
      stepStatus[tab.id] = "locked";
    }
  });
  if (stepStatus["analyze"] === "locked") stepStatus["analyze"] = "unlocked";

  // Keyboard navigation for tabs
  const handleTabKeyDown = useCallback((e) => {
    const idx = TABS.findIndex((t) => t.id === activeTab);
    let newIdx = idx;
    if (e.key === "ArrowRight") newIdx = (idx + 1) % TABS.length;
    else if (e.key === "ArrowLeft") newIdx = (idx - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") newIdx = 0;
    else if (e.key === "End") newIdx = TABS.length - 1;
    else return;
    e.preventDefault();
    const targetId = TABS[newIdx].id;
    if (stepStatus[targetId] !== "locked") {
      setActiveTab(targetId);
    }
  }, [activeTab, stepStatus]);

  return (
    <>
      <style>{css}</style>
      <div className="app">
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleImport}
          style={{ display: "none" }}
          aria-label="Select backup file to import"
        />
        <header className="header">
          <div className="header-icon" aria-hidden="true">🎯</div>
          <div style={{ flex: 1 }}>
            <h1>Jibby Jobber</h1>
            <p>AI-powered job analysis, research & cover letter generation</p>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button
              className={`btn ${activeTab === "search" ? "btn-primary" : "btn-secondary"}`}
              onClick={() => { setActiveTab(activeTab === "search" ? "analyze" : "search"); setShowDataMenu(false); }}
              style={{ whiteSpace: "nowrap" }}
              aria-label="Job Search"
            >
              🔎 Search
            </button>
            <button
              className={`btn ${activeTab === "saved" ? "btn-primary" : "btn-secondary"}`}
              onClick={() => { setActiveTab(activeTab === "saved" ? "analyze" : "saved"); setShowDataMenu(false); }}
              style={{ position: "relative", whiteSpace: "nowrap" }}
              aria-label={`Saved Jobs${savedJobs.length ? ` (${savedJobs.length})` : ""}`}
            >
              📂 Saved Jobs
              {savedJobs.length > 0 && (
                <span style={{ marginLeft: 6, display: "inline-flex", alignItems: "center", justifyContent: "center", minWidth: 20, height: 20, borderRadius: 99, background: T.accent, color: "white", fontSize: 11, fontWeight: 700, padding: "0 6px" }}>{savedJobs.length}</span>
              )}
            </button>
            <button
              className={`btn ${activeTab === "profile" ? "btn-primary" : "btn-secondary"}`}
              onClick={() => { setActiveTab(activeTab === "profile" ? "analyze" : "profile"); setShowDataMenu(false); }}
              style={{ whiteSpace: "nowrap" }}
              aria-label="My Profile"
            >
              👤 Profile
            </button>
            <div style={{ position: "relative" }} ref={dataMenuRef}>
              <button
                className={`btn btn-ghost`}
                onClick={() => setShowDataMenu(!showDataMenu)}
                style={{ whiteSpace: "nowrap", padding: "8px 12px" }}
                aria-label="Settings"
                aria-expanded={showDataMenu}
              >
                ⚙️
              </button>
              {showDataMenu && (
                <div style={{
                  position: "absolute", right: 0, top: "100%", marginTop: 4,
                  background: T.surface, border: `1px solid ${T.border}`,
                  borderRadius: T.radiusLg, padding: 8, minWidth: 200,
                  boxShadow: "0 8px 24px rgba(0,0,0,0.3)", zIndex: 100,
                }}>
                  <div style={{ fontSize: 11, color: T.textDim, padding: "4px 10px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Data</div>
                  <button
                    className="btn btn-ghost"
                    style={{ width: "100%", textAlign: "left", padding: "8px 10px", fontSize: 13, justifyContent: "flex-start", borderRadius: T.radius }}
                    onClick={exportAllData}
                  >
                    📥 Export All Data
                  </button>
                  <button
                    className="btn btn-ghost"
                    style={{ width: "100%", textAlign: "left", padding: "8px 10px", fontSize: 13, justifyContent: "flex-start", borderRadius: T.radius }}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    📤 Import Data
                  </button>
                  {importError && (
                    <div style={{ padding: "6px 10px", fontSize: 11, color: T.red }}>{importError}</div>
                  )}
                  <div className="divider" style={{ margin: "6px 0" }} />
                  {!confirmReset ? (
                    <button
                      className="btn btn-ghost"
                      style={{ width: "100%", textAlign: "left", padding: "8px 10px", fontSize: 13, justifyContent: "flex-start", borderRadius: T.radius, color: T.red }}
                      onClick={() => setConfirmReset(true)}
                    >
                      🗑 Reset All Data
                    </button>
                  ) : (
                    <div style={{ padding: "8px 10px" }}>
                      <div style={{ fontSize: 12, color: T.red, marginBottom: 6, lineHeight: 1.4 }}>
                        This will permanently delete your profile, all tracked jobs, and session data.
                      </div>
                      <div style={{ fontSize: 11, color: T.textMuted, marginBottom: 6 }}>Type <strong style={{ color: T.red }}>reset</strong> to confirm:</div>
                      <input
                        type="text"
                        value={resetInput}
                        onChange={(e) => setResetInput(e.target.value)}
                        autoFocus
                        placeholder="reset"
                        style={{
                          width: "100%", padding: "6px 10px", fontSize: 12, marginBottom: 8,
                          background: T.elevated, border: `1px solid ${T.border}`,
                          borderRadius: T.radius, color: T.text, fontFamily: T.mono,
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && resetInput.trim().toLowerCase() === "reset") doReset();
                          if (e.key === "Escape") { setConfirmReset(false); setResetInput(""); }
                        }}
                      />
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          className="btn btn-sm"
                          style={{ background: T.redSoft, color: T.red, border: "none" }}
                          disabled={resetInput.trim().toLowerCase() !== "reset"}
                          onClick={doReset}
                        >
                          Confirm
                        </button>
                        <button className="btn btn-ghost btn-sm" onClick={() => { setConfirmReset(false); setResetInput(""); }}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                  <div className="divider" style={{ margin: "6px 0" }} />
                  <div style={{ padding: "4px 10px", fontSize: 11, color: T.textDim, lineHeight: 1.4 }}>
                    Export saves your profile and all tracked jobs. Import replaces current data.
                  </div>
                  {tokenUsage.calls > 0 && (
                    <>
                      <div className="divider" style={{ margin: "6px 0" }} />
                      <div style={{ fontSize: 11, color: T.textDim, padding: "4px 10px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Session Usage</div>
                      <div style={{ padding: "4px 10px", fontSize: 11, color: T.textMuted, lineHeight: 1.8 }}>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span>API calls</span>
                          <span style={{ color: T.text, fontWeight: 500 }}>{tokenUsage.calls}</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span>Input tokens</span>
                          <span style={{ color: T.text, fontWeight: 500, fontFamily: T.mono }}>{tokenUsage.totalInput.toLocaleString()}</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span>Output tokens</span>
                          <span style={{ color: T.text, fontWeight: 500, fontFamily: T.mono }}>{tokenUsage.totalOutput.toLocaleString()}</span>
                        </div>
                        <div className="divider" style={{ margin: "4px 0" }} />
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span>Est. cost</span>
                          <span style={{ color: T.accent, fontWeight: 600, fontFamily: T.mono }}>
                            ${((tokenUsage.totalInput * 3 + tokenUsage.totalOutput * 15) / 1_000_000).toFixed(4)}
                          </span>
                        </div>
                        <div style={{ fontSize: 10, color: T.textDim, marginTop: 2 }}>
                          Sonnet 4 pricing: $3/M input, $15/M output
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        <nav className="tabs" role="tablist" aria-label="Job search workflow" onKeyDown={handleTabKeyDown}
          style={{ display: (activeTab === "saved" || activeTab === "profile" || activeTab === "search" || !isProfileComplete(profileHeader)) ? "none" : undefined }}
        >
          {TABS.map((tab, i) => {
            const status = stepStatus[tab.id];
            const isActive = activeTab === tab.id;
            const isCompleted = status === "completed";
            const isLocked = status === "locked";
            return (
              <button
                key={tab.id}
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={isActive}
                aria-controls={`panel-${tab.id}`}
                aria-disabled={isLocked}
                tabIndex={isActive ? 0 : -1}
                className={`step ${isActive ? "active" : ""} ${isCompleted ? "completed" : ""} ${!isLocked ? "unlocked" : ""}`}
                onClick={() => { if (!isLocked) setActiveTab(tab.id); }}
                disabled={isLocked}
              >
                <span className="step-number">
                  {isCompleted ? "✓" : i + 1}
                </span>
                <span className="step-label">{tab.label}</span>
                <span className="step-connector" />
              </button>
            );
          })}
        </nav>

        {/* Loading state while storage initializes */}
        {!storageReady && activeTab !== "profile" && activeTab !== "saved" && (
          <LoadingIndicator text="Loading your data..." />
        )}

        {/* Setup prompt for first-run / empty profile */}
        {storageReady && !isProfileComplete(profileHeader) && activeTab !== "profile" && activeTab !== "saved" && (
          <div className="card" style={{ textAlign: "center", padding: "48px 24px" }}>
            <div style={{ fontSize: 48, marginBottom: 16, opacity: 0.6 }}>👤</div>
            <h2 style={{ fontSize: 18, fontWeight: 600, color: T.text, marginBottom: 8 }}>Set up your profile to get started</h2>
            <p style={{ fontSize: 14, color: T.textMuted, lineHeight: 1.6, maxWidth: 480, margin: "0 auto 24px" }}>
              The Jibby Jobber uses your profile to analyze job postings, generate research prompts, and write cover letters tailored to your background. Add at least your name, a professional summary, one work experience entry, and some skills.
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <button className="btn btn-primary" onClick={() => setActiveTab("profile")}>
                👤 Set Up Profile
              </button>
              <button className="btn btn-secondary" onClick={() => fileInputRef.current?.click()}>
                📤 Import Backup
              </button>
            </div>
            <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 20, flexWrap: "wrap" }}>
              <span className={`badge ${profileHeader.name?.trim() ? "badge-green" : "badge-red"}`}>
                {profileHeader.name?.trim() ? "✓" : "✕"} Name
              </span>
              <span className={`badge ${profileHeader.summary?.trim() ? "badge-green" : "badge-red"}`}>
                {profileHeader.summary?.trim() ? "✓" : "✕"} Summary
              </span>
              <span className={`badge ${profileHeader.experience?.length ? "badge-green" : "badge-red"}`}>
                {profileHeader.experience?.length ? "✓" : "✕"} Experience
              </span>
              <span className={`badge ${profileHeader.skills?.length ? "badge-green" : "badge-red"}`}>
                {profileHeader.skills?.length ? "✓" : "✕"} Skills
              </span>
            </div>
          </div>
        )}

        {storageReady && activeJob && activeTab !== "saved" && activeTab !== "profile" && activeTab !== "search" && isProfileComplete(profileHeader) && (
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "8px 14px", marginBottom: 16,
            background: T.accentSoft, border: `1px solid ${T.accent}33`,
            borderRadius: T.radius, fontSize: 12,
          }}>
            <span style={{ color: T.text }}>
              <span style={{ fontWeight: 600 }}>Working on:</span>{" "}
              {activeJob.title} at {activeJob.company}
              <span style={{ color: T.textMuted, marginLeft: 8 }}>
                (results will auto-attach)
              </span>
            </span>
            <button
              className="btn btn-ghost btn-sm"
              style={{ padding: "2px 10px", fontSize: 11 }}
              onClick={() => setActiveJobIdx(null)}
            >
              ✕ Clear
            </button>
          </div>
        )}

        {storageReady && isProfileComplete(profileHeader) && (<>
        <div
          role="tabpanel"
          id="panel-analyze"
          aria-labelledby="tab-analyze"
          hidden={activeTab !== "analyze"}
        >
          <AnalyzeTab
            onSaveJob={saveJob}
            input={analyzeInput} setInput={setAnalyzeInput}
            loading={analyzeLoading} setLoading={setAnalyzeLoading}
            result={analyzeResult} setResult={setAnalyzeResult}
            error={analyzeError} setError={setAnalyzeError}
            activeJobIdx={activeJobIdx} onUpdateJob={updateJob}
            company={analyzeCompany} setCompany={setAnalyzeCompany}
            jobTitle={analyzeJobTitle} setJobTitle={setAnalyzeJobTitle}
            timestamp={activeJob?.analysisTimestamp}
            usage={activeJob?.analysisUsage}
            profileHeader={profileHeader}
            onTokenUsage={trackUsage}
          />
        </div>

        <div
          role="tabpanel"
          id="panel-research"
          aria-labelledby="tab-research"
          hidden={activeTab !== "research"}
        >
          <ResearchTab
            company={analyzeCompany} jobTitle={analyzeJobTitle}
            loading={researchLoading} setLoading={setResearchLoading}
            result={researchResult} setResult={setResearchResult}
            error={researchError} setError={setResearchError}
            activeJobIdx={activeJobIdx} onAttachResearch={attachResearch}
            timestamp={activeJob?.researchTimestamp}
            profileHeader={profileHeader}
          />
        </div>

        <div
          role="tabpanel"
          id="panel-complete"
          aria-labelledby="tab-complete"
          hidden={activeTab !== "complete"}
        >
          <CompleteAnalysisTab
            analyzeResult={analyzeResult} analyzeInput={analyzeInput}
            researchResult={researchResult}
            result={completeResult} setResult={setCompleteResult}
            loading={completeLoading} setLoading={setCompleteLoading}
            error={completeError} setError={setCompleteError}
            activeJobIdx={activeJobIdx} onUpdateJob={updateJob}
            company={analyzeCompany} jobTitle={analyzeJobTitle}
            timestamp={activeJob?.completeAnalysisTimestamp}
            usage={activeJob?.completeAnalysisUsage}
            profileHeader={profileHeader}
            onTokenUsage={trackUsage}
          />
        </div>

        <div
          role="tabpanel"
          id="panel-letter"
          aria-labelledby="tab-letter"
          hidden={activeTab !== "letter"}
        >
          <CoverLetterTab
            template={clTemplate} setTemplate={setClTemplate}
            notes={clNotes} setNotes={setClNotes}
            loading={clLoading} setLoading={setClLoading}
            letter={clLetter} setLetter={setClLetter}
            error={clError} setError={setClError}
            onAttachLetter={attachLetter}
            activeJobIdx={activeJobIdx}
            analyzeInput={analyzeInput}
            analyzeCompany={analyzeCompany}
            researchBrief={researchResult || (activeJob?.research) || null}
            completeResult={completeResult}
            timestamp={activeJob?.coverLetterTimestamp}
            usage={activeJob?.coverLetterUsage}
            templatesList={profileHeader.coverLetterTemplates || DEFAULT_PROFILE_HEADER.coverLetterTemplates}
            profileHeader={profileHeader}
            onTokenUsage={trackUsage}
          />
        </div>
        </>)}

        <div
          role="tabpanel"
          id="panel-saved"
          aria-labelledby="tab-saved"
          hidden={activeTab !== "saved"}
        >
          <SavedJobsTab jobs={savedJobs} setJobs={setSavedJobs} storageReady={storageReady} onLoadJob={loadJob} activeJobIdx={activeJobIdx} />
        </div>

        <div
          role="tabpanel"
          id="panel-search"
          aria-labelledby="tab-search"
          hidden={activeTab !== "search"}
        >
          <JobSearchTab profileHeader={profileHeader} />
        </div>

        <div
          role="tabpanel"
          id="panel-profile"
          aria-labelledby="tab-profile"
          hidden={activeTab !== "profile"}
        >
          <ProfileTab profileHeader={profileHeader} setProfileHeader={setProfileHeader} />
        </div>
      </div>
    </>
  );
}
