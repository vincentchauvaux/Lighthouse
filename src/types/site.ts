export type DeviceStrategy = "mobile" | "desktop";

export type CategoryId =
  | "performance"
  | "accessibility"
  | "best-practices"
  | "seo";

export interface SiteEntry {
  id: string;
  url: string;
  addedAt: string;
}

export interface LighthouseCategory {
  id: CategoryId;
  title: string;
  score: number;
  description: string;
}

export interface AuditDetail {
  id: string;
  title: string;
  description: string;
  score: number | null;
  displayValue?: string;
  numericValue?: number;
  type: "failed" | "opportunity" | "passed";
}

export interface CoreWebVitals {
  lcp?: string;
  cls?: string;
  tbt?: string;
  fcp?: string;
  si?: string;
}

export interface LighthouseResult {
  siteId: string;
  url: string;
  strategy: DeviceStrategy;
  fetchedAt: string;
  averageScore: number;
  categories: LighthouseCategory[];
  audits: AuditDetail[];
  coreWebVitals: CoreWebVitals;
  error?: string;
}

export type SortField = "score" | "alpha";
export type SortDirection = "asc" | "desc";

export interface SortState {
  field: SortField;
  direction: SortDirection;
}

export interface RowState {
  siteId: string;
  url: string;
  strategy: DeviceStrategy;
  loading: boolean;
  result?: LighthouseResult;
  error?: string;
}

export function rowKey(siteId: string, strategy: DeviceStrategy): string {
  return `${siteId}::${strategy}`;
}
