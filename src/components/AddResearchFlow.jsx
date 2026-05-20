import { useState, useEffect } from "react";
import { X, ChevronRight, ChevronLeft, Save } from "lucide-react";
import { createBlankItem } from "../utils/storage";

const STEPS = ["Card Info", "Details", "Prices", "PSA Data", "Notes"];
const LANGUAGES = ["Japanese", "English", "German", "Other"];
const CONDITIONS = ["NM", "EX", "GD", "LP", "MP", "PO", "Unknown"];
const STATUSES = ["researching", "watchlist", "bought", "graded", "sold", "avoid"];
const PRIORITIES = ["low", "medium", "high"];
const CATEGORIES = ["raw", "psa", "sealed-related", "other"];

function Field({ label, hint, children }) {
  return (
    <div className="field">
      <label className="field-label">
        {label}
        {hint && <span className="field-hint"> {hint}</span>}
      </label>
      {children}
    </div>
  );
}

function CoreCardFields({ item, set }) {
  return (
    <>
      <Field label="Card Query / Code" hint="(required)">
        <input
          value={item.query}
          onChange={set("query")}
          placeholder="e.g. Rayquaza EX 019/048"
          autoFocus
        />
      </Field>
      <Field label="Card Name" hint="(optional)">
        <input value={item.cardName} onChange={set("cardName")} placeholder="e.g. Rayquaza EX" />
      </Field>
      <Field label="Card Number" hint="(optional)">
        <input value={item.cardNumber} onChange={set("cardNumber")} placeholder="e.g. 019/048" />
      </Field>
      <Field label="Set Name" hint="(optional)">
        <input value={item.setName} onChange={set("setName")} placeholder="e.g. Rulers of the Heavens" />
      </Field>
    </>
  );
}

