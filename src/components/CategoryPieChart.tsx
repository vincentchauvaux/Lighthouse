"use client";

import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { CATEGORY_SHORT_LABELS, scoreColor } from "@/lib/score-colors";
import type { LighthouseCategory } from "@/types/site";

interface CategoryPieChartProps {
  category: LighthouseCategory;
  size?: "sm" | "md";
}

function PieDonut({
  score,
  color,
  innerRadius,
  outerRadius,
}: {
  score: number;
  color: string;
  innerRadius: number;
  outerRadius: number;
}) {
  const data = [
    { name: "score", value: score },
    { name: "rest", value: Math.max(0, 100 - score) },
  ];

  return (
    <PieChart>
      <Pie
        data={data}
        dataKey="value"
        innerRadius={innerRadius}
        outerRadius={outerRadius}
        startAngle={90}
        endAngle={-270}
        stroke="none"
      >
        <Cell fill={color} />
        <Cell fill="#52525b" />
      </Pie>
    </PieChart>
  );
}

export function CategoryPieChart({
  category,
  size = "md",
}: CategoryPieChartProps) {
  const score = category.score;
  const color = scoreColor(score);
  const label = CATEGORY_SHORT_LABELS[category.id] ?? category.id;

  if (size === "sm") {
    return (
      <div className="flex w-11 shrink-0 flex-col items-center gap-0">
        <div className="h-9 w-9">
          <ResponsiveContainer width="100%" height="100%">
            <PieDonut score={score} color={color} innerRadius={10} outerRadius={16} />
          </ResponsiveContainer>
        </div>
        <span className="text-[8px] font-medium leading-none text-zinc-500">
          {label}
        </span>
        <span
          className="text-[10px] font-semibold leading-none"
          style={{ color }}
        >
          {score}
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="h-16 w-16">
        <ResponsiveContainer width="100%" height="100%">
          <PieDonut score={score} color={color} innerRadius={20} outerRadius={30} />
        </ResponsiveContainer>
      </div>
      <span className="text-[10px] font-medium text-zinc-500">{label}</span>
      <span className="text-xs font-semibold" style={{ color }}>
        {score}
      </span>
    </div>
  );
}

export function CategoryPieChartResponsive({
  category,
}: {
  category: LighthouseCategory;
}) {
  return (
    <>
      <div className="sm:hidden">
        <CategoryPieChart category={category} size="sm" />
      </div>
      <div className="hidden sm:block">
        <CategoryPieChart category={category} size="md" />
      </div>
    </>
  );
}
