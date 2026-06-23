"use client";

import { cn } from "@/lib/utils";
import type { DeviceStrategy } from "@/types/site";

interface DeviceSwitchProps {
  value: DeviceStrategy;
  onChange: (value: DeviceStrategy) => void;
  compact?: boolean;
}

export function DeviceSwitch({ value, onChange, compact }: DeviceSwitchProps) {
  return (
    <div
      className={cn(
        "inline-flex shrink-0 rounded-md border border-zinc-200 bg-zinc-100 p-0.5 dark:border-zinc-700 dark:bg-zinc-900",
        compact ? "rounded-md" : "rounded-lg",
      )}
      role="group"
      aria-label="Choisir mobile ou desktop"
    >
      {(["mobile", "desktop"] as const).map((strategy) => (
        <button
          key={strategy}
          type="button"
          onClick={() => onChange(strategy)}
          className={cn(
            "rounded font-medium transition-colors",
            compact ? "px-2 py-0.5 text-[10px]" : "rounded-md px-3 py-1 text-xs",
            value === strategy
              ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-100"
              : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300",
          )}
        >
          {strategy === "mobile" ? "Mob." : "Desk."}
        </button>
      ))}
    </div>
  );
}
