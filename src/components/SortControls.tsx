"use client";

import { ArrowDownAZ, ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SortMode } from "@/types/site";

interface SortControlsProps {
  sortMode: SortMode;
  onSortChange: (mode: SortMode) => void;
  pendingCount: number;
  totalAudits: number;
}

export function SortControls({
  sortMode,
  onSortChange,
  pendingCount,
  totalAudits,
}: SortControlsProps) {
  const completed = totalAudits - pendingCount;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap gap-2">
        <Button
          variant={sortMode === "score-desc" ? "default" : "outline"}
          size="sm"
          onClick={() => onSortChange("score-desc")}
        >
          <ArrowUpDown className="h-3.5 w-3.5" />
          Score desk. ↓
        </Button>
        <Button
          variant={sortMode === "score-asc" ? "default" : "outline"}
          size="sm"
          onClick={() => onSortChange("score-asc")}
        >
          <ArrowUpDown className="h-3.5 w-3.5" />
          Score desk. ↑
        </Button>
        <Button
          variant={sortMode === "alpha" ? "default" : "outline"}
          size="sm"
          onClick={() => onSortChange("alpha")}
        >
          <ArrowDownAZ className="h-3.5 w-3.5" />
          URL A→Z
        </Button>
      </div>
      {totalAudits > 0 && (
        <p className="text-sm text-zinc-500">
          {pendingCount > 0
            ? `${completed}/${totalAudits} audits terminés`
            : `${totalAudits} audits à jour`}
        </p>
      )}
    </div>
  );
}
