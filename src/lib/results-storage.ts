import type { DeviceStrategy, LighthouseResult, RowState } from "@/types/site";
import { rowKey } from "@/types/site";

const RESULTS_KEY = "lighthouse-watch:results";

export type StoredResults = Record<
  string,
  Partial<Record<DeviceStrategy, LighthouseResult>>
>;

export function loadResults(): StoredResults {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(RESULTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as StoredResults;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function saveResult(
  siteId: string,
  strategy: DeviceStrategy,
  result: LighthouseResult,
): void {
  if (typeof window === "undefined") return;
  const all = loadResults();
  all[siteId] = { ...all[siteId], [strategy]: result };
  localStorage.setItem(RESULTS_KEY, JSON.stringify(all));
}

export function removeSiteResults(siteId: string): void {
  if (typeof window === "undefined") return;
  const all = loadResults();
  delete all[siteId];
  localStorage.setItem(RESULTS_KEY, JSON.stringify(all));
}

export function resultsToRowMap(
  sites: { id: string; url: string }[],
  stored: StoredResults,
): Map<string, RowState> {
  const map = new Map<string, RowState>();
  for (const site of sites) {
    for (const strategy of ["mobile", "desktop"] as const) {
      const result = stored[site.id]?.[strategy];
      if (result) {
        map.set(rowKey(site.id, strategy), {
          siteId: site.id,
          url: site.url,
          strategy,
          loading: false,
          result,
        });
      }
    }
  }
  return map;
}