export default function AddResearchFlow({ initial, isExistingSession, onSave, onCancel }) {
  const [step, setStep] = useState(0);
  const [item, setItem] = useState(() => initial || createBlankItem());

  useEffect(() => {
    if (initial) setItem(initial);
  }, [initial]);

  const set = (key) => (e) =>
    setItem((prev) => ({ ...prev, [key]: e.target.value, updatedAt: new Date().toISOString() }));

  function handleSave() {
    if (!item.query.trim()) return;
    const final = { ...item, updatedAt: new Date().toISOString() };
    if (final.condition === "NM" && final.psa10Chance === "") {
      final.psa10Chance = 20;
    }
    if (final.condition === "NM" && final.psa9Chance === "") {
      final.psa9Chance = 55;
    }
    onSave(final);
  }

  const queryOk = !!item.query.trim();

  if (!isExistingSession) {
    return (
      <div className="modal-overlay" onClick={onCancel}>
        <div className="add-flow add-flow--quick" onClick={(e) => e.stopPropagation()}>
          <div className="add-flow-header">
            <h3>New research session</h3>
            <button type="button" className="modal-close" onClick={onCancel}>
              <X size={20} />
            </button>
          </div>
          <p className="create-flow-lede">
            Enter a card query to start. You can add prices and notes after creating, in the session
            detail view.
          </p>
          <div className="add-flow-body">
            <CoreCardFields item={item} set={set} />
          </div>
          <div className="add-flow-footer">
            <button type="button" className="btn btn-ghost" onClick={onCancel}>
              Cancel
            </button>
            <div className="spacer" />
            <button
              type="button"
              className={`btn btn-primary ${queryOk ? "btn-create-ready" : ""}`}
              onClick={handleSave}
              disabled={!queryOk}
            >
              Create research session
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="add-flow" onClick={(e) => e.stopPropagation()}>
        <div className="add-flow-header">
          <h3>Edit research session</h3>
          <button type="button" className="modal-close" onClick={onCancel}>
            <X size={20} />
          </button>
        </div>

        <div className="step-bar">
          {STEPS.map((s, i) => (
            <button
              key={s}
              type="button"
              className={`step-dot ${i === step ? "active" : ""} ${i < step ? "done" : ""}`}
              onClick={() => setStep(i)}
            >
              {i + 1}
            </button>
          ))}
        </div>
        <div className="step-title">{STEPS[step]}</div>

        <div className="add-flow-body">
          {step === 0 && <CoreCardFields item={item} set={set} />}

          {step === 1 && (
            <>
              <Field label="Language">
                <select value={item.language} onChange={set("language")}>
                  {LANGUAGES.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
              </Field>
              <Field label="Category">
                <select value={item.category} onChange={set("category")}>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </Field>
              <Field label="Condition">
                <select value={item.condition} onChange={set("condition")}>
                  {CONDITIONS.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </Field>
              <Field label="Status">
                <select value={item.status} onChange={set("status")}>
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </Field>
              <Field label="Priority">
                <select value={item.priority} onChange={set("priority")}>
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </Field>
            </>
          )}

          {step === 2 && (
            <>
              <Field label="Raw Purchase Price" hint="(\u20AC)">
                <input type="number" value={item.rawPurchasePrice} onChange={set("rawPurchasePrice")} placeholder="0.00" min="0" step="0.01" />
              </Field>
              <Field label="Raw Market Price" hint="(\u20AC)">
                <input type="number" value={item.rawMarketPrice} onChange={set("rawMarketPrice")} placeholder="0.00" min="0" step="0.01" />
              </Field>
              <Field label="Cardmarket NM Price" hint="(\u20AC)">
                <input type="number" value={item.cardmarketPrice} onChange={set("cardmarketPrice")} placeholder="0.00" min="0" step="0.01" />
              </Field>
              <Field label="SNKRDUNK Price" hint="(\u20AC)">
                <input type="number" value={item.snkrdunkPrice} onChange={set("snkrdunkPrice")} placeholder="0.00" min="0" step="0.01" />
              </Field>
              <Field label="eBay Sold Price" hint="(\u20AC)">
                <input type="number" value={item.ebaySoldPrice} onChange={set("ebaySoldPrice")} placeholder="0.00" min="0" step="0.01" />
              </Field>
            </>
          )}

          {step === 3 && (
            <>
              <Field label="PSA 10 Price" hint="(\u20AC)">
                <input type="number" value={item.psa10Price} onChange={set("psa10Price")} placeholder="0.00" min="0" step="0.01" />
              </Field>
              <Field label="PSA 9 Price" hint="(\u20AC)">
                <input type="number" value={item.psa9Price} onChange={set("psa9Price")} placeholder="0.00" min="0" step="0.01" />
              </Field>
              <Field label="PSA 8 Price" hint="(\u20AC)">
                <input type="number" value={item.psa8Price} onChange={set("psa8Price")} placeholder="0.00" min="0" step="0.01" />
              </Field>
              <div className="field-row">
                <Field label="PSA 10 Pop">
                  <input type="number" value={item.psa10Pop} onChange={set("psa10Pop")} placeholder="0" min="0" />
                </Field>
                <Field label="PSA 9 Pop">
                  <input type="number" value={item.psa9Pop} onChange={set("psa9Pop")} placeholder="0" min="0" />
                </Field>
              </div>
              <Field label="Total PSA Pop">
                <input type="number" value={item.totalPop} onChange={set("totalPop")} placeholder="0" min="0" />
              </Field>
              <Field label="Grading Cost" hint="(\u20AC)">
                <input type="number" value={item.gradingCost} onChange={set("gradingCost")} placeholder="25" min="0" step="0.01" />
              </Field>
              <div className="field-row">
                <Field label="PSA 10 Chance" hint="(%)">
                  <input
                    type="number"
                    value={item.psa10Chance}
                    onChange={set("psa10Chance")}
                    placeholder={item.condition === "NM" ? "20 (default)" : "0"}
                    min="0"
                    max="100"
                  />
                </Field>
                <Field label="PSA 9 Chance" hint="(%)">
                  <input
                    type="number"
                    value={item.psa9Chance}
                    onChange={set("psa9Chance")}
                    placeholder={item.condition === "NM" ? "55 (default)" : "0"}
                    min="0"
                    max="100"
                  />
                </Field>
              </div>
              <p className="assumption-note">
                If left empty for NM cards, defaults of 20% PSA 10 and 55% PSA 9 will be used.
                These are estimates and fully editable.
              </p>
            </>
          )}

          {step === 4 && (
            <Field label="Notes">
              <textarea
                value={item.notes}
                onChange={set("notes")}
                rows={5}
                placeholder="Add your research notes, observations, condition details..."
              />
            </Field>
          )}
        </div>

        <div className="add-flow-footer">
          {step > 0 && (
            <button type="button" className="btn btn-ghost" onClick={() => setStep(step - 1)}>
              <ChevronLeft size={16} /> Back
            </button>
          )}
          <div className="spacer" />
          {step < STEPS.length - 1 ? (
            <button
              type="button"
              className={`btn btn-primary ${queryOk ? "btn-create-ready" : ""}`}
              onClick={() => setStep(step + 1)}
              disabled={step === 0 && !queryOk}
            >
              Next <ChevronRight size={16} />
            </button>
          ) : (
            <button type="button" className="btn btn-primary btn-create-ready" onClick={handleSave} disabled={!queryOk}>
              <Save size={16} /> Update research session
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
