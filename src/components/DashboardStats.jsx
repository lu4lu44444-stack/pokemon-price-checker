import { BarChart3, TrendingUp, Star, ShieldCheck } from "lucide-react";
import { opportunityScore } from "../utils/calculations";
import { formatScore, formatEur, num } from "../utils/format";

export default function DashboardStats({ items }) {
  const total = items.length;

  const scores = items
    .map((i) => opportunityScore(i))
    .filter((s) => s !== null);

  const bestItem = scores.length
    ? items[items.map((i) => opportunityScore(i)).indexOf(Math.max(...scores))]
    : null;

  const pricedItems = items.filter((i) => num(i.psa10Price) !== null);
  const avgUpside =
    pricedItems.length > 0
      ? pricedItems.reduce((sum, i) => {
          const raw = num(i.rawPurchasePrice) ?? num(i.rawMarketPrice);
          const p10 = num(i.psa10Price);
          if (raw !== null && p10 !== null) return sum + (p10 - raw);
          return sum;
        }, 0) / pricedItems.length
      : null;

  const highPriority = items.filter((i) => i.priority === "high").length;

  const stats = [
    {
      icon: BarChart3,
      label: "Sessions",
      value: total,
      accent: "var(--blue)",
    },
    {
      icon: Star,
      label: "Best Opp.",
      value: bestItem ? formatScore(opportunityScore(bestItem)) : "\u2014",
      sub: bestItem ? bestItem.cardName || bestItem.query : "",
      accent: "var(--violet)",
    },
    {
      icon: TrendingUp,
      label: "Avg Upside",
      value: avgUpside !== null ? formatEur(avgUpside) : "\u2014",
      accent: "var(--green)",
    },
    {
      icon: ShieldCheck,
      label: "High Priority",
      value: highPriority,
      accent: "var(--amber)",
    },
  ];

  return (
    <div className="dash-stats">
      {stats.map((s) => (
        <div key={s.label} className="dash-stat-card" style={{ "--stat-accent": s.accent }}>
          <s.icon size={18} className="dash-stat-icon" />
          <div className="dash-stat-body">
            <span className="dash-stat-value">{s.value}</span>
            <span className="dash-stat-label">{s.label}</span>
            {s.sub && <span className="dash-stat-sub">{s.sub}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}
