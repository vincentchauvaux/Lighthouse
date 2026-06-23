"use client";

import { CheckSquare, Play, Square } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AuditControlsProps {
  selectionMode: boolean;
  selectedCount: number;
  pendingCount: number;
  siteCount: number;
  onToggleSelection: () => void;
  onAuditAll: () => void;
  onAuditSelected: () => void;
}

export function AuditControls({
  selectionMode,
  selectedCount,
  pendingCount,
  siteCount,
  onToggleSelection,
  onAuditAll,
  onAuditSelected,
}: AuditControlsProps) {
  const isAuditing = pendingCount > 0;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        variant={selectionMode ? "default" : "outline"}
        size="sm"
        onClick={onToggleSelection}
        disabled={siteCount === 0}
      >
        {selectionMode ? (
          <CheckSquare className="h-3.5 w-3.5" />
        ) : (
          <Square className="h-3.5 w-3.5" />
        )}
        {selectionMode ? "Annuler sélection" : "Sélectionner"}
      </Button>

      {selectionMode ? (
        <Button
          size="sm"
          onClick={onAuditSelected}
          disabled={selectedCount === 0 || isAuditing}
        >
          <Play className="h-3.5 w-3.5" />
          Auditer la sélection{selectedCount > 0 ? ` (${selectedCount})` : ""}
        </Button>
      ) : (
        <Button
          size="sm"
          onClick={onAuditAll}
          disabled={siteCount === 0 || isAuditing}
        >
          <Play className="h-3.5 w-3.5" />
          Tout auditer
        </Button>
      )}
    </div>
  );
}
