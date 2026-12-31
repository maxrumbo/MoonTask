"use client";

import { useState } from "react";
import {
  ChevronDown,
  Columns3,
  List,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { useTranslation } from "@/context/I18nContext";
import { TASK_STATUSES } from "@/lib/constants";
import type { TaskFiltersState, TaskStatus, User } from "@/types";

export type ViewMode = "board" | "list";

interface TaskFiltersProps {
  filters: TaskFiltersState;
  users: User[];
  viewMode: ViewMode;
  onChangeFilters: (next: TaskFiltersState) => void;
  onChangeView: (next: ViewMode) => void;
  onCreateTask: () => void;
}

export function TaskFilters({
  filters,
  users,
  viewMode,
  onChangeFilters,
  onChangeView,
  onCreateTask,
}: TaskFiltersProps) {
  const { t } = useTranslation();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const activeDropdownCount =
    (filters.status ? 1 : 0) + (filters.assigneeId ? 1 : 0);
  const hasActiveFilter = Boolean(filters.search || activeDropdownCount > 0);

  return (
    <search className="glass-panel flex h-full flex-col justify-between gap-3 rounded-3xl px-6 py-5">
      {/* Row 1: Activity-style Card Header + compact top-right action buttons */}
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-bold tracking-tight text-[#162033]">
          {t.dashboard.filters.cardTitle}
        </h2>

        <div className="flex items-center gap-1.5">
          {hasActiveFilter ? (
            <button
              type="button"
              onClick={() => onChangeFilters({ search: "", status: "", assigneeId: "" })}
              aria-label={t.dashboard.filters.clearFilters}
              title={t.dashboard.filters.clearFilters}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200/90 bg-white text-slate-500 shadow-2xs transition-colors hover:bg-slate-50 hover:text-[#162033] focus-visible:outline-2 focus-visible:outline-[#3B4B75]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            aria-expanded={mobileFiltersOpen}
            aria-label={t.dashboard.filters.filtersToggle}
            title={t.dashboard.filters.filtersToggle}
            className={`relative inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border px-2.5 text-xs font-medium shadow-2xs transition-colors sm:hidden ${
              mobileFiltersOpen || activeDropdownCount > 0
                ? "border-[#354B82]/30 bg-[#EBF0FA] text-[#354B82]"
                : "border-slate-200/90 bg-white text-slate-600"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            {activeDropdownCount > 0 ? (
              <span className="text-[11px] font-semibold">{activeDropdownCount}</span>
            ) : null}
          </button>

          <button
            type="button"
            id="new-task-button"
            onClick={onCreateTask}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-transparent bg-[#354B82] px-3 text-xs font-semibold text-white shadow-xs transition-all hover:bg-[#2A3D6B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#354B82]"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.4]" aria-hidden="true" />
            <span>{t.dashboard.filters.newTask}</span>
          </button>
        </div>
      </div>

      {/* Row 2: Full-width segmented tab bar (Daily / Weekly / Monthly style) */}
      <div
        role="group"
        aria-label="View mode"
        className="grid grid-cols-2 rounded-xl bg-[#EEF2F8] p-1"
      >
        <button
          type="button"
          id="view-board-btn"
          aria-pressed={viewMode === "board"}
          onClick={() => onChangeView("board")}
          className={`inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-xs transition-all focus-visible:outline-2 focus-visible:outline-[#3B4B75] ${
            viewMode === "board"
              ? "bg-white font-semibold text-[#354B82] shadow-2xs"
              : "font-medium text-slate-500 hover:text-slate-800"
          }`}
        >
          <Columns3 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.dashboard.filters.boardView}</span>
        </button>
        <button
          type="button"
          id="view-list-btn"
          aria-pressed={viewMode === "list"}
          onClick={() => onChangeView("list")}
          className={`inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-xs transition-all focus-visible:outline-2 focus-visible:outline-[#3B4B75] ${
            viewMode === "list"
              ? "bg-white font-semibold text-[#354B82] shadow-2xs"
              : "font-medium text-slate-500 hover:text-slate-800"
          }`}
        >
          <List className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.dashboard.filters.listView}</span>
        </button>
      </div>

      {/* Row 3 & 4: Clean structured inner fields (Search + Status/Assignee) */}
      <div className="space-y-2">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="task-search-input"
            type="search"
            spellCheck={false}
            value={filters.search}
            onChange={(e) => onChangeFilters({ ...filters, search: e.target.value })}
            placeholder={t.dashboard.filters.searchPlaceholder}
            aria-label={t.dashboard.filters.searchPlaceholder}
            className="h-9 w-full rounded-xl border border-slate-200/75 bg-[#F8FAFD] pr-3 pl-9 text-xs text-[#162033] placeholder:text-slate-400 transition-colors hover:border-slate-300/80 focus-visible:border-[#354B82] focus-visible:bg-white focus-visible:outline-none"
          />
        </div>

        <div
          className={`${
            mobileFiltersOpen ? "grid" : "hidden"
          } grid-cols-2 gap-2 sm:grid`}
        >
          <div className="relative">
            <select
              id="filter-status-select"
              aria-label={t.dashboard.filters.allStatuses}
              value={filters.status}
              onChange={(e) =>
                onChangeFilters({
                  ...filters,
                  status: e.target.value as TaskStatus | "",
                })
              }
              className="h-9 w-full cursor-pointer appearance-none rounded-xl border border-slate-200/75 bg-[#F8FAFD] pr-8 pl-3 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300/80 focus-visible:border-[#354B82] focus-visible:bg-white focus-visible:outline-none"
            >
              <option value="">{t.dashboard.filters.allStatuses}</option>
              {TASK_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {t.status[status]}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
          </div>

          <div className="relative">
            <select
              id="filter-assignee-select"
              aria-label={t.dashboard.filters.allAssignees}
              value={filters.assigneeId}
              onChange={(e) => onChangeFilters({ ...filters, assigneeId: e.target.value })}
              className="h-9 w-full cursor-pointer appearance-none rounded-xl border border-slate-200/75 bg-[#F8FAFD] pr-8 pl-3 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300/80 focus-visible:border-[#354B82] focus-visible:bg-white focus-visible:outline-none"
            >
              <option value="">{t.dashboard.filters.allAssignees}</option>
              {users.map((user) => (
                <option key={user.id} value={String(user.id)}>
                  {user.name}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    </search>
  );
}
