"use client";

import { useState } from "react";
import { ExternalLink, Loader2, Play, Trash2 } from "lucide-react";
import { CategoryPieChart } from "@/components/CategoryPieChart";
import { DeviceSwitch } from "@/components/DeviceSwitch";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { scoreBgClass, scoreTextClass } from "@/lib/score-colors";
import type { DeviceStrategy, RowState, SiteEntry } from "@/types/site";

interface SiteRowProps {
  site: SiteEntry;
  mobileRow: RowState;
  desktopRow: RowState;
  selectionMode: boolean;
  selected: boolean;
  onSelectChange: (selected: boolean) => void;
  onDelete: () => void;
  onAudit: () => void;
}

function truncateUrl(url: string, max = 40): string {
  try {
    const parsed = new URL(url);
    const hostname = parsed.hostname.replace(/^www\./i, "");
    const pathname = parsed.pathname === "/" ? "" : parsed.pathname;
    const display = hostname + pathname;
    return display.length > max ? `${display.slice(0, max)}…` : display;
  } catch {
    return url;
  }
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatShortDate(iso: string): string {
  return new Date(iso).toLocaleString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function SiteRow({
  site,
  mobileRow,
  desktopRow,
  selectionMode,
  selected,
  onSelectChange,
  onDelete,
  onAudit,
}: SiteRowProps) {
  const [strategy, setStrategy] = useState<DeviceStrategy>("desktop");
  const row = strategy === "mobile" ? mobileRow : desktopRow;
  const { loading, result, error } = row;

  const dateLabel =
    result && !loading
      ? formatShortDate(result.fetchedAt)
      : !loading && !error
        ? "Jamais audité"
        : null;

  return (
    <div className="rounded-lg border border-zinc-200 bg-white px-2.5 py-2 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <div className="grid grid-cols-[minmax(0,1fr)_1.75rem] items-start gap-x-1.5 gap-y-0">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1.5 sm:gap-x-3">
          {selectionMode && (
            <input
              type="checkbox"
              checked={selected}
              onChange={(e) => onSelectChange(e.target.checked)}
              className="h-3.5 w-3.5 shrink-0 rounded border-zinc-300 accent-zinc-900"
              aria-label={`Sélectionner ${site.url}`}
            />
          )}

          <div className="flex min-w-[120px] flex-1 items-center gap-1.5 overflow-hidden">
            <a
              href={site.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-w-0 items-center gap-0.5 text-sm font-medium text-zinc-900 hover:underline dark:text-zinc-100"
              title={site.url}
            >
              <span className="truncate">{truncateUrl(site.url)}</span>
              <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
            </a>
            {dateLabel && (
              <span className="shrink-0 text-[10px] text-zinc-400">
                · {dateLabel}
              </span>
            )}
          </div>

          <DeviceSwitch value={strategy} onChange={setStrategy} compact />

          <div className="flex items-center gap-1 sm:gap-1.5">
            {loading && (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin text-zinc-500" />
                <Skeleton className="h-8 w-8 rounded-full" />
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-10 rounded-full" />
                ))}
              </>
            )}

            {!loading && error && (
              <span className="max-w-[120px] truncate text-[10px] text-red-500">
                {error}
              </span>
            )}

            {!loading && (
              <Button
                variant="outline"
                size="icon"
                onClick={onAudit}
                disabled={loading}
                title="Auditer ce site"
                className="h-7 w-7 shrink-0"
              >
                <Play className="h-3 w-3" />
              </Button>
            )}

            {result && !loading && (
              <>
                <div
                  className={`flex h-8 w-8 shrink-0 flex-col items-center justify-center rounded-full border ${scoreBgClass(result.averageScore)}`}
                >
                  <span className="text-[7px] leading-none text-zinc-500">Moy</span>
                  <span
                    className={`text-xs font-bold leading-none ${scoreTextClass(result.averageScore)}`}
                  >
                    {result.averageScore}
                  </span>
                </div>
                <div className="flex items-center gap-0.5">
                  {result.categories.map((cat) => (
                    <CategoryPieChart key={cat.id} category={cat} size="sm" />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        <Button
          variant="ghost"
          size="icon"
          onClick={onDelete}
          title="Supprimer l'URL"
          className="col-start-2 row-start-1 h-7 w-7 shrink-0 justify-self-center"
        >
          <Trash2 className="h-3.5 w-3.5 text-zinc-500" />
        </Button>

        {result && !loading && (
          <Accordion type="single" collapsible className="col-span-2 -mt-1">
            <AccordionItem value="details" className="border-none">
              <AccordionTrigger className="!grid w-full grid-cols-[minmax(0,1fr)_1.75rem] gap-x-1.5 py-0 text-[11px] font-normal text-zinc-500 hover:no-underline [&>svg]:col-start-2 [&>svg]:h-3.5 [&>svg]:w-3.5 [&>svg]:justify-self-center">
                <span className="text-left">
                  Détails ({strategy === "mobile" ? "mobile" : "desktop"})
                </span>
              </AccordionTrigger>
              <AccordionContent className="pb-2 pt-1">
              <div className="space-y-4">
                <div>
                  <p className="mb-2 text-xs text-zinc-500">
                    Dernière mise à jour : {formatDate(result.fetchedAt)}
                  </p>
                  <h4 className="mb-2 text-sm font-medium">Core Web Vitals</h4>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                    {(
                      [
                        ["LCP", result.coreWebVitals.lcp],
                        ["CLS", result.coreWebVitals.cls],
                        ["TBT", result.coreWebVitals.tbt],
                        ["FCP", result.coreWebVitals.fcp],
                        ["SI", result.coreWebVitals.si],
                      ] as const
                    ).map(([label, value]) => (
                      <div
                        key={label}
                        className="rounded-lg bg-zinc-50 px-2 py-1.5 dark:bg-zinc-900"
                      >
                        <p className="text-[10px] text-zinc-500">{label}</p>
                        <p className="text-sm font-medium">{value ?? "—"}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {result.audits.filter((a) => a.type === "failed").length > 0 && (
                  <div>
                    <h4 className="mb-2 text-sm font-medium text-red-500">
                      Audits échoués
                    </h4>
                    <ul className="space-y-2">
                      {result.audits
                        .filter((a) => a.type === "failed")
                        .slice(0, 10)
                        .map((audit) => (
                          <li
                            key={audit.id}
                            className="rounded-lg border border-red-200/50 bg-red-50/50 p-2 dark:border-red-900/50 dark:bg-red-950/20"
                          >
                            <p className="text-sm font-medium">{audit.title}</p>
                            {audit.displayValue && (
                              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                                {audit.displayValue}
                              </p>
                            )}
                          </li>
                        ))}
                    </ul>
                  </div>
                )}

                {result.audits.filter((a) => a.type === "opportunity").length >
                  0 && (
                  <div>
                    <h4 className="mb-2 text-sm font-medium text-amber-500">
                      Opportunités
                    </h4>
                    <ul className="space-y-2">
                      {result.audits
                        .filter((a) => a.type === "opportunity")
                        .slice(0, 10)
                        .map((audit) => (
                          <li
                            key={audit.id}
                            className="rounded-lg border border-amber-200/50 bg-amber-50/50 p-2 dark:border-amber-900/50 dark:bg-amber-950/20"
                          >
                            <p className="text-sm font-medium">{audit.title}</p>
                            {audit.displayValue && (
                              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                                {audit.displayValue}
                              </p>
                            )}
                          </li>
                        ))}
                    </ul>
                  </div>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
        )}
      </div>
    </div>
  );
}
