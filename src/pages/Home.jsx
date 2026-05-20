import { useState, useMemo } from "react";
import { Plus, Search, ArrowUpDown, BarChart3 } from "lucide-react";
import { loadItems, saveItems, createBlankItem } from "../utils/storage";
import { opportunityScore, psa10Upside } from "../utils/calculations";
import ResearchCard from "../components/ResearchCard";
import AddResearchFlow from "../components/AddResearchFlow";
import DeleteConfirmSheet from "../components/DeleteConfirmSheet";
import DashboardStats from "../components/DashboardStats";
import ComparePanel from "../components/ComparePanel";
import EmptyState from "../components/EmptyState";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "researching", label: "Researching" },
  { key: "watchlist", label: "Watchlist" },
  { key: "bought", label: "Purchased" },
  { key: "grade", label: "Grade candidates" },
  { key: "avoid", label: "Avoid" },
];

const SORTS = [
  { key: "opp", label: "Opportunity" },
  { key: "newest", label: "Newest" },
  { key: "upside", label: "Highest Upside" },
  { key: "risk", label: "Lowest Risk" },
];

export default function Home() {
  const [items, setItems] = useState(() => loadItems());
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("newest");
  const [addOpen, setAddOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [compareOpen, setCompareOpen] = useState(false);
  const [openDetailSessionId, setOpenDetailSessionId] = useState(null);

  function persist(next) {
    setItems(next);
    saveItems(next);
  }

  function handleQuickCreate() {
    if (!search.trim()) {
      setAddOpen(true);
      return;
    }
    const blank = createBlankItem(search.trim());
    setEditItem(blank);
    setAddOpen(true);
  }

  function handleSave(item) {
    const exists = items.find((i) => i.id === item.id);
    const isNew = !exists;
    let next;
    if (exists) {
      next = items.map((i) => (i.id === item.id ? item : i));
    } else {
      next = [item, ...items];
    }
    persist(next);
    setAddOpen(false);
    setEditItem(null);
    setSearch("");
    if (isNew) {
      setFilter("all");
      setOpenDetailSessionId(item.id);
    }
  }

  function handleDelete() {
    if (!deleteItem) return;
    persist(items.filter((i) => i.id !== deleteItem.id));
    setSelectedIds((prev) => {
      const n = new Set(prev);
      n.delete(deleteItem.id);
      return n;
    });
    setDeleteItem(null);
  }

  function handleDuplicate(item) {
    const dup = {
      ...item,
      id: crypto.randomUUID(),
      cardName: item.cardName + " (copy)",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    persist([dup, ...items]);
  }

  function handleStatusChange(id, status) {
    persist(
      items.map((i) =>
        i.id === id ? { ...i, status, updatedAt: new Date().toISOString() } : i
      )
    );
  }

  function toggleSelect(id) {
    setSelectedIds((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else if (n.size < 4) n.add(id);
      return n;
    });
  }

  const filtered = useMemo(() => {
    let list = items;

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (i) =>
          i.query.toLowerCase().includes(q) ||
          i.cardName.toLowerCase().includes(q) ||
          i.cardNumber.toLowerCase().includes(q) ||
          i.setName.toLowerCase().includes(q)
      );
    }

    if (filter === "grade") {
      list = list.filter((i) => {
        const s = opportunityScore(i);
        return s !== null && s >= 55;
      });
    } else if (filter !== "all") {
      list = list.filter((i) => i.status === filter);
    }

    list = [...list].sort((a, b) => {
      switch (sort) {
        case "opp": {
          const sa = opportunityScore(a) ?? -1;
          const sb = opportunityScore(b) ?? -1;
          return sb - sa;
        }
        case "upside": {
          const ua =
            psa10Upside(a.rawPurchasePrice || a.rawMarketPrice, a.gradingCost, a.psa10Price) ??
            -Infinity;
          const ub =
            psa10Upside(b.rawPurchasePrice || b.rawMarketPrice, b.gradingCost, b.psa10Price) ??
            -Infinity;
          return ub - ua;
        }
        case "risk": {
          const ra = opportunityScore(a) ?? 999;
          const rb = opportunityScore(b) ?? 999;
          return rb - ra;
        }
        default:
          return new Date(b.createdAt) - new Date(a.createdAt);
      }
    });

    return list;
  }, [items, search, filter, sort]);

  const compareItems = useMemo(
    () => items.filter((i) => selectedIds.has(i.id)),
    [items, selectedIds]
  );

  return (
    <div className="home">
      <header className="app-header">
        <div className="header-left">
          <h1 className="logo">PopCheck</h1>
          <span className="subtitle">Manual PSA pop &amp; price research (not a portfolio)</span>
        </div>
        <button
          className="btn btn-primary btn-icon"
          onClick={() => {
            setEditItem(null);
            setAddOpen(true);
          }}
        >
          <Plus size={18} />
        </button>
      </header>

      <div className="search-bar">
        <div className="search-input-wrap">
          <Search size={18} className="search-icon" />
          <input
            className="search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Enter card code or name\u2026"
            onKeyDown={(e) => e.key === "Enter" && handleQuickCreate()}
          />
        </div>
        <button className="btn btn-primary" onClick={handleQuickCreate}>
          <Plus size={16} /> {search.trim() ? "Start session" : "New session"}
        </button>
      </div>
      <p className="search-hint">
        Enter a card code to open a research session: sources, your notes, and (later) an AI agent. No auto-import yet.
      </p>

      <DashboardStats items={items} />

      <div className="controls-row">
        <div className="filter-chips">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              className={`chip ${filter === f.key ? "active" : ""}`}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="sort-select-wrap">
          <ArrowUpDown size={14} />
          <select className="sort-select" value={sort} onChange={(e) => setSort(e.target.value)}>
            {SORTS.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {selectedIds.size >= 2 && (
        <div className="compare-bar">
          <span>{selectedIds.size} sessions selected</span>
          <button className="btn btn-sm btn-primary" onClick={() => setCompareOpen(true)}>
            <BarChart3 size={14} /> Compare
          </button>
          <button className="btn btn-sm btn-ghost" onClick={() => setSelectedIds(new Set())}>
            Clear
          </button>
        </div>
      )}

      <div className="cards-list">
        {filtered.length === 0 ? (
          <EmptyState />
        ) : (
          filtered.map((item) => (
            <ResearchCard
              key={item.id}
              item={item}
              selected={selectedIds.has(item.id)}
              onToggleSelect={() => toggleSelect(item.id)}
              onEdit={(it) => {
                setEditItem(it);
                setAddOpen(true);
              }}
              onDelete={setDeleteItem}
              onDuplicate={handleDuplicate}
              onStatusChange={handleStatusChange}
              openDetailAfterCreate={openDetailSessionId === item.id}
              onOpenDetailHandled={() => setOpenDetailSessionId(null)}
            />
          ))
        )}
      </div>

      {addOpen && (
        <AddResearchFlow
          initial={editItem}
          isExistingSession={!!(editItem && items.some((i) => i.id === editItem.id))}
          onSave={handleSave}
          onCancel={() => {
            setAddOpen(false);
            setEditItem(null);
          }}
        />
      )}

      <DeleteConfirmSheet
        item={deleteItem}
        onConfirm={handleDelete}
        onCancel={() => setDeleteItem(null)}
      />

      {compareOpen && (
        <ComparePanel items={compareItems} onClose={() => setCompareOpen(false)} />
      )}
    </div>
  );
}
