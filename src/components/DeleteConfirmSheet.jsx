import { AlertTriangle, X } from "lucide-react";

export default function DeleteConfirmSheet({ item, onConfirm, onCancel }) {
  if (!item) return null;
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="delete-sheet" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onCancel}><X size={20} /></button>
        <AlertTriangle size={36} className="delete-icon" />
        <h3>Delete this research session?</h3>
        <p className="delete-name">{item.cardName || item.query}</p>
        <p className="delete-sub">This action cannot be undone.</p>
        <div className="delete-actions">
          <button className="btn btn-ghost" onClick={onCancel}>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  );
}
