"use client";

import {
  ArrowDownAZ,
  ArrowDownWideNarrow,
  ArrowUpAZ,
  ArrowUpWideNarrow,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SortState } from "@/types/site";

interface SortControlsProps {
  sort: SortState;
  onSortChange: (sort: SortState) => void;
  pendingCount: number;
  totalAudits: number;
  siteCount: number;
}

function toggleDirection(direction: SortState["direction"]): SortState["direction"] {
  return direction === "desc" ? "asc" : "desc";
}

export function SortControls({
  sort,
  onSortChange,
  pendingCount,
  totalAudits,
  siteCount,
}: SortControlsProps) {
  const completed = totalAudits - pendingCount;
  const isScore = sort.field === "score";
  const isAlpha = sort.field === "alpha";
  const scoreDesc = isScore ? sort.direction === "desc" : true;
  const alphaAsc = isAlpha ? sort.direction === "asc" : true;

  function handleScoreClick() {
    if (isScore) {
      onSortChange({ field: "score", direction: toggleDirection(sort.direction) });
    } else {
      onSortChange({ field: "score", direction: "desc" });
    }
  }

  function handleAlphaClick() {
    if (isAlpha) {
      onSortChange({ field: "alpha", direction: toggleDirection(sort.direction) });
    } else {
      onSortChange({ field: "alpha", direction: "asc" });
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap gap-2">
        <Button
          variant={isScore ? "default" : "outline"}
          size="sm"
          onClick={handleScoreClick}
          title={scoreDesc ? "Score décroissant — cliquer pour inverser" : "Score croissant — cliquer pour inverser"}
        >
          {scoreDesc ? (
            <ArrowDownWideNarrow className="h-3.5 w-3.5" />
          ) : (
            <ArrowUpWideNarrow className="h-3.5 w-3.5" />
          )}
          Score {scoreDesc ? "↓" : "↑"}
        </Button>
        <Button
          variant={isAlpha ? "default" : "outline"}
          size="sm"
          onClick={handleAlphaClick}
          title={alphaAsc ? "URL A→Z — cliquer pour inverser" : "URL Z→A — cliquer pour inverser"}
        >
          {alphaAsc ? (
            <ArrowDownAZ className="h-3.5 w-3.5" />
          ) : (
            <ArrowUpAZ className="h-3.5 w-3.5" />
          )}
          URL {alphaAsc ? "A→Z" : "Z→A"}
        </Button>
      </div>
      {totalAudits > 0 && (
        <p className="text-sm text-zinc-500">
          {pendingCount > 0
            ? `${completed}/${totalAudits} analyses · ${siteCount} sites (mobile + desktop)`
            : `${siteCount} sites · analyses à jour`}
        </p>
      )}
    </div>
  );
}
