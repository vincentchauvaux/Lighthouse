"use client";

import { useCallback, useState } from "react";
import { Gauge } from "lucide-react";
import { AddUrlForm } from "@/components/AddUrlForm";
import { AuditControls } from "@/components/AuditControls";
import { SiteList } from "@/components/SiteList";
import { SortControls } from "@/components/SortControls";
import { useLighthouseResults } from "@/hooks/useLighthouseResults";
import { useSites } from "@/hooks/useSites";
import { MAX_SITES } from "@/lib/pagespeed";
import type { SortMode } from "@/types/site";

export function Dashboard() {
  const { sites, hydrated, addSite, removeSite } = useSites();
  const { rows, pendingCount, totalAudits, auditSite, auditSites, auditAll } =
    useLighthouseResults(sites, hydrated);
  const [sortMode, setSortMode] = useState<SortMode>("score-desc");
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const handleToggleSelection = useCallback(() => {
    setSelectionMode((prev) => {
      if (prev) setSelectedIds(new Set());
      return !prev;
    });
  }, []);

  const handleSelectChange = useCallback((siteId: string, selected: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (selected) next.add(siteId);
      else next.delete(siteId);
      return next;
    });
  }, []);

  const handleAuditSelected = useCallback(() => {
    const targets = sites.filter((s) => selectedIds.has(s.id));
    auditSites(targets);
  }, [auditSites, selectedIds, sites]);

  if (!hydrated) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-zinc-500">
        Chargement…
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10">
      <header className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900">
            <Gauge className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Lighthouse Watch
            </h1>
            <p className="text-sm text-zinc-500">
              Suivez les scores SEO et performance de vos sites
            </p>
          </div>
        </div>
        <AddUrlForm onAdd={addSite} siteCount={sites.length} />
        {sites.length >= MAX_SITES && (
          <p className="text-sm text-amber-600">
            Limite de {MAX_SITES} URLs atteinte pour préserver le quota API
            PageSpeed.
          </p>
        )}
      </header>

      {sites.length > 0 && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <AuditControls
              selectionMode={selectionMode}
              selectedCount={selectedIds.size}
              pendingCount={pendingCount}
              siteCount={sites.length}
              onToggleSelection={handleToggleSelection}
              onAuditAll={auditAll}
              onAuditSelected={handleAuditSelected}
            />
            <SortControls
              sortMode={sortMode}
              onSortChange={setSortMode}
              pendingCount={pendingCount}
              totalAudits={totalAudits}
            />
          </div>
        </div>
      )}

      <SiteList
        sites={sites}
        rows={rows}
        sortMode={sortMode}
        selectionMode={selectionMode}
        selectedIds={selectedIds}
        onSelectChange={handleSelectChange}
        onRemove={removeSite}
        onAudit={auditSite}
      />
    </div>
  );
}
