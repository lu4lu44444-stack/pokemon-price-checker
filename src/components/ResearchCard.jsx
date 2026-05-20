import { useState, useEffect, useRef } from "react";
import {
  ChevronDown, ChevronUp, Edit3, Trash2, Copy, Eye, TrendingUp, ShieldCheck,
} from "lucide-react";
import {
  opportunityScore, recommendation, gradingExpectedValue,
  psa10Upside, psa9Upside, priceGapPercent, hasEnoughData, popScarcityScore,
} from "../utils/calculations";
import {
  formatEur, formatPercent, formatScore, formatNumber,
  scoreColor, recommendationColor, shortDate, num,
} from "../utils/format";
import ResearchSourceButtons from "./ResearchSourceButtons";
import AiResearchAgentPanel from "./AiResearchAgentPanel";

const STATUS_LABELS = {
  researching: "Researching",
  watchlist: "Watchlist",
  bought: "Purchased",
  graded: "Graded",
  sold: "Sold",
  avoid: "Avoid",
};

const PRIORITY_COLORS = {
  high: "var(--red)",
  medium: "var(--amber)",
  low: "var(--text-muted)",
};

export default function ResearchCard({
  item,
  onEdit,
  onDelete,
  onDuplicate,
  onStatusChange,
  selected,
  onToggleSelect,
  openDetailAfterCreate,
  onOpenDetailHandled,
}) {
  const [expanded, setExpanded] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!openDetailAfterCreate) return;
    setExpanded(true);
    requestAnimationFrame(() => {
      rootRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      onOpenDetailHandled?.();
    });
  }, [openDetailAfterCreate]);

  const score = opportunityScore(item);
  const rec = recommendation(item);
  const enough = hasEnoughData(item);
  const gap = priceGapPercent(item.snkrdunkPrice, item.cardmarketPrice);
  const ev = gradingExpectedValue(
    item.rawPurchasePrice || item.rawMarketPrice, item.gradingCost,
    item.psa10Price, item.psa9Price, item.psa10Chance, item.psa9Chance
  );
  const up10 = psa10Upside(item.rawPurchasePrice || item.rawMarketPrice, item.gradingCost, item.psa10Price);
  const up9 = psa9Upside(item.rawPurchasePrice || item.rawMarketPrice, item.gradingCost, item.psa9Price);
  const scarcity = popScarcityScore(item.totalPop, item.psa10Pop);

  return (
    <div
      ref={rootRef}
      className={`research-card ${expanded ? "expanded" : ""} ${selected ? "selected" : ""}`}
    >
      <div className="rc-header" onClick={() => setExpanded(!expanded)}>
        <div className="rc-select" onClick={(e) => e.stopPropagation()}>
          <input type="checkbox" checked={selected} onChange={onToggleSelect} />
        </div>
        <div className="rc-main">
          <div className="rc-title-row">
            <span className="rc-name">{item.cardName || item.query}</span>
            <span className="rc-priority" style={{ color: PRIORITY_COLORS[item.priority] }}>
              {item.priority === "high" ? "\u25CF" : item.priority === "medium" ? "\u25CB" : ""}
            </span>
          </div>
          <div className="rc-subtitle">
            {item.cardNumber && <span>{item.cardNumber}</span>}
            {item.setName && <span className="rc-sep">{item.setName}</span>}
            {item.language && <span className="rc-lang">{item.language}</span>}
          </div>
        </div>
        <div className="rc-badges">
          <span className="rc-condition">{item.condition}</span>
          <span className="rc-status">{STATUS_LABELS[item.status]}</span>
        </div>
        <div className="rc-metrics">
          {enough ? (
            <>
              <span className="rc-score" style={{ color: scoreColor(score) }}>
                {formatScore(score)}
              </span>
              <span className="rc-rec" style={{ color: recommendationColor(rec) }}>
                {rec}
              </span>
              {gap !== null && (
                <span className="rc-gap" title="Price gap (SNKRDUNK vs Cardmarket)">
                  {gap > 0 ? "+" : ""}{gap.toFixed(1)}%
                </span>
              )}
            </>
          ) : (
            <span className="rc-nodata">Add price data</span>
          )}
        </div>
        <button className="rc-expand-btn">
          {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>
      </div>

      {expanded && (
        <div className="rc-body">
          <div className="rc-section">
            <h4>Sources</h4>
            <p className="rc-section-hint">Opens in new tabs; nothing is fetched into the app automatically.</p>
            <ResearchSourceButtons query={item.query} />
          </div>

          <div className="rc-section">
            <h4>Manual data</h4>
            <p className="rc-section-hint">
              Values you enter via Edit. Empty until you add them.
            </p>
            <div className="rc-manual-block">
              <h5 className="rc-subhead">Prices</h5>
              <div className="rc-grid">
                <div className="rc-cell"><span className="rc-cell-label">Purchase</span><span>{formatEur(item.rawPurchasePrice)}</span></div>
                <div className="rc-cell"><span className="rc-cell-label">Market</span><span>{formatEur(item.rawMarketPrice)}</span></div>
                <div className="rc-cell"><span className="rc-cell-label">Cardmarket</span><span>{formatEur(item.cardmarketPrice)}</span></div>
                <div className="rc-cell"><span className="rc-cell-label">SNKRDUNK</span><span>{formatEur(item.snkrdunkPrice)}</span></div>
                <div className="rc-cell"><span className="rc-cell-label">eBay Sold</span><span>{formatEur(item.ebaySoldPrice)}</span></div>
              </div>
              <h5 className="rc-subhead rc-subhead-spaced">PSA</h5>
              <div className="rc-grid">
                <div className="rc-cell"><span className="rc-cell-label">PSA 10</span><span>{formatEur(item.psa10Price)}</span></div>
                <div className="rc-cell"><span className="rc-cell-label">PSA 9</span><span>{formatEur(item.psa9Price)}</span></div>
                <div className="rc-cell"><span className="rc-cell-label">PSA 8</span><span>{formatEur(item.psa8Price)}</span></div>
                <div className="rc-cell"><span className="rc-cell-label">PSA 10 Pop</span><span>{formatNumber(item.psa10Pop)}</span></div>
                <div className="rc-cell"><span className="rc-cell-label">PSA 9 Pop</span><span>{formatNumber(item.psa9Pop)}</span></div>
                <div className="rc-cell"><span className="rc-cell-label">Total Pop</span><span>{formatNumber(item.totalPop)}</span></div>
                <div className="rc-cell"><span className="rc-cell-label">Grade Cost</span><span>{formatEur(item.gradingCost)}</span></div>
                <div className="rc-cell"><span className="rc-cell-label">PSA 10 %</span><span>{formatPercent(item.psa10Chance)}</span></div>
                <div className="rc-cell"><span className="rc-cell-label">PSA 9 %</span><span>{formatPercent(item.psa9Chance)}</span></div>
              </div>
            </div>
          </div>

          <AiResearchAgentPanel variant="card" query={item.query} sessionId={item.id} />

          <div className="rc-section">
            <h4>Analysis</h4>
            {enough ? (
              <div className="rc-grid analysis">
                <div className="rc-cell">
                  <span className="rc-cell-label">PSA 10 Upside</span>
                  <span style={{ color: up10 !== null && up10 > 0 ? "var(--green)" : "var(--red)" }}>
                    {up10 !== null ? formatEur(up10) : "\u2014"}
                  </span>
                </div>
                <div className="rc-cell">
                  <span className="rc-cell-label">PSA 9 Upside</span>
                  <span style={{ color: up9 !== null && up9 > 0 ? "var(--green)" : "var(--red)" }}>
                    {up9 !== null ? formatEur(up9) : "\u2014"}
                  </span>
                </div>
                <div className="rc-cell">
                  <span className="rc-cell-label">Expected Profit</span>
                  <span style={{ color: ev && ev.expectedProfit > 0 ? "var(--green)" : "var(--red)" }}>
                    {ev ? formatEur(ev.expectedProfit) : "\u2014"}
                  </span>
                </div>
                <div className="rc-cell">
                  <span className="rc-cell-label">Scarcity</span>
                  <span>{scarcity !== null ? formatScore(scarcity) + "/100" : "\u2014"}</span>
                </div>
                <div className="rc-cell">
                  <span className="rc-cell-label">Opp. Score</span>
                  <span style={{ color: scoreColor(score) }}>{formatScore(score)}/100</span>
                </div>
                <div className="rc-cell">
                  <span className="rc-cell-label">Recommendation</span>
                  <span className="rc-rec-badge" style={{ color: recommendationColor(rec) }}>{rec}</span>
                </div>
              </div>
            ) : (
              <p className="rc-nodata-block">
                <TrendingUp size={16} /> Add purchase price and at least one PSA price to see analysis.
              </p>
            )}
          </div>

          {(num(item.psa10Chance) !== null || num(item.psa9Chance) !== null) && (
            <p className="assumption-note">
              Grade probabilities are user estimates, not guarantees. Actual results vary.
            </p>
          )}

          {item.notes && (
            <div className="rc-section">
              <h4>Notes</h4>
              <p className="rc-notes">{item.notes}</p>
            </div>
          )}

          <div className="rc-footer">
            <span className="rc-date">Added {shortDate(item.createdAt)}</span>
            <div className="rc-actions">
              <button className="btn btn-sm btn-ghost" onClick={() => onEdit(item)}><Edit3 size={14} /> Edit</button>
              <button className="btn btn-sm btn-ghost" onClick={() => onDuplicate(item)}><Copy size={14} /> Duplicate</button>
              <div className="rc-status-group">
                {item.status !== "watchlist" && (
                  <button className="btn btn-sm btn-ghost" onClick={() => onStatusChange(item.id, "watchlist")}>
                    <Eye size={14} /> Watch
                  </button>
                )}
                {item.status !== "bought" && (
                  <button className="btn btn-sm btn-ghost" onClick={() => onStatusChange(item.id, "bought")}>
                    <ShieldCheck size={14} /> Purchased
                  </button>
                )}
                {item.status !== "avoid" && (
                  <button className="btn btn-sm btn-ghost" onClick={() => onStatusChange(item.id, "avoid")}>
                    Avoid
                  </button>
                )}
              </div>
              <button className="btn btn-sm btn-danger-ghost" onClick={() => onDelete(item)}><Trash2 size={14} /> Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
