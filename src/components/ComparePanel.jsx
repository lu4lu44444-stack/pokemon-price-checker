import { X } from "lucide-react";
import { opportunityScore, recommendation, gradingExpectedValue } from "../utils/calculations";
import { formatEur, formatScore, formatNumber, scoreColor, recommendationColor } from "../utils/format";

export default function ComparePanel({ items, onClose }) {
  if (!items || items.length < 2) return null;

  const rows = [
    { label: "Condition", get: (i) => i.condition },
    { label: "Cardmarket", get: (i) => formatEur(i.cardmarketPrice) },
    { label: "SNKRDUNK", get: (i) => formatEur(i.snkrdunkPrice) },
    { label: "PSA 10 Price", get: (i) => formatEur(i.psa10Price) },
    { label: "PSA 10 Pop", get: (i) => formatNumber(i.psa10Pop) },
    {
      label: "Exp. Profit",
      get: (i) => {
        const ev = gradingExpectedValue(
          i.rawPurchasePrice || i.rawMarketPrice, i.gradingCost,
          i.psa10Price, i.psa9Price, i.psa10Chance, i.psa9Chance
        );
        return ev ? formatEur(ev.expectedProfit) : "\u2014";
      },
    },
    {
      label: "Opp. Score",
      get: (i) => formatScore(opportunityScore(i)),
      style: (i) => ({ color: scoreColor(opportunityScore(i)) }),
    },
    {
      label: "Recommendation",
      get: (i) => recommendation(i),
      style: (i) => ({ color: recommendationColor(recommendation(i)) }),
    },
  ];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="compare-panel" onClick={(e) => e.stopPropagation()}>
        <div className="compare-header">
          <h3>Compare sessions</h3>
          <button className="modal-close" onClick={onClose}><X size={20} /></button>
        </div>
        <div className="compare-scroll">
          <table className="compare-table">
            <thead>
              <tr>
                <th></th>
                {items.map((i) => (
                  <th key={i.id}>{i.cardName || i.query}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label}>
                  <td className="compare-label">{r.label}</td>
                  {items.map((i) => (
                    <td key={i.id} style={r.style ? r.style(i) : undefined}>
                      {r.get(i)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
