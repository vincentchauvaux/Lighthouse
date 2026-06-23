import type { RowState, SiteEntry, SortState } from "@/types/site";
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

function getSortableSiteLabel(url: string): string {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./i, "").toLowerCase();
    return host;
  } catch {
    return url.toLowerCase();
  }
}

export function sortSites(
  sites: SiteEntry[],
  rows: Map<string, RowState>,
  sort: SortState,
): SiteEntry[] {
  const sorted = [...sites];
  const desc = sort.direction === "desc";

  if (sort.field === "alpha") {
    sorted.sort((a, b) => {
      const cmp = getSortableSiteLabel(a.url).localeCompare(
        getSortableSiteLabel(b.url),
        "fr",
      );
      return desc ? -cmp : cmp;
    });
    return sorted;
  }

  sorted.sort((a, b) => {
    const scoreA = getSiteSortScore(a, rows);
    const scoreB = getSiteSortScore(b, rows);

    if (scoreA === null && scoreB === null) {
      const cmp = getSortableSiteLabel(a.url).localeCompare(
        getSortableSiteLabel(b.url),
        "fr",
      );
      return desc ? -cmp : cmp;
    }
    if (scoreA === null) return 1;
    if (scoreB === null) return -1;

    if (scoreA !== scoreB) {
      return desc ? scoreB - scoreA : scoreA - scoreB;
    }

    const cmp = getSortableSiteLabel(a.url).localeCompare(
      getSortableSiteLabel(b.url),
      "fr",
    );
    return desc ? -cmp : cmp;
  });

  return sorted;
}
