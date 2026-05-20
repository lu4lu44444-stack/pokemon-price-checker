import { ExternalLink } from "lucide-react";
import {
  buildCardmarketSearchUrl,
  buildPsaPopSearchUrl,
  buildPsaSiteSearchUrl,
  buildSnkrdunkGoogleSiteSearchUrl,
  buildEbaySoldSearchUrl,
  buildGooglePokemonCardSearchUrl,
} from "../utils/searchLinks";

const KIND_LABEL = {
  direct: "Direct search",
  googleFallback: "Google fallback",
};

const SOURCES = [
  {
    key: "psaPop",
    label: "PSA Pop",
    build: buildPsaPopSearchUrl,
    kind: "direct",
    color: "#6366f1",
  },
  {
    key: "psaSearch",
    label: "PSA Search",
    build: buildPsaSiteSearchUrl,
    kind: "googleFallback",
    color: "#818cf8",
  },
  {
    key: "cardmarket",
    label: "Cardmarket",
    build: buildCardmarketSearchUrl,
    kind: "direct",
    color: "#3b82f6",
  },
  {
    key: "snkrdunk",
    label: "SNKRDUNK",
    build: buildSnkrdunkGoogleSiteSearchUrl,
    kind: "googleFallback",
    color: "#06b6d4",
  },
  {
    key: "ebay",
    label: "eBay Sold",
    build: buildEbaySoldSearchUrl,
    kind: "direct",
    color: "#f59e0b",
  },
  {
    key: "google",
    label: "Google",
    build: buildGooglePokemonCardSearchUrl,
    kind: "googleFallback",
    color: "#64748b",
  },
];

export default function ResearchSourceButtons({ query }) {
  if (!query?.trim()) return null;
  const q = query.trim();
  return (
    <div className="ext-links" role="group" aria-label="External research sources">
      {SOURCES.map((s) => (
        <a
          key={s.key}
          href={s.build(q)}
          target="_blank"
          rel="noopener noreferrer"
          className="ext-link-btn"
          style={{ "--link-accent": s.color }}
        >
          <ExternalLink size={14} aria-hidden />
          <span className="ext-link-text">
            <span className="ext-link-name">{s.label}</span>
            <span className={`ext-link-kind ext-link-kind--${s.kind}`}>
              {KIND_LABEL[s.kind]}
            </span>
          </span>
        </a>
      ))}
    </div>
  );
}