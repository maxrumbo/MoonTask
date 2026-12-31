"use client";

import { useTranslation } from "@/context/I18nContext";
import { isTaskOverdue } from "@/lib/date";
import { MoonPhaseIcon } from "@/components/ui/MoonPhaseIcon";
import type { Task, TaskStatus } from "@/types";

export function TaskStats({ tasks }: { tasks: Task[] }) {
  const { t } = useTranslation();

  const total = tasks.length;
  const todo = tasks.filter((item) => item.status === "Todo").length;
  const inProgress = tasks.filter((item) => item.status === "In Progress").length;
  const done = tasks.filter((item) => item.status === "Done").length;
  const overdue = tasks.filter((item) => isTaskOverdue(item.deadline, item.status)).length;
  const completionPct = total > 0 ? Math.round((done / total) * 100) : 0;

  const segments = [
    {
      key: "done",
      label: t.dashboard.stats.done,
      count: done,
      pct: total > 0 ? (done / total) * 100 : 0,
      color: "bg-[#354B82]",
    },
    {
      key: "inProgress",
      label: t.dashboard.stats.inProgress,
      count: inProgress,
      pct: total > 0 ? (inProgress / total) * 100 : 0,
      color: "bg-[#7B93C6]",
    },
    {
      key: "todo",
      label: t.dashboard.stats.todo,
      count: todo,
      pct: total > 0 ? (todo / total) * 100 : 0,
      color: "bg-[#CFD9EC]",
    },
  ].filter((segment) => segment.count > 0);

  const metrics: {
    key: string;
    label: string;
    value: number;
    status?: TaskStatus;
    dot?: string;
  }[] = [
    { key: "todo", label: t.dashboard.stats.todo, value: todo, status: "Todo" },
    {
      key: "inProgress",
      label: t.dashboard.stats.inProgress,
      value: inProgress,
      status: "In Progress",
    },
    { key: "done", label: t.dashboard.stats.done, value: done, status: "Done" },
    {
      key: "overdue",
      label: t.dashboard.stats.overdue,
      value: overdue,
      dot: "bg-rose-500",
    },
  ];

  return (
    <section
      aria-label={t.dashboard.stats.overview}
      className="moon-metric-card flex h-full flex-col justify-between gap-4 rounded-3xl px-6 py-5"
    >
      {/* Row 1: Editorial heading (left) + Hero completion figure (right) */}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl font-bold leading-tight tracking-tight text-[#162033]">
            {t.common.appName}
            <span className="block font-normal text-slate-400">
              {t.dashboard.stats.overview}
            </span>
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            {t.dashboard.stats.overviewSubtitle}
          </p>
        </div>

        <div className="shrink-0 text-right">
          <p className="text-3xl font-bold leading-none tracking-tight tabular-nums text-[#162033] sm:text-[36px]">
            {completionPct}%
          </p>
          <p className="mt-1.5 text-xs font-medium tabular-nums text-slate-500">
            {done} {t.dashboard.stats.ofLabel} {total} {t.dashboard.stats.doneLower}
          </p>
        </div>
      </div>

      {/* Row 2: Smooth full-width segmented pill progress bar */}
      <div
        role="img"
        aria-label={`${completionPct}% ${t.dashboard.stats.completedLabel}: ${done} ${t.dashboard.stats.done}, ${inProgress} ${t.dashboard.stats.inProgress}, ${todo} ${t.dashboard.stats.todo}`}
        className="flex h-3.5 w-full items-center gap-1 rounded-full bg-white/85 p-[3px] shadow-[inset_0_1px_2px_rgba(22,32,51,0.06)] ring-1 ring-[#354B82]/10"
      >
        {segments.length > 0 ? (
          segments.map((segment) => (
            <div
              key={segment.key}
              style={{ width: `${segment.pct}%` }}
              title={`${segment.label}: ${segment.count}`}
              className={`h-full rounded-full transition-all duration-500 ease-out ${segment.color}`}
            />
          ))
        ) : (
          <div className="h-full w-full rounded-full bg-slate-200/70" />
        )}
      </div>

      {/* Row 3: Clean 4-column status metric strip */}
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
        {metrics.map((item) => (
          <div key={item.key} className="min-w-0">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
              {item.status ? (
                <MoonPhaseIcon status={item.status} className="h-3 w-3" />
              ) : (
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${item.dot}`}
                  aria-hidden="true"
                />
              )}
              <span className="truncate">{item.label}</span>
            </dt>
            <dd className="mt-1.5 text-2xl font-bold leading-none tracking-tight tabular-nums text-[#162033]">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
