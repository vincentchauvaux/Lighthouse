import type { RowState, SiteEntry, SortMode } from "@/types/site";
import { rowKey } from "@/types/site";

/** Score desktop affiché par défaut, sinon mobile. */
export function getSiteSortScore(
  site: SiteEntry,
  rows: Map<string, RowState>,
): number | null {
  const desktop = rows.get(rowKey(site.id, "desktop"))?.result?.averageScore;
  if (desktop != null) return desktop;
  const mobile = rows.get(rowKey(site.id, "mobile"))?.result?.averageScore;
  if (mobile != null) return mobile;
  return null;
}

export function sortSites(
  sites: SiteEntry[],
  rows: Map<string, RowState>,
  sortMode: SortMode,
): SiteEntry[] {
  const sorted = [...sites];

  if (sortMode === "alpha") {
    sorted.sort((a, b) => a.url.localeCompare(b.url, "fr"));
    return sorted;
  }

  const desc = sortMode === "score-desc";

  sorted.sort((a, b) => {
    const scoreA = getSiteSortScore(a, rows);
    const scoreB = getSiteSortScore(b, rows);

    if (scoreA === null && scoreB === null) {
      return a.url.localeCompare(b.url, "fr");
    }
    if (scoreA === null) return 1;
    if (scoreB === null) return -1;

    if (scoreA !== scoreB) {
      return desc ? scoreB - scoreA : scoreA - scoreB;
    }

    return a.url.localeCompare(b.url, "fr");
  });

  return sorted;
}
