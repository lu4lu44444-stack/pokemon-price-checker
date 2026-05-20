const STORAGE_KEY = "popcheck_research_items";

export function loadItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedDemoItems();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : seedDemoItems();
  } catch {
    return seedDemoItems();
  }
}

export function saveItems(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function createBlankItem(query = "") {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    query,
    cardName: "",
    cardNumber: "",
    setName: "",
    language: "Japanese",
    category: "raw",
    condition: "NM",
    rawPurchasePrice: "",
    rawMarketPrice: "",
    cardmarketPrice: "",
    snkrdunkPrice: "",
    ebaySoldPrice: "",
    psa10Price: "",
    psa9Price: "",
    psa8Price: "",
    psa10Pop: "",
    psa9Pop: "",
    totalPop: "",
    gradingCost: "",
    psa10Chance: "",
    psa9Chance: "",
    status: "researching",
    priority: "medium",
    notes: "",
    createdAt: now,
    updatedAt: now,
  };
}

function seedDemoItems() {
  const items = [
    {
      ...createBlankItem("Rayquaza EX 019/048"),
      cardName: "Rayquaza EX",
      cardNumber: "019/048",
      setName: "Rulers of the Heavens",
      language: "Japanese",
      condition: "NM",
      rawPurchasePrice: 45,
      cardmarketPrice: 55,
      snkrdunkPrice: 62,
      psa10Price: 350,
      psa9Price: 120,
      psa10Pop: 85,
      psa9Pop: 210,
      totalPop: 420,
      gradingCost: 25,
      psa10Chance: 20,
      psa9Chance: 55,
      status: "researching",
      priority: "high",
      notes: "Clean centering, no whitening. Good PSA 10 candidate.",
    },
    {
      ...createBlankItem("Giratina V Alt Art 111/100"),
      cardName: "Giratina V (Alternate Art)",
      cardNumber: "111/100",
      setName: "Lost Abyss",
      language: "Japanese",
      condition: "NM",
      rawPurchasePrice: 80,
      cardmarketPrice: 95,
      snkrdunkPrice: 105,
      psa10Price: 600,
      psa9Price: 200,
      psa10Pop: 320,
      psa9Pop: 890,
      totalPop: 1650,
      gradingCost: 25,
      psa10Chance: 15,
      psa9Chance: 50,
      status: "watchlist",
      priority: "high",
      notes: "High value chase card. Watch for dips.",
    },
    {
      ...createBlankItem("Pikachu 001/SV-P"),
      cardName: "Pikachu (Promo)",
      cardNumber: "001/SV-P",
      setName: "SV Promo",
      language: "Japanese",
      condition: "EX",
      rawPurchasePrice: 8,
      cardmarketPrice: 12,
      snkrdunkPrice: 15,
      psa10Price: 45,
      psa9Price: 22,
      psa10Pop: 1200,
      psa9Pop: 3500,
      totalPop: 6800,
      gradingCost: 25,
      psa10Chance: 10,
      psa9Chance: 40,
      status: "researching",
      priority: "low",
      notes: "High pop, low margins. Probably not worth grading.",
    },
  ];
  saveItems(items);
  return items;
}
