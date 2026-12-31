"use client";

import { Calendar, Pencil, Plus, Trash2 } from "lucide-react";
import { useTranslation } from "@/context/I18nContext";
import { TASK_STATUSES } from "@/lib/constants";
import { formatDeadline, isTaskDueToday, isTaskOverdue } from "@/lib/date";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { Task, TaskStatus } from "@/types";

interface TaskTableProps {
  tasks: Task[];
  hasFilters: boolean;
  onCreateTask: () => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onChangeStatus: (taskId: number, status: TaskStatus) => void;
}

export function TaskTable({
  tasks,
  hasFilters,
  onCreateTask,
  onEdit,
  onDelete,
  onChangeStatus,
}: TaskTableProps) {
  const { locale, t } = useTranslation();

  if (tasks.length === 0) {
    return (
      <div className="glass-panel rounded-3xl px-6 py-14 text-center">
        <p className="text-sm text-slate-600">
          {hasFilters ? t.dashboard.table.emptyFiltered : t.dashboard.table.emptyWorkspace}
        </p>
        {!hasFilters ? (
          <div className="mt-4">
            <Button onClick={onCreateTask}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{t.dashboard.table.createFirst}</span>
            </Button>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="glass-panel overflow-hidden rounded-3xl">
      <div
        tabIndex={0}
        role="region"
        aria-label={t.dashboard.table.title}
        className="task-table-region column-scroll focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#3B4B75]"
      >
        <table className="task-table w-full border-separate border-spacing-0 text-left text-sm">
          <thead className="sticky top-0 z-10 text-xs font-semibold text-slate-500">
            <tr>
              <th
                scope="col"
                className="border-b border-slate-200/90 bg-white/95 px-5 py-3.5 backdrop-blur-sm"
              >
                {t.dashboard.table.title}
              </th>
              <th
                scope="col"
                className="border-b border-slate-200/90 bg-white/95 px-4 py-3.5 backdrop-blur-sm"
              >
                {t.dashboard.table.status}
              </th>
              <th
                scope="col"
                className="border-b border-slate-200/90 bg-white/95 px-4 py-3.5 backdrop-blur-sm"
              >
                {t.dashboard.table.deadline}
              </th>
              <th
                scope="col"
                className="border-b border-slate-200/90 bg-white/95 px-4 py-3.5 backdrop-blur-sm"
              >
                {t.dashboard.table.assignee}
              </th>
              <th
                scope="col"
                className="border-b border-slate-200/90 bg-white/95 px-5 py-3.5 text-right backdrop-blur-sm"
              >
                {t.dashboard.table.actions}
              </th>
            </tr>
          </thead>
          <tbody className="[&>tr:not(:last-child)>*]:border-b [&>tr:not(:last-child)>*]:border-slate-200/80">
            {tasks.map((task) => {
              const overdue = isTaskOverdue(task.deadline, task.status);
              const dueToday = isTaskDueToday(task.deadline) && task.status !== "Done";

              return (
                <tr key={task.id} className="transition-colors hover:bg-slate-50/70">
                  <th scope="row" className="max-w-md px-5 py-3.5 font-normal">
                    <p
                      className={`font-semibold ${
                        task.status === "Done"
                          ? "text-slate-500 line-through"
                          : "text-slate-900"
                      }`}
                    >
                      {task.title}
                    </p>
                    {task.description ? (
                      <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                        {task.description}
                      </p>
                    ) : null}
                  </th>

                  <td data-label={t.dashboard.table.status} className="px-4 py-3.5">
                    <div className="inline-flex items-center gap-2">
                      <StatusBadge status={task.status} label={t.status[task.status]} />
                      <label className="sr-only" htmlFor={`table-status-${task.id}`}>
                        {t.dashboard.card.statusLabel}
                      </label>
                      <select
                        id={`table-status-${task.id}`}
                        value={task.status}
                        onChange={(e) =>
                          onChangeStatus(task.id, e.target.value as TaskStatus)
                        }
                        className="min-h-8 rounded-md border border-slate-200 bg-white px-2 text-xs text-slate-700 focus-visible:border-blue-700 focus-visible:outline-2 focus-visible:outline-blue-700"
                      >
                        {TASK_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {t.status[status]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>

                  <td
                    data-label={t.dashboard.table.deadline}
                    className="whitespace-nowrap px-4 py-3.5 text-xs tabular-nums"
                  >
                    {task.deadline ? (
                      <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        <span>{formatDeadline(task.deadline, locale)}</span>
                        {overdue ? (
                          <span className="text-rose-600">({t.dashboard.card.overdue})</span>
                        ) : dueToday ? (
                          <span className="text-[#3B4B75]">({t.dashboard.card.dueToday})</span>
                        ) : null}
                      </span>
                    ) : (
                      <span className="text-slate-400">{t.dashboard.card.noDeadline}</span>
                    )}
                  </td>

                  <td data-label={t.dashboard.table.assignee} className="px-4 py-3.5 text-xs">
                    {task.assignee ? (
                      <span className="font-medium text-slate-800">{task.assignee.name}</span>
                    ) : (
                      <span className="text-slate-400">{t.dashboard.card.unassigned}</span>
                    )}
                  </td>

                  <td
                    data-label={t.dashboard.table.actions}
                    className="whitespace-nowrap px-5 py-3.5 text-right"
                  >
                    <div className="inline-flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEdit(task)}
                        aria-label={`${t.dashboard.card.editTask}: ${task.title}`}
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.common.edit}</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDelete(task)}
                        aria-label={`${t.dashboard.card.deleteTask}: ${task.title}`}
                        className="text-red-600 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.common.delete}</span>
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
