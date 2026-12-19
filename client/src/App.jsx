import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Activity, ArrowUp, BarChart3, Check, ChevronDown, ChevronRight, CircleHelp,
  Clock3, Copy, Database, FileJson2, LoaderCircle, Menu,
  MessageSquareText, Search, Sparkles, Upload, X
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const ChartRenderer = lazy(() => import("./ChartRenderer.jsx"));
const sampleQuestions = [
  "What is total revenue by customer region?",
  "Compare order volume by plan tier",
  "Show monthly revenue trends",
  "What is the average order value?"
];
const traceNodes = ["inspectSchema", "generatePipeline", "validateAndExecute", "synthesizeInsight"];

async function api(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, options);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || `Request failed (${response.status})`);
  return body;
}

function Logo() {
  return <div className="brand"><div className="brand-icon"><Activity size={18} /></div><span>mongo<span className="brand-light">lens</span></span></div>;
}

function App() {
  const [datasets, setDatasets] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [history, setHistory] = useState([]);
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [pipelineOpen, setPipelineOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const inputRef = useRef(null);
  const dataset = useMemo(() => datasets.find((item) => item._id === selectedId), [datasets, selectedId]);
  const schemaFields = dataset?.schemaSummary?.split("\n").filter(Boolean) || [];

  const loadDatasets = useCallback(async () => {
    try {
      const { datasets: items } = await api("/datasets");
      setDatasets(items);
      setSelectedId((current) => items.some((item) => item._id === current) ? current : items[0]?._id || "");
    } catch (requestError) {
      setError(requestError.message);
    }
  }, []);

  const loadHistory = useCallback(async (id) => {
    if (!id) { setHistory([]); return; }
    try {
      const { history: items } = await api(`/analytics/history/${id}`);
      setHistory(items);
    } catch (requestError) {
      setError(requestError.message);
    }
  }, []);

  useEffect(() => { loadDatasets(); }, [loadDatasets]);
  useEffect(() => { loadHistory(selectedId); setResult(null); }, [selectedId, loadHistory]);

  async function uploadFile(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      const { dataset: added } = await api("/datasets/upload", { method: "POST", body: form });
      setDatasets((current) => [added, ...current]);
      setSelectedId(added._id);
      setHistory([]);
      setResult(null);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setUploading(false);
    }
  }

  async function ask(questionText = question) {
    if (!dataset || !questionText.trim() || busy) return;
    setBusy(true);
    setError("");
    setQuestion(questionText);
    setResult(null);
    try {
      const data = await api("/analytics/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ datasetId: dataset._id, question: questionText.trim() })
      });
      setResult(data);
      await loadHistory(dataset._id);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  function showHistory(item) {
    setQuestion(item.question);
    setResult({
      ...item,
      chartConfig: item.chartConfig,
      executionTrace: item.executionTrace
    });
  }

  async function copyPipeline() {
    try {
      await navigator.clipboard.writeText(JSON.stringify(result?.generatedPipeline || [], null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setError("Could not copy to clipboard. Check browser clipboard permissions.");
    }
  }

  const pipelineText = result ? JSON.stringify(result.generatedPipeline || [], null, 2) : "Run a question to generate a pipeline.";

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-top"><Logo /><button className="icon-btn mobile-close" onClick={() => setSidebarOpen(false)} aria-label="Close menu"><X size={18} /></button></div>
        <div className="workspace-label">WORKSPACE</div>
        <div className="section-title"><span>Datasets</span><span className="count-pill">{datasets.length}</span></div>
        <div className="dataset-list">
          {datasets.map((item) => <button key={item._id} className={`dataset-item ${selectedId === item._id ? "active" : ""}`} onClick={() => setSelectedId(item._id)}>
            <span className="dataset-icon"><Database size={16} /></span><span className="dataset-copy"><strong>{item.name}</strong><small>{item.rowCount.toLocaleString()} rows</small></span>{selectedId === item._id && <span className="active-dot" />}
          </button>)}
          {!datasets.length && <div className="sidebar-empty">No datasets yet. Upload a CSV or JSON file to get started.</div>}
        </div>
        {dataset && <div className="schema-section"><div className="section-title schema-heading">SCHEMA <ChevronDown size={14} /></div><div className="schema-list">{schemaFields.map((field) => {
          const [name, type] = field.split(":");
          return <div className="schema-field" key={field}><span>{name}</span><small>{type?.trim()}</small></div>;
        })}</div></div>}
        <label className="upload-button">
          {uploading ? <LoaderCircle className="spin" size={16} /> : <Upload size={16} />}
          <span>{uploading ? "Uploading…" : "Upload dataset"}</span><span className="upload-types">CSV · JSON</span>
          <input type="file" accept=".csv,.json,application/json,text/csv" onChange={uploadFile} disabled={uploading} />
        </label>
        <div className="history-section"><div className="section-title history-title"><span>Recent queries</span><Clock3 size={14} /></div>
          <div className="history-list">{history.slice(0, 8).map((item) => <button className="history-item" key={item._id} onClick={() => showHistory(item)} title={item.question}><MessageSquareText size={14} /><span>{item.question}</span></button>)}
            {!history.length && <div className="history-empty">Your questions will appear here.</div>}
          </div>
        </div>
        <div className="sidebar-footer"><div className="avatar">ML</div><div><strong>MongoLens</strong><small>Analytics workspace</small></div><CircleHelp size={17} className="help-icon" /></div>
      </aside>
      {sidebarOpen && <button className="backdrop" aria-label="Close menu" onClick={() => setSidebarOpen(false)} />}
      <main className="main-area">
        <header className="topbar"><button className="icon-btn mobile-menu" onClick={() => setSidebarOpen(true)} aria-label="Open menu"><Menu size={19} /></button><div className="crumb"><span>Workspace</span><ChevronRight size={14} />{dataset ? <strong>{dataset.name}</strong> : <strong>Overview</strong>}</div><div className="top-status"><span className="status-dot" /> Connected</div></header>
        <div className="content">
          <div className="page-heading"><div><div className="eyebrow"><Sparkles size={14} /> NATURAL LANGUAGE ANALYTICS</div><h1>Ask your data anything.</h1><p>Explore your MongoDB data with plain English. No query language required.</p></div><div className="secure-tag"><span className="secure-check"><Check size={12} /></span> Read-only &amp; secure</div></div>
          {error && <div className="error-banner" role="alert"><span>{error}</span><button onClick={() => setError("")} aria-label="Dismiss error"><X size={15} /></button></div>}
          <section className="ask-card">
            <label htmlFor="question" className="input-label">YOUR QUESTION</label>
            <div className="prompt-box"><Search size={19} className="prompt-search" /><textarea id="question" ref={inputRef} value={question} onChange={(event) => setQuestion(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); ask(); } }} placeholder={dataset ? "e.g. Which region generated the most revenue last month?" : "Upload a dataset to start exploring"} disabled={!dataset || busy} rows={2} /><button className="ask-button" onClick={() => ask()} disabled={!dataset || !question.trim() || busy}>{busy ? <LoaderCircle size={17} className="spin" /> : <><span>Ask</span><ArrowUp size={16} /></>}</button></div>
            <div className="prompt-foot"><span>Press <kbd>Enter</kbd> to ask · <kbd>Shift + Enter</kbd> for a new line</span><span>{question.length}/1000</span></div>
            <div className="sample-row"><span className="sample-label">TRY ASKING</span>{sampleQuestions.map((prompt) => <button key={prompt} className="sample-chip" onClick={() => { setQuestion(prompt); inputRef.current?.focus(); }} disabled={!dataset || busy}>{prompt}<ArrowUp size={12} /></button>)}</div>
          </section>
          {busy && <div className="working-card"><LoaderCircle className="spin" size={18} /><div><strong>Analyzing your question</strong><span>Inspecting schema and building a safe aggregation…</span></div></div>}
          <div className="result-grid">
            <section className="insight-card">
              <div className="card-heading"><div><div className="card-title"><span className="insight-spark"><Sparkles size={15} /></span> AI insight</div><div className="card-subtitle">{result ? "Based on the query results" : "Your answer will appear here"}</div></div>{result && <span className="insight-mark">GENERATED</span>}</div>
              <div className={`insight-body ${!result ? "muted" : ""}`}>{result?.insightSummary || "Ask a question about your data and MongoLens will turn the results into a clear, concise insight."}</div>
              {result && <div className="insight-source"><Database size={13} /> {dataset?.name || "Dataset"} <span>·</span> {result.resultRows?.length || 0} result rows</div>}
            </section>
            <section className="chart-card">
              <div className="card-heading"><div><div className="card-title"><BarChart3 size={17} /> {result?.chartConfig?.title || "Visualization"}</div><div className="card-subtitle">Results from your aggregation</div></div>{result && <span className="chart-type">{result.chartConfig?.type || "TABLE"}</span>}</div>
              {result
                ? <Suspense fallback={<div className="empty-chart"><LoaderCircle className="spin" size={18} /><span>Loading visualization…</span></div>}><ChartRenderer result={result} /></Suspense>
                : <div className="empty-chart"><BarChart3 size={25} /><span>Results from a question will appear here</span></div>}
            </section>
          </div>
          <section className="pipeline-card">
            <button className="pipeline-toggle" onClick={() => setPipelineOpen((open) => !open)} aria-expanded={pipelineOpen}>
              <span className="pipeline-left"><FileJson2 size={17} /><span><strong>Generated aggregation pipeline</strong><small>Review the read-only MongoDB query</small></span></span>
              <span className="pipeline-actions">{result && <span className="safe-label"><Check size={12} /> SAFE</span>}<ChevronDown className={pipelineOpen ? "rotate" : ""} size={17} /></span>
            </button>
            {pipelineOpen && <div className="pipeline-content"><div className="code-toolbar"><span>MongoDB · aggregation</span><button onClick={copyPipeline}><Copy size={13} /> {copied ? "Copied" : "Copy"}</button></div><pre><code>{pipelineText}</code></pre></div>}
          </section>
          <footer className="page-footer"><span>MongoLens <span className="footer-dot">·</span> Understand your data, naturally.</span><span><span className="footer-live" /> All systems operational</span></footer>
        </div>
      </main>
    </div>
  );
}

export default App;
