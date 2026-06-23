import type { SiteEntry } from "@/types/site";

const STORAGE_KEY = "lighthouse-watch:sites";

export function loadSites(): SiteEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SiteEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSites(sites: SiteEntry[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sites));
}

export function normalizeUrl(input: string): string {
  let url = input.trim();
  if (!url) throw new Error("L'URL est requise.");
  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    url = `https://${url}`;
  }
  const parsed = new URL(url);
  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("Seuls les protocoles http et https sont acceptés.");
  }
  return parsed.href;
}

export function createSiteEntry(url: string): SiteEntry {
  return {
    id: crypto.randomUUID(),
    url: normalizeUrl(url),
    addedAt: new Date().toISOString(),
  };
}
