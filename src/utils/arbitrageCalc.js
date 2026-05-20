/**
 * EU = Cardmarket (EUR). Japan = SNKRDUNK JPY converted + optional costs (EUR).
 */

export function parseOptionalNumber(v) {
  if (v === "" || v === null || v === undefined) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export function computeLine(p) {
  const jpyPerEur = parseOptionalNumber(p.jpyPerEur);
  const snkJpy = parseOptionalNumber(p.snkrdunkJpy);
  const cmEur = parseOptionalNumber(p.cardmarketEur);
  const ship = numOrZero(p.shippingEur);
  const fees = numOrZero(p.feesEur);
  const customs = numOrZero(p.customsEur);

  const rate = jpyPerEur != null && jpyPerEur > 0 ? jpyPerEur : null;
  const snkEur = snkJpy != null && rate != null ? snkJpy / rate : null;
  const japanTotalEur = snkEur != null ? snkEur + ship + fees + customs : null;
  const diffEur = cmEur != null && japanTotalEur != null ? cmEur - japanTotalEur : null;
  const diffPct =
    diffEur != null && cmEur != null && cmEur !== 0
      ? (100 * diffEur) / cmEur
      : diffEur != null && japanTotalEur != null && japanTotalEur !== 0
        ? null
        : null;

  return {
    snkEur,
    japanTotalEur,
    diffEur,
    diffPct,
    verdict: pickVerdict(cmEur, japanTotalEur),
  };
}

function numOrZero(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function pickVerdict(cardmarketEur, japanTotalEur) {
  if (cardmarketEur == null || japanTotalEur == null) return null;

  const d = cardmarketEur - japanTotalEur;
  const abs = Math.abs(d);
  if (abs < 0.5) return "neutral";
  const denom = (Math.abs(cardmarketEur) + Math.abs(japanTotalEur)) / 2;
  if (denom > 0 && abs / denom < 0.02) return "neutral";

  if (cardmarketEur < japanTotalEur) return "eu";
  if (japanTotalEur < cardmarketEur) return "jp";
  return "neutral";
}

export function formatEur(n) {
  if (n === null || n === undefined || Number.isNaN(n)) return "—";
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}

export function formatPct(n) {
  if (n === null || n === undefined || Number.isNaN(n)) return "—";
  return `${n >= 0 ? "+" : ""}${n.toFixed(1)}%`;
}

export function formatOptionalEur(v) {
  const n = parseOptionalNumber(v);
  return n == null ? "—" : formatEur(n);
}

export function formatOptionalJpy(v) {
  const n = parseOptionalNumber(v);
  if (n == null) return "—";
  return `${new Intl.NumberFormat("ja-JP").format(n)} JPY`;
}

export function formatOptionalRate(v) {
  const n = parseOptionalNumber(v);
  return n == null ? "—" : String(n);
}

export function hasOptionalCosts(p) {
  return [p.shippingEur, p.feesEur, p.customsEur].some((x) => parseOptionalNumber(x) != null);
}

export function formatExtrasEur(p) {
  if (!hasOptionalCosts(p)) return "—";
  const ship = numOrZero(p.shippingEur);
  const fees = numOrZero(p.feesEur);
  const customs = numOrZero(p.customsEur);
  return formatEur(ship + fees + customs);
}

export function researchQuery(product) {
  return String(product.cardSearch ?? product.name ?? "").trim();
}
