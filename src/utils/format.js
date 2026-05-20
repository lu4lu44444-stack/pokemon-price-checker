export function formatEur(value) {
  if (value === "" || value === null || value === undefined || isNaN(Number(value))) return "\u2014";
  return "\u20AC" + Number(value).toFixed(2);
}

export function formatPercent(value) {
  if (value === "" || value === null || value === undefined || isNaN(Number(value))) return "\u2014";
  return Number(value).toFixed(1) + "%";
}

export function formatNumber(value) {
  if (value === "" || value === null || value === undefined || isNaN(Number(value))) return "\u2014";
  return Number(value).toLocaleString();
}

export function formatScore(value) {
  if (value === null || value === undefined || isNaN(Number(value))) return "\u2014";
  return Math.round(Number(value));
}

export function scoreColor(score) {
  if (score === null || score === undefined || isNaN(score)) return "var(--text-muted)";
  if (score >= 70) return "var(--green)";
  if (score >= 40) return "var(--amber)";
  return "var(--red)";
}

export function recommendationColor(rec) {
  switch (rec) {
    case "Strong buy": return "var(--green)";
    case "Grade candidate": return "var(--blue)";
    case "Watch": return "var(--amber)";
    case "Avoid": return "var(--red)";
    default: return "var(--text-muted)";
  }
}

export function shortDate(iso) {
  if (!iso) return "\u2014";
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "2-digit" });
}

export function num(v) {
  if (v === "" || v === null || v === undefined) return null;
  const n = Number(v);
  return isNaN(n) ? null : n;
}
