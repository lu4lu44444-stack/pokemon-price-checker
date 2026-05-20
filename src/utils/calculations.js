import { num } from "./format";

export function priceGapPercent(a, b) {
  const va = num(a);
  const vb = num(b);
  if (va === null || vb === null || vb === 0) return null;
  return ((va - vb) / vb) * 100;
}

export function psa10Upside(rawPrice, gradingCost, psa10Price) {
  const r = num(rawPrice);
  const g = num(gradingCost);
  const p = num(psa10Price);
  if (r === null || p === null) return null;
  return p - r - (g ?? 0);
}

export function psa9Upside(rawPrice, gradingCost, psa9Price) {
  const r = num(rawPrice);
  const g = num(gradingCost);
  const p = num(psa9Price);
  if (r === null || p === null) return null;
  return p - r - (g ?? 0);
}

export function gradingExpectedValue(rawPrice, gradingCost, psa10Price, psa9Price, psa10Chance, psa9Chance) {
  const r = num(rawPrice);
  const g = num(gradingCost);
  const p10 = num(psa10Price);
  const p9 = num(psa9Price);
  const c10 = num(psa10Chance);
  const c9 = num(psa9Chance);

  if (r === null || (p10 === null && p9 === null)) return null;

  const rev10 = (p10 ?? 0) * ((c10 ?? 0) / 100);
  const rev9 = (p9 ?? 0) * ((c9 ?? 0) / 100);
  const expectedRevenue = rev10 + rev9;
  const expectedProfit = expectedRevenue - r - (g ?? 0);
  return { expectedRevenue, expectedProfit };
}

export function popScarcityScore(totalPop, psa10Pop) {
  const tp = num(totalPop);
  const p10 = num(psa10Pop);
  if (tp === null) return null;

  let score = 50;
  if (tp < 50) score += 30;
  else if (tp < 200) score += 20;
  else if (tp < 1000) score += 10;
  else if (tp > 5000) score -= 15;

  if (p10 !== null) {
    if (p10 < 10) score += 20;
    else if (p10 < 50) score += 10;
    else if (p10 > 500) score -= 10;
  }

  return Math.max(0, Math.min(100, score));
}

const CONDITION_BONUS = { NM: 15, EX: 8, GD: 2, LP: -2, MP: -10, PO: -20, Unknown: 0 };
const PRIORITY_BONUS = { high: 10, medium: 5, low: 0 };

export function opportunityScore(item) {
  const ev = gradingExpectedValue(
    item.rawPurchasePrice || item.rawMarketPrice,
    item.gradingCost,
    item.psa10Price,
    item.psa9Price,
    item.psa10Chance,
    item.psa9Chance
  );
  const scarcity = popScarcityScore(item.totalPop, item.psa10Pop);
  const gap = priceGapPercent(item.snkrdunkPrice, item.cardmarketPrice);
  const up10 = psa10Upside(item.rawPurchasePrice || item.rawMarketPrice, item.gradingCost, item.psa10Price);

  let score = 0;
  let factors = 0;

  if (ev !== null) {
    const profitScore = Math.min(40, Math.max(-20, ev.expectedProfit / 5));
    score += profitScore;
    factors++;
  }
  if (up10 !== null) {
    score += Math.min(20, Math.max(-10, up10 / 10));
    factors++;
  }
  if (scarcity !== null) {
    score += (scarcity / 100) * 20;
    factors++;
  }
  if (gap !== null) {
    score += Math.min(10, Math.max(-5, gap / 10));
    factors++;
  }

  score += CONDITION_BONUS[item.condition] ?? 0;
  score += PRIORITY_BONUS[item.priority] ?? 0;

  if (factors === 0) return null;

  return Math.max(0, Math.min(100, score + 30));
}

export function recommendation(item) {
  const score = opportunityScore(item);
  if (score === null) return "Research more";

  const ev = gradingExpectedValue(
    item.rawPurchasePrice || item.rawMarketPrice,
    item.gradingCost,
    item.psa10Price,
    item.psa9Price,
    item.psa10Chance,
    item.psa9Chance
  );

  if (item.status === "avoid") return "Avoid";
  if (score >= 70 && ev && ev.expectedProfit > 0) return "Strong buy";
  if (score >= 55) return "Grade candidate";
  if (score >= 35) return "Watch";
  if (score < 25) return "Avoid";
  return "Research more";
}

export function hasEnoughData(item) {
  const price = num(item.rawPurchasePrice) ?? num(item.rawMarketPrice);
  const psa = num(item.psa10Price) ?? num(item.psa9Price);
  return price !== null && psa !== null;
}
