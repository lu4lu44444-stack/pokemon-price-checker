import { useEffect, useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Coins, Download } from "lucide-react";
import {
  computeLine,
  formatEur,
  formatExtrasEur,
  formatOptionalEur,
  formatOptionalJpy,
  formatOptionalRate,
  formatPct,
  researchQuery,
} from "../utils/arbitrageCalc";
import { fetchJpyPerEur } from "../utils/arbitrageFx";
import { createEmptyProduct, loadProducts, saveProducts } from "../utils/arbitrageStorage";
import {
  buildCardmarketSearchUrl,
  buildEbaySoldSearchUrl,
  buildSnkrdunkGoogleSiteSearchUrl,
} from "../utils/searchLinks";

const CSV_FILENAME = "pokemon-arbitrage-export.csv";

const CSV_HEADERS = [
  "Product name",
  "Cardmarket EUR",
  "SNKRDUNK JPY",
  "JPY per EUR",
  "SNKRDUNK EUR",
  "Shipping EUR",
  "Fees EUR",
  "Customs EUR",
  "Japan all-in EUR",
  "Difference EUR",
  "Difference %",
  "Verdict",
];

function escapeCsvCell(value) {
  const s = value === null || value === undefined ? "" : String(value);
  if (/[;\r\n"]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function formatCsvNumber(n) {
  if (n === null || n === undefined || Number.isNaN(n)) return "";
  return String(n);
}

function buildArbitrageCsvSemicolon(products) {
  const lines = [];
  lines.push(CSV_HEADERS.map(escapeCsvCell).join(";"));
  for (const p of products) {
    const line = computeLine(p);
    const shipVal = Number.isFinite(Number(p.shippingEur)) ? Number(p.shippingEur) : 0;
    const feesVal = Number.isFinite(Number(p.feesEur)) ? Number(p.feesEur) : 0;
    const customsVal = Number.isFinite(Number(p.customsEur)) ? Number(p.customsEur) : 0;

    lines.push(
      [
        p.name ?? "",
        p.cardmarketEur ?? "",
        p.snkrdunkJpy ?? "",
        p.jpyPerEur ?? "",
        formatCsvNumber(line.snkEur),
        formatCsvNumber(shipVal),
        formatCsvNumber(feesVal),
        formatCsvNumber(customsVal),
        formatCsvNumber(line.japanTotalEur),
        formatCsvNumber(line.diffEur),
        formatCsvNumber(line.diffPct),
        line.verdict ?? "",
      ]
        .map(escapeCsvCell)
        .join(";")
    );
  }
  return "\uFEFF" + lines.join("\r\n");
}

function downloadTextFile(filename, text, mimeType) {
  const blob = new Blob([text], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

const VERDICT_BADGE = {
  eu: { label: "EU cheaper", className: "badge badge-eu" },
  jp: { label: "Japan cheaper", className: "badge badge-jp" },
  neutral: { label: "No clear advantage", className: "badge badge-neutral" },
};

const RESEARCH_SOURCES = [
  { key: "cardmarket", label: "Cardmarket", build: buildCardmarketSearchUrl },
  {
    key: "snk-google",
    label: "SNK Google",
    build: buildSnkrdunkGoogleSiteSearchUrl,
    title: "Google results for site:snkrdunk.com/en — pick the SNKRDUNK page.",
  },
  { key: "ebay", label: "eBay", build: buildEbaySoldSearchUrl },
];

function ProductResearchCell({ product, onCardSearchChange }) {
  const raw = product.cardSearch ?? "";
  const query = researchQuery(product);

  return (
    <div className="arb-product-cell">
      <div className="arb-name">{product.name || product.cardSearch || "—"}</div>
      <input
        type="text"
        className="arb-search-input"
        value={raw}
        onChange={(e) => onCardSearchChange(product.id, e.target.value)}
        placeholder="sv3a 234, Erika SAR 151…"
        aria-label="Card search identifier"
      />
      <div className="arb-search-links" role="group" aria-label="Marketplace search">
        {RESEARCH_SOURCES.map((source) => {
          if (!query) {
            return (
              <span key={source.key} className="arb-search-link" aria-disabled="true">
                {source.label}
              </span>
            );
          }
          return (
            <a
              key={source.key}
              href={source.build(query)}
              target="_blank"
              rel="noreferrer"
              className="arb-search-link"
              title={source.title}
            >
              {source.label}
            </a>
          );
        })}
      </div>
    </div>
  );
}

function ProductModal({ product, open, onSave, onClose, isEdit, liveJpyPerEur }) {
  const [draft, setDraft] = useState(() => product ?? createEmptyProduct());

  useEffect(() => {
    if (product) setDraft(product);
  }, [product, open]);

  useEffect(() => {
    if (!open || isEdit || !liveJpyPerEur) return;
    setDraft((prev) => (prev.jpyPerEur ? prev : { ...prev, jpyPerEur: liveJpyPerEur }));
  }, [open, isEdit, liveJpyPerEur]);

  if (!open || !product) return null;

  const canSave = Boolean(String(draft.name || "").trim() || String(draft.cardSearch ?? "").trim());

  const setField =
    (key) =>
    (e) => {
      setDraft((prev) => ({ ...prev, [key]: e.target.value }));
    };

  function handleSubmit(e) {
    e.preventDefault();
    if (!canSave) return;
    const now = new Date().toISOString();
    onSave({
      ...draft,
      name: String(draft.name || "").trim(),
      cardSearch: String(draft.cardSearch ?? "").trim(),
      jpyPerEur: String(draft.jpyPerEur || liveJpyPerEur || "165"),
      updatedAt: now,
      createdAt: draft.createdAt || now,
    });
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(ev) => ev.stopPropagation()}>
        <h2 className="modal-title">{isEdit ? "Edit product" : "Add product"}</h2>
        <form onSubmit={handleSubmit} className="arb-form">
          <label className="arb-label">
            Card search / identifier
            <input
              value={draft.cardSearch ?? ""}
              onChange={setField("cardSearch")}
              placeholder="sv3a 234, Charizard sv3a 234, Erika SAR 151"
            />
          </label>
          <label className="arb-label">
            Product name
            <input
              value={draft.name}
              onChange={setField("name")}
              placeholder="Optional if identifier is set"
            />
          </label>
          <p className="arb-hint">Save with identifier and/or name, open marketplace links, then add prices when ready.</p>
          <h3 className="arb-section-title">Prices (optional)</h3>
          <div className="arb-row">
            <label className="arb-label">
              Cardmarket (EUR)
              <input
                type="number"
                min="0"
                step="0.01"
                value={draft.cardmarketEur}
                onChange={setField("cardmarketEur")}
                placeholder="—"
              />
            </label>
            <label className="arb-label">
              SNKRDUNK (JPY)
              <input
                type="number"
                min="0"
                step="1"
                value={draft.snkrdunkJpy}
                onChange={setField("snkrdunkJpy")}
                placeholder="—"
              />
            </label>
          </div>
          <label className="arb-label">
            Exchange rate (JPY per 1 EUR)
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={draft.jpyPerEur}
              onChange={setField("jpyPerEur")}
              placeholder={liveJpyPerEur || "165"}
            />
          </label>
          <p className="arb-hint">
            Auto-filled from a live rate when available; otherwise 165. SNK EUR = JPY ÷ rate.
          </p>
          <h3 className="arb-section-title">Optional costs (EUR, Japan side)</h3>
          <div className="arb-row arb-row-3">
            <label className="arb-label">
              Shipping
              <input
                type="number"
                min="0"
                step="0.01"
                value={draft.shippingEur}
                onChange={setField("shippingEur")}
                placeholder="0"
              />
            </label>
            <label className="arb-label">
              Fees
              <input
                type="number"
                min="0"
                step="0.01"
                value={draft.feesEur}
                onChange={setField("feesEur")}
                placeholder="0"
              />
            </label>
            <label className="arb-label">
              Import / customs
              <input
                type="number"
                min="0"
                step="0.01"
                value={draft.customsEur}
                onChange={setField("customsEur")}
                placeholder="0"
              />
            </label>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={!canSave}>
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ArbitrageDashboard() {
  const [products, setProducts] = useState(() => loadProducts());
  const [modal, setModal] = useState({ open: false, product: null });
  const [liveJpyPerEur, setLiveJpyPerEur] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchJpyPerEur().then((rate) => {
      if (!cancelled) setLiveJpyPerEur(rate);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  function persist(next) {
    setProducts(next);
    saveProducts(next);
  }

  function handleDelete(id) {
    if (!window.confirm("Delete this product?")) return;
    persist(products.filter((x) => x.id !== id));
  }

  function handleSave(product) {
    const exists = products.some((x) => x.id === product.id);
    const next = exists ? products.map((x) => (x.id === product.id ? product : x)) : [product, ...products];
    persist(next);
    setModal({ open: false, product: null });
  }

  function handleExportCsv() {
    if (products.length === 0) return;
    downloadTextFile(CSV_FILENAME, buildArbitrageCsvSemicolon(products), "text/csv;charset=utf-8;");
  }

  function handleCardSearchChange(id, cardSearch) {
    persist(
      products.map((x) =>
        x.id === id ? { ...x, cardSearch, updatedAt: new Date().toISOString() } : x
      )
    );
  }

  const rows = useMemo(
    () =>
      products.map((p) => ({
        p,
        line: computeLine(p),
      })),
    [products]
  );

  return (
    <div className="arb-app">
      <header className="arb-header">
        <div className="arb-brand">
          <Coins className="arb-brand-icon" size={28} aria-hidden />
          <div>
            <h1>Arbitrage desk</h1>
            <p className="arb-tagline">Cardmarket (EU) vs SNKRDUNK (Japan) — quick compare</p>
          </div>
        </div>
        <div className="arb-header-actions">
          <button
            type="button"
            className="btn btn-ghost"
            disabled={products.length === 0}
            onClick={handleExportCsv}
            aria-disabled={products.length === 0}
          >
            <Download size={18} /> Export CSV
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() =>
              setModal({ open: true, product: createEmptyProduct(liveJpyPerEur ?? "") })
            }
          >
            <Plus size={18} /> Add product
          </button>
        </div>
      </header>

      <section className="arb-intro">
        <p>
          Add a card identifier first and open marketplace searches. Enter prices when you are ready — comparisons show "—" until
          both sides have values. The JPY/EUR rate loads automatically when possible.
        </p>
      </section>

      {products.length === 0 ? (
        <div className="arb-empty">
          <p>No products yet. Add one to compare EU vs Japan.</p>
        </div>
      ) : (
        <div className="arb-table-wrap">
          <table className="arb-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>CM EUR</th>
                <th>SNK JPY</th>
                <th>JPY/EUR</th>
                <th>SNK EUR</th>
                <th>+Costs EUR</th>
                <th>Japan all-in</th>
                <th>Diff EUR</th>
                <th>Diff %</th>
                <th>Result</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ p, line }) => {
                const badge = line.verdict ? VERDICT_BADGE[line.verdict] : null;
                const diffClass = line.verdict === "eu" ? "arb-eu-win" : line.verdict === "jp" ? "arb-jp-win" : "";

                return (
                  <tr key={p.id}>
                    <td className="arb-product-col">
                      <ProductResearchCell product={p} onCardSearchChange={handleCardSearchChange} />
                    </td>
                    <td>{formatOptionalEur(p.cardmarketEur)}</td>
                    <td>{formatOptionalJpy(p.snkrdunkJpy)}</td>
                    <td>{formatOptionalRate(p.jpyPerEur)}</td>
                    <td>{formatEur(line.snkEur)}</td>
                    <td>{formatExtrasEur(p)}</td>
                    <td className="arb-strong">{formatEur(line.japanTotalEur)}</td>
                    <td className={diffClass}>{formatEur(line.diffEur)}</td>
                    <td className={diffClass}>{formatPct(line.diffPct)}</td>
                    <td>
                      {badge ? (
                        <span className={badge.className}>{badge.label}</span>
                      ) : (
                        <span className="arb-muted">—</span>
                      )}
                    </td>
                    <td className="arb-actions">
                      <button type="button" className="icon-btn" aria-label="Edit" onClick={() => setModal({ open: true, product: p })}>
                        <Pencil size={16} />
                      </button>
                      <button type="button" className="icon-btn danger" aria-label="Delete" onClick={() => handleDelete(p.id)}>
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ProductModal
        open={modal.open}
        product={modal.product}
        isEdit={Boolean(modal.product && products.some((x) => x.id === modal.product.id))}
        liveJpyPerEur={liveJpyPerEur}
        onClose={() => setModal({ open: false, product: null })}
        onSave={handleSave}
      />
    </div>
  );
}
