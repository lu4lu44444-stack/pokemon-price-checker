import { useState } from "react";
import { Bot, Loader2, AlertTriangle, ExternalLink, Copy, Check } from "lucide-react";
import { runResearchAgent } from "../services/researchAgentClient";

function formatValue(v) {
  if (v === null || v === undefined || v === "") return "Not found";
  return String(v);
}

function confidenceLabel(c) {
  if (!c) return "\u2014";
  return String(c);
}

function confidenceClassName(c) {
  const s = String(c || "low")
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
  return "research-conf research-conf--" + (s || "low");
}

export default function AiResearchAgentPanel({ variant = "default", query, sessionId }) {
  const [phase, setPhase] = useState("idle");
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  const canRun = query?.trim();

  async function handleRun() {
    if (!canRun) return;
    setPhase("loading");
    setError(null);
    setResult(null);
    setCopied(false);
    try {
      const data = await runResearchAgent({ query: query.trim(), sessionId });
      setResult(data);
      setPhase("done");
    } catch (e) {
      setError(e);
      setPhase("error");
    }
  }

  async function handleCopyJson() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(result, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section
      className={`ai-agent-panel ai-agent-panel--${variant}`}
      aria-labelledby="ai-agent-heading"
    >
      <div className="ai-agent-panel-head">
        <Bot size={18} className="ai-agent-icon" aria-hidden />
        <h4 id="ai-agent-heading">AI research agent</h4>
      </div>

      <p className="ai-agent-note">
        Calls <code className="ai-agent-code">POST http://localhost:4000/api/research</code>.
        This step only connects the UI to the local agent: no live prices, no scraping. Use manual
        fields after you verify sources.
      </p>

      <button
        type="button"
        className="btn btn-primary ai-agent-run"
        onClick={handleRun}
        disabled={!canRun || phase === "loading"}
      >
        {phase === "loading" ? (
          <>
            <Loader2 size={16} className="ai-agent-spin" aria-hidden />
            Running research...
          </>
        ) : (
          "Run AI research"
        )}
      </button>

      {!canRun && (
        <p className="ai-agent-hint">Card query is required for this session.</p>
      )}

      {phase === "error" && error && (
        <div className="ai-agent-error" role="alert">
          <AlertTriangle size={16} aria-hidden />
          <div>
            <strong>Backend agent is not running.</strong>
            <p className="ai-agent-error-detail">
              Start it with <code>cd server &amp;&amp; npm install &amp;&amp; npm run dev</code>
              {import.meta.env.VITE_MOCK_RESEARCH === "true" && (
                <> (or disable <code>VITE_MOCK_RESEARCH</code> after the server is up).</>
              )}
            </p>
          </div>
        </div>
      )}

      {phase === "done" && result && (
        <>
          <div className="ai-agent-please-check" role="status">
            <AlertTriangle size={18} className="ai-agent-warn-icon" aria-hidden />
            <div>
              <strong>No automatic prices yet</strong>
              <p>
                &quot;Not found&quot; and &quot;not connected&quot; mean extraction is not wired up.
                Nothing here is verified market data. Copy JSON if helpful, then enter values manually
                after checking each link.
              </p>
            </div>
          </div>

          <div className="ai-agent-toolbar">
            <button type="button" className="btn btn-sm btn-ghost" onClick={handleCopyJson}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? "Copied" : "Copy results (JSON)"}
            </button>
          </div>

          <div className="research-table-wrap">
            <table className="research-results-table">
              <thead>
                <tr>
                  <th>Source</th>
                  <th>Type</th>
                  <th>Condition / grade</th>
                  <th>Value</th>
                  <th>Confidence</th>
                  <th>Note</th>
                  <th>Open</th>
                </tr>
              </thead>
              <tbody>
                {(result.results || []).map((row, i) => (
                  <tr key={`${row.source}-${row.type}-${row.condition}-${i}`}>
                    <td>{row.source}</td>
                    <td>{row.type}</td>
                    <td>{row.condition}</td>
                    <td className="research-cell-value">{formatValue(row.value)}</td>
                    <td>
                      <span className={confidenceClassName(row.confidence)}>
                        {confidenceLabel(row.confidence)}
                      </span>
                    </td>
                    <td className="research-cell-note">{row.note || "\u2014"}</td>
                    <td>
                      {row.url ? (
                        <a
                          href={row.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ai-agent-link"
                        >
                          <ExternalLink size={12} aria-hidden />
                          Open
                        </a>
                      ) : (
                        "\u2014"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="ai-agent-summary-block">
            <h5 className="ai-agent-summary-title">Summary</h5>
            <p className="ai-agent-summary-text">{result.summary || "\u2014"}</p>
            <h5 className="ai-agent-summary-title">Recommendation</h5>
            <p className="ai-agent-summary-text research-recommendation">
              {result.recommendation || "Need more data"}
            </p>
          </div>
        </>
      )}

      {phase === "idle" && !result && (
        <p className="ai-agent-idle-hint">
          Example: <kbd>s12a 183 Mew</kbd> - the server returns source URLs and placeholder rows only;
          run the backend to connect the agent.
        </p>
      )}
    </section>
  );
}
