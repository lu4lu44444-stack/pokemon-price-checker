const STORAGE_KEY = "poke_arbitrage_products_v1";

export function loadProducts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveProducts(products) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

export function createEmptyProduct(jpyPerEur = "") {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    name: "",
    cardSearch: "",
    cardmarketEur: "",
    snkrdunkJpy: "",
    jpyPerEur: jpyPerEur ? String(jpyPerEur) : "",
    shippingEur: "",
    feesEur: "",
    customsEur: "",
    createdAt: now,
    updatedAt: now,
  };
}
