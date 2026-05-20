const enc = (q) => encodeURIComponent(q);

/** Cardmarket — site search (direct). */
export function buildCardmarketSearchUrl(query) {
  return `https://www.cardmarket.com/en/Pokemon/Products/Search?searchString=${enc(query)}`;
}

/** PSA Pop — official Pop search (direct). */
export function buildPsaPopSearchUrl(query) {
  return `https://www.psacard.com/pop/search?term=${enc(query)}`;
}

/**
 * PSA-wide discovery on psacard.com (via Google site search — PSA has no stable public deep-link).
 */
export function buildPsaSiteSearchUrl(query) {
  return `https://www.google.com/search?q=${enc(`site:psacard.com ${query}`)}`;
}

/** If Pop search doesn’t surface the card, use Google (fallback). */
export function buildPsaPopGoogleFallbackUrl(query) {
  return `https://www.google.com/search?q=${enc(`${query} PSA population`)}`;
}

/** SNKRDUNK — Google site search (plain search URL only; no redirect wrappers). */
export function buildSnkrdunkGoogleSiteSearchUrl(query) {
  return `https://www.google.com/search?q=${enc(`site:snkrdunk.com/en ${query} pokemon card`)}`;
}

/** eBay — sold & completed listings (direct). */
export function buildEbaySoldSearchUrl(query) {
  return `https://www.ebay.com/sch/i.html?_nkw=${enc(query)}&LH_Sold=1&LH_Complete=1`;
}

/** General Google search for the card (fallback). */
export function buildGooglePokemonCardSearchUrl(query) {
  return `https://www.google.com/search?q=${enc(`${query} pokemon card`)}`;
}
