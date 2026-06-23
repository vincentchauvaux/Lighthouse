"use client";

import { useMemo } from "react";
import { sortSites } from "@/lib/sort-sites";
import { SiteRow } from "@/components/SiteRow";
import type { RowState, SiteEntry, SortMode } from "@/types/site";
import { rowKey } from "@/types/site";

interface SiteListProps {
  sites: SiteEntry[];
  rows: Map<string, RowState>;
  sortMode: SortMode;
  selectionMode: boolean;
  selectedIds: Set<string>;
  onSelectChange: (siteId: string, selected: boolean) => void;
  onRemove: (id: string) => void;
  onAudit: (site: SiteEntry) => void;
}

function getRowOrLoading(
  site: SiteEntry,
  strategy: RowState["strategy"],
  rows: Map<string, RowState>,
): RowState {
  return (
    rows.get(rowKey(site.id, strategy)) ?? {
      siteId: site.id,
      url: site.url,
      strategy,
      loading: false,
    }
  );
}

export function SiteList({
  sites,
  rows,
  sortMode,
  selectionMode,
  selectedIds,
  onSelectChange,
  onRemove,
  onAudit,
}: SiteListProps) {
  const sortedSites = useMemo(
    () => sortSites(sites, rows, sortMode),
    [sites, rows, sortMode],
  );

  if (sites.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50 px-6 py-16 text-center dark:border-zinc-700 dark:bg-zinc-900/50">
        <p className="text-lg font-medium text-zinc-700 dark:text-zinc-300">
          Aucun site à suivre
        </p>
        <p className="mt-2 text-sm text-zinc-500">
          Ajoutez une URL puis cliquez sur « Tout auditer » pour lancer les
          analyses Lighthouse.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {sortedSites.map((site) => (
        <SiteRow
          key={site.id}
          site={site}
          mobileRow={getRowOrLoading(site, "mobile", rows)}
          desktopRow={getRowOrLoading(site, "desktop", rows)}
          selectionMode={selectionMode}
          selected={selectedIds.has(site.id)}
          onSelectChange={(checked) => onSelectChange(site.id, checked)}
          onDelete={() => onRemove(site.id)}
          onAudit={() => onAudit(site)}
        />
      ))}
    </div>
  );
}
