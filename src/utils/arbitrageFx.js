export const FALLBACK_JPY_PER_EUR = 165;

/** JPY per 1 EUR from Frankfurter (no API key). */
export async function fetchJpyPerEur() {
  try {
    const res = await fetch("https://api.frankfurter.app/latest?from=EUR&to=JPY");
    if (!res.ok) throw new Error("rate fetch failed");
    const data = await res.json();
    const jpy = Number(data?.rates?.JPY);
    if (!(jpy > 0)) throw new Error("invalid rate");
    return String(Math.round(jpy * 100) / 100);
  } catch {
    return String(FALLBACK_JPY_PER_EUR);
  }
}
