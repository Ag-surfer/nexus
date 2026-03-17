"use client";

import { Search } from "lucide-react";

export function DeepSearchButton() {
  return (
    <button
      type="button"
      onClick={() => document.dispatchEvent(new CustomEvent("open-deep-search-dialog"))}
      className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium bg-garden-gold text-garden-bg hover:bg-garden-gold-dim transition-colors"
    >
      <Search className="h-3.5 w-3.5" />
      Deep Search
    </button>
  );
}
