import { useEffect, useMemo, useState } from "react";
import Editor from "react-simple-code-editor";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Prism from "prismjs";
import "prismjs/themes/prism.css";
import "prismjs/components/prism-javascript";
import "prismjs/components/prism-typescript";
import "prismjs/components/prism-python";
import "prismjs/components/prism-java";
import "prismjs/components/prism-c";
import "prismjs/components/prism-cpp";
import "./App.css";
import { useTheme } from "./context/ThemeContext";

const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
const HISTORY_KEY = "code-review-history-v2";
const PROFILE_KEY = "code-review-profile";
const MAX_FILE_SIZE = 250_000;

const EXTENSIONS = {
  js: "javascript", jsx: "javascript", ts: "typescript", tsx: "typescript",
  py: "python", java: "java", c: "c", h: "c", cpp: "cpp", cc: "cpp", hpp: "cpp",
};

const LANGUAGES = [
  ["javascript", "JavaScript"], ["typescript", "TypeScript"], ["python", "Python"],
  ["java", "Java"], ["c", "C"], ["cpp", "C++"],
];

const EMPTY_SCORES = {
  overall: 0, readability: 0, performance: 0, security: 0, maintainability: 0, bestPractices: 0,
};

function readStoredJson(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

function languageForName(name = "") {
  return EXTENSIONS[name.split(".").pop().toLowerCase()] || "javascript";
}

function githubRawUrl(value) {
  const url = new URL(value);
  if (url.hostname === "raw.githubusercontent.com") return url.toString();
  if (url.hostname !== "github.com") throw new Error("Use a github.com public file URL.");
  const parts = url.pathname.split("/").filter(Boolean);
  if (parts.length < 5 || parts[2] !== "blob") {
    throw new Error("Open a file on GitHub and copy its URL (it must contain /blob/). ");
  }
  const [owner, repo, , branch, ...path] = parts;
  return `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${path.join("/")}`;
}

function App() {
  const { dark, toggleTheme } = useTheme();
  const [code, setCode] = useState(`function greet(name) {
  console.log("Hello " + name);
}

greet("Rachit");`);
  const [language, setLanguage] = useState("javascript");
  const [mode, setMode] = useState("standard");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [githubUrl, setGithubUrl] = useState("");
  const [historyOpen, setHistoryOpen] = useState(false);
  const [history, setHistory] = useState(() => readStoredJson(HISTORY_KEY, []));
  const [profile, setProfile] = useState(() => readStoredJson(PROFILE_KEY, { name: "Developer" }));

  const grammar = useMemo(() => Prism.languages[language] || Prism.languages.javascript, [language]);

  useEffect(() => localStorage.setItem(HISTORY_KEY, JSON.stringify(history)), [history]);
  useEffect(() => localStorage.setItem(PROFILE_KEY, JSON.stringify(profile)), [profile]);

  async function loadFile(file) {
    if (!file) return;
    if (file.size > MAX_FILE_SIZE) return setError("Files must be smaller than 250 KB.");
    setCode(await file.text());
    setLanguage(languageForName(file.name));
    setResult(null);
    setError("");
  }

  async function importGithubFile() {
    try {
      setError("");
      const rawUrl = githubRawUrl(githubUrl.trim());
      const response = await fetch(rawUrl);
      if (!response.ok) throw new Error("GitHub file could not be downloaded. It must be public.");
      const content = await response.text();
      if (content.length > MAX_FILE_SIZE) throw new Error("GitHub file must be smaller than 250 KB.");
      setCode(content);
      setLanguage(languageForName(new URL(rawUrl).pathname));
      setResult(null);
    } catch (importError) {
      setError(importError.message || "Unable to import the GitHub file.");
    }
  }

  async function reviewCode() {
    if (!code.trim()) return setError("Paste, drop, or import some code before starting a review.");
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE}/ai/get-review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, language, mode }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.message || "The review service returned an error.");
      setResult(payload);
      const item = {
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        createdAt: new Date().toISOString(),
        name: `${payload.language} review`, code, result: payload, saved: false,
      };
      setHistory((items) => [item, ...items].slice(0, 40));
    } catch (reviewError) {
      setError(reviewError.message || "Unable to review code.");
    } finally {
      setLoading(false);
    }
  }

  function openHistoryItem(item) {
    setCode(item.code);
    setLanguage(item.result.language || "javascript");
    setMode(item.result.mode || "standard");
    setResult(item.result);
    setError("");
    setHistoryOpen(false);
  }

  function toggleSaved(id) {
    setHistory((items) => items.map((item) => item.id === id ? { ...item, saved: !item.saved } : item));
  }

  async function downloadPdf() {
    if (!result) return;
    const { default: jsPDF } = await import("jspdf");
    const pdf = new jsPDF();
    pdf.setFontSize(18);
    pdf.text("Code Review Report", 18, 18);
    pdf.setFontSize(11);
    const summary = [
      `Language: ${result.language}`, `Mode: ${result.mode}`, `Overall: ${result.scores.overall}/100`,
      `Readability: ${result.scores.readability}/10`, `Performance: ${result.scores.performance}/10`,
      `Security: ${result.scores.security}/10`, `Maintainability: ${result.scores.maintainability}/10`,
      `Best practices: ${result.scores.bestPractices}/10`, "", result.review.replace(/[#*`]/g, ""),
    ].join("\n");
    pdf.text(pdf.splitTextToSize(summary, 175), 18, 30);
    pdf.save("code-review-report.pdf");
  }

  function exportReview() {
    if (!result) return;
    const blob = new Blob([JSON.stringify({ code, result }, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "code-review.json";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  const scores = result?.scores || EMPTY_SCORES;

  return (
    <main className={`app-shell ${dark ? "theme-dark" : "theme-light"}`}>
      <header className="topbar">
        <div><p className="eyebrow">Free · Private · No API key</p><h1>Code Review Studio</h1></div>
        <div className="topbar-actions">
          <label className="profile-field"><span>Profile</span><input aria-label="Profile name" value={profile.name} maxLength={32} onChange={(event) => setProfile({ name: event.target.value })} /></label>
          <button className="secondary-button" onClick={() => setHistoryOpen(true)}>History ({history.length})</button>
          <button className="secondary-button" onClick={toggleTheme}>{dark ? "Light mode" : "Dark mode"}</button>
        </div>
      </header>

      <section className="workspace">
        <div className="editor-panel">
          <div className="panel-toolbar">
            <label>Language<select value={language} onChange={(event) => setLanguage(event.target.value)}>{LANGUAGES.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>
            <label>Review mode<select value={mode} onChange={(event) => setMode(event.target.value)}><option value="standard">Balanced</option><option value="strict">Strict</option><option value="security">Security focus</option></select></label>
          </div>
          <div className="github-import">
            <input aria-label="Public GitHub file URL" placeholder="Paste a public GitHub file URL" value={githubUrl} onChange={(event) => setGithubUrl(event.target.value)} />
            <button className="secondary-button" onClick={importGithubFile} disabled={!githubUrl.trim()}>Import file</button>
          </div>
          <div className={`drop-editor ${dragging ? "is-dragging" : ""}`} onDragEnter={(event) => { event.preventDefault(); setDragging(true); }} onDragOver={(event) => event.preventDefault()} onDragLeave={(event) => { event.preventDefault(); setDragging(false); }} onDrop={(event) => { event.preventDefault(); setDragging(false); loadFile(event.dataTransfer.files[0]); }}>
            {dragging && <div className="drop-message">Drop the code file here</div>}
            <Editor value={code} onValueChange={setCode} highlight={(value) => Prism.highlight(value, grammar, language)} padding={18} textareaClassName="code-textarea" style={{ fontFamily: '"SFMono-Regular", Consolas, "Liberation Mono", monospace', fontSize: 15, lineHeight: 1.65, minHeight: "520px" }} />
          </div>
          <div className="editor-actions">
            <label className="file-button">Upload or drop file<input type="file" accept=".js,.jsx,.ts,.tsx,.py,.java,.c,.h,.cpp,.cc,.hpp" onChange={(event) => loadFile(event.target.files[0])} /></label>
            <button className="primary-button" onClick={reviewCode} disabled={loading}>{loading ? "Reviewing locally…" : "Review code"}</button>
          </div>
        </div>

        <div className="result-panel">
          <div className="result-heading"><div><p className="eyebrow">Built-in static analysis</p><h2>Review report</h2></div>{result && <div className="result-actions"><button className="secondary-button" onClick={exportReview}>Share JSON</button><button className="secondary-button" onClick={downloadPdf}>Download PDF</button></div>}</div>
          {error && <div className="error-card">{error}</div>}
          {loading && <div className="status-card">Running language, security, performance, and maintainability rules…</div>}
          {!loading && !result && !error && <div className="empty-state"><span>✓</span><h3>Ready to review</h3><p>Your code stays inside this deployment. No external model or paid API is required.</p></div>}
          {result && !loading && <>
            <div className="score-grid">
              <div className="score-card score-main"><span>Overall</span><strong>{scores.overall}</strong><small>/100</small></div>
              {[["Readability", scores.readability], ["Performance", scores.performance], ["Security", scores.security], ["Maintainability", scores.maintainability], ["Best practices", scores.bestPractices]].map(([label, value]) => <div className="score-card" key={label}><span>{label}</span><strong>{value}</strong><small>/10</small></div>)}
            </div>
            <div className="report-card markdown"><Markdown remarkPlugins={[remarkGfm]}>{result.review}</Markdown></div>
            {result.improvedCode !== code && <button className="primary-button apply-button" onClick={() => setCode(result.improvedCode)}>Apply safe mechanical fixes to editor</button>}
          </>}
        </div>
      </section>

      {historyOpen && <div className="modal-backdrop" onMouseDown={() => setHistoryOpen(false)}><aside className="history-drawer" onMouseDown={(event) => event.stopPropagation()}>
        <div className="drawer-header"><div><p className="eyebrow">Stored in this browser</p><h2>Review history</h2></div><button className="icon-button" onClick={() => setHistoryOpen(false)}>×</button></div>
        <div className="drawer-actions"><span>{profile.name || "Developer"}&apos;s saved workspace</span><button className="text-button" onClick={() => setHistory((items) => items.filter((item) => item.saved))}>Clear unsaved</button></div>
        <div className="history-list">{history.length === 0 && <p className="muted">No reviews yet.</p>}{history.map((item) => <article className="history-item" key={item.id}><button className="history-open" onClick={() => openHistoryItem(item)}><strong>{item.name}</strong><span>{new Date(item.createdAt).toLocaleString()}</span><small>{item.result.scores.overall}/100 · {item.result.findings.length} findings</small></button><button className={`save-button ${item.saved ? "is-saved" : ""}`} onClick={() => toggleSaved(item.id)} aria-label={item.saved ? "Remove saved review" : "Save review"}>{item.saved ? "★" : "☆"}</button></article>)}</div>
      </aside></div>}
    </main>
  );
}

export default App;
