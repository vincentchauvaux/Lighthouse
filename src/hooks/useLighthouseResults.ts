"use client";

import { useCallback, useEffect, useState } from "react";
import {
  loadResults,
  removeSiteResults,
  resultsToRowMap,
  saveResult,
} from "@/lib/results-storage";
import type {
  DeviceStrategy,
  LighthouseResult,
  RowState,
  SiteEntry,
} from "@/types/site";
import { rowKey } from "@/types/site";

function makeLoadingRow(site: SiteEntry, strategy: DeviceStrategy): RowState {
  return {
    siteId: site.id,
    url: site.url,
    strategy,
    loading: true,
  };
}

export function useLighthouseResults(sites: SiteEntry[], hydrated: boolean) {
  const [rows, setRows] = useState<Map<string, RowState>>(new Map());
  const [pendingCount, setPendingCount] = useState(0);
  const [resultsLoaded, setResultsLoaded] = useState(false);

  useEffect(() => {
    if (!hydrated || resultsLoaded) return;
    const stored = loadResults();
    queueMicrotask(() => {
      setRows(resultsToRowMap(sites, stored));
      setResultsLoaded(true);
    });
  }, [hydrated, resultsLoaded, sites]);

  useEffect(() => {
    if (!hydrated) return;
    const siteIds = new Set(sites.map((s) => s.id));
    const stored = loadResults();
    for (const id of Object.keys(stored)) {
      if (!siteIds.has(id)) removeSiteResults(id);
    }
    queueMicrotask(() => {
      setRows((prev) => {
        const next = new Map<string, RowState>();
        for (const [key, row] of prev) {
          if (siteIds.has(row.siteId)) next.set(key, row);
        }
        return next;
      });
    });
  }, [hydrated, sites]);

  const fetchOne = useCallback(
    async (site: SiteEntry, strategy: DeviceStrategy) => {
      const key = rowKey(site.id, strategy);

      setRows((prev) => {
        const next = new Map(prev);
        next.set(key, makeLoadingRow(site, strategy));
        return next;
      });
      setPendingCount((c) => c + 1);

      try {
        const params = new URLSearchParams({
          url: site.url,
          strategy,
          siteId: site.id,
        });
        const response = await fetch(`/api/lighthouse?${params.toString()}`);
        const data = (await response.json()) as LighthouseResult & {
          error?: string;
        };

        if (!response.ok) {
          throw new Error(data.error ?? "Échec de l'audit Lighthouse.");
        }

        saveResult(site.id, strategy, data);

        setRows((prev) => {
          const next = new Map(prev);
          next.set(key, {
            siteId: site.id,
            url: site.url,
            strategy,
            loading: false,
            result: data,
          });
          return next;
        });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Erreur inconnue.";
        setRows((prev) => {
          const next = new Map(prev);
          next.set(key, {
            siteId: site.id,
            url: site.url,
            strategy,
            loading: false,
            error: message,
          });
          return next;
        });
      } finally {
        setPendingCount((c) => Math.max(0, c - 1));
      }
    },
    [],
  );

  const auditSite = useCallback(
    (site: SiteEntry) => {
      void fetchOne(site, "mobile");
      void fetchOne(site, "desktop");
    },
    [fetchOne],
  );

  const auditSites = useCallback(
    (targets: SiteEntry[]) => {
      for (const site of targets) {
        auditSite(site);
      }
    },
    [auditSite],
  );

  const auditAll = useCallback(() => {
    auditSites(sites);
  }, [auditSites, sites]);

  return {
    rows,
    pendingCount,
    totalAudits: sites.length * 2,
    fetchOne,
    auditSite,
    auditSites,
    auditAll,
  };
}
