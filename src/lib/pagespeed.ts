import type {
  AuditDetail,
  CategoryId,
  CoreWebVitals,
  DeviceStrategy,
  LighthouseCategory,
  LighthouseResult,
} from "@/types/site";

const CATEGORY_IDS: CategoryId[] = [
  "performance",
  "accessibility",
  "best-practices",
  "seo",
];

interface PsiAudit {
  id?: string;
  title?: string;
  description?: string;
  score?: number | null;
  displayValue?: string;
  numericValue?: number;
  details?: { type?: string };
}

interface PsiCategory {
  id?: string;
  title?: string;
  description?: string;
  score?: number | null;
}

interface PsiResponse {
  error?: { message?: string };
  lighthouseResult?: {
    categories?: Record<string, PsiCategory>;
    audits?: Record<string, PsiAudit>;
  };
}

function scoreToPercent(score: number | null | undefined): number {
  if (score == null) return 0;
  return Math.round(score * 100);
}

function parseCategories(
  raw?: Record<string, PsiCategory>,
): LighthouseCategory[] {
  return CATEGORY_IDS.map((id) => {
    const cat = raw?.[id];
    return {
      id,
      title: cat?.title ?? id,
      score: scoreToPercent(cat?.score),
      description: cat?.description ?? "",
    };
  });
}

function parseCoreWebVitals(
  audits?: Record<string, PsiAudit>,
): CoreWebVitals {
  return {
    lcp: audits?.["largest-contentful-paint"]?.displayValue,
    cls: audits?.["cumulative-layout-shift"]?.displayValue,
    tbt: audits?.["total-blocking-time"]?.displayValue,
    fcp: audits?.["first-contentful-paint"]?.displayValue,
    si: audits?.["speed-index"]?.displayValue,
  };
}

function parseAudits(audits?: Record<string, PsiAudit>): AuditDetail[] {
  if (!audits) return [];

  const details: AuditDetail[] = [];

  for (const [id, audit] of Object.entries(audits)) {
    if (audit.score == null) continue;

    const isOpportunity = audit.details?.type === "opportunity";
    const isFailed = audit.score < 1;

    if (!isOpportunity && !isFailed) continue;

    details.push({
      id,
      title: audit.title ?? id,
      description: audit.description ?? "",
      score: audit.score,
      displayValue: audit.displayValue,
      numericValue: audit.numericValue,
      type: isOpportunity ? "opportunity" : "failed",
    });
  }

  return details.sort((a, b) => (a.score ?? 1) - (b.score ?? 1));
}

export function parsePsiResponse(
  data: PsiResponse,
  siteId: string,
  url: string,
  strategy: DeviceStrategy,
): LighthouseResult {
  if (data.error?.message) {
    throw new Error(data.error.message);
  }

  const lighthouse = data.lighthouseResult;
  if (!lighthouse?.categories) {
    throw new Error("Réponse PageSpeed invalide.");
  }

  const categories = parseCategories(lighthouse.categories);
  const averageScore = Math.round(
    categories.reduce((sum, c) => sum + c.score, 0) / categories.length,
  );

  return {
    siteId,
    url,
    strategy,
    fetchedAt: new Date().toISOString(),
    averageScore,
    categories,
    audits: parseAudits(lighthouse.audits),
    coreWebVitals: parseCoreWebVitals(lighthouse.audits),
  };
}

export function buildPsiUrl(
  targetUrl: string,
  strategy: DeviceStrategy,
  apiKey: string,
): string {
  const params = new URLSearchParams({
    url: targetUrl,
    strategy,
    key: apiKey,
  });

  for (const category of CATEGORY_IDS) {
    params.append("category", category);
  }

  return `https://pagespeedonline.googleapis.com/pagespeedonline/v5/runPagespeed?${params.toString()}`;
}

/**
 * Limite côté app (pas une limite Google).
 * Quota PageSpeed : ~25 000 appels/jour → 2 appels/URL/audit (mobile+desktop).
 * Ex. 100 URLs × 2 = 200 appels pour « Tout auditer ».
 */
export const MAX_SITES = 100;
