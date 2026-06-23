"use client";

import dynamic from "next/dynamic";

const Dashboard = dynamic(
  () => import("@/components/Dashboard").then((m) => m.Dashboard),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[50vh] items-center justify-center text-zinc-500">
        Chargement…
      </div>
    ),
  },
);

export function HomeClient() {
  return <Dashboard />;
}
