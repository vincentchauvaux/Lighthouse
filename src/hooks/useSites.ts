"use client";

import { useCallback, useEffect, useState } from "react";
import {
  createSiteEntry,
  loadSites,
  normalizeUrl,
  saveSites,
} from "@/lib/storage";
import { MAX_SITES } from "@/lib/pagespeed";
import type { SiteEntry } from "@/types/site";

export function useSites() {
  const [sites, setSites] = useState<SiteEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      setSites(loadSites());
      setHydrated(true);
    });
  }, []);

  const addSite = useCallback(
    (rawUrl: string) => {
      const url = normalizeUrl(rawUrl);
      setSites((current) => {
        if (current.some((s) => s.url === url)) {
          throw new Error("Cette URL est déjà dans la liste.");
        }
        if (current.length >= MAX_SITES) {
          throw new Error(
            `Maximum ${MAX_SITES} URLs pour éviter de dépasser le quota API.`,
          );
        }
        const next = [...current, createSiteEntry(url)];
        saveSites(next);
        return next;
      });
    },
    [],
  );

  const removeSite = useCallback((id: string) => {
    setSites((current) => {
      const next = current.filter((s) => s.id !== id);
      saveSites(next);
      return next;
    });
  }, []);

  return { sites, hydrated, addSite, removeSite };
}
