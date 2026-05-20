import { Search } from "lucide-react";

export default function EmptyState() {
  return (
    <div className="empty-state">
      <Search size={48} strokeWidth={1.2} />
      <h3>No research sessions yet</h3>
      <p>Enter a card code above to start a session. You&apos;ll link sources and fill prices by hand until the AI agent is connected.</p>
    </div>
  );
}
