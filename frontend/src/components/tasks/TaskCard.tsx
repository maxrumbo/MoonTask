"use client";

import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Pencil, Trash2 } from "lucide-react";
import { useTranslation } from "@/context/I18nContext";
import { TASK_STATUSES } from "@/lib/constants";
import { formatDeadline, isTaskDueToday, isTaskOverdue } from "@/lib/date";
import type { Task, TaskStatus } from "@/types";

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onChangeStatus: (taskId: number, status: TaskStatus) => void;
  isOverlay?: boolean;
}

const statusSurfaceClass: Record<TaskStatus, string> = {
  Todo: "task-row-todo",
  "In Progress": "task-row-inprogress",
  Done: "task-row-done",
};

export function TaskCard({
  task,
  onEdit,
  onDelete,
  onChangeStatus,
  isOverlay = false,
}: TaskCardProps) {
  const { locale, t } = useTranslation();
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `task-${task.id}`,
    data: { task },
    disabled: isOverlay,
  });

  const overdue = isTaskOverdue(task.deadline, task.status);
  const dueToday = isTaskDueToday(task.deadline) && task.status !== "Done";

  const style = transform
    ? { transform: CSS.Translate.toString(transform) }
    : undefined;

  return (
    <article
      ref={isOverlay ? undefined : setNodeRef}
      style={style}
      className={`${statusSurfaceClass[task.status]} group rounded-2xl px-3.5 py-3 ${
        isDragging ? "opacity-40" : ""
      } ${isOverlay ? "bg-white shadow-xl ring-2 ring-[#3B4B75]/25" : ""}`}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          aria-label={t.dashboard.board.dragHint}
          title={t.dashboard.board.dragHint}
          className={`mt-0.5 flex h-8 w-8 shrink-0 cursor-grab items-center justify-center rounded-full shadow-2xs transition-colors hover:text-[#162033] active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-[#3B4B75] ${
            task.status === "In Progress"
              ? "bg-white/95 text-[#3B4B75]"
              : "bg-white text-slate-400"
          }`}
          {...(isOverlay ? {} : listeners)}
          {...(isOverlay ? {} : attributes)}
        >
          <GripVertical className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3
              className={`truncate text-sm font-semibold leading-snug ${
                task.status === "Done"
                  ? "text-slate-400 line-through"
                  : "text-[#162033]"
              }`}
              title={task.title}
            >
              {task.title}
            </h3>

            {task.deadline ? (
              <span
                className={`shrink-0 text-xs font-medium tabular-nums ${
                  task.status === "Done" ? "text-slate-400" : "text-slate-700"
                }`}
              >
                {formatDeadline(task.deadline, locale)}
              </span>
            ) : null}
          </div>

          <div className="mt-0.5 flex items-center justify-between gap-2 text-xs text-slate-500">
            <span className="truncate">
              {task.assignee ? task.assignee.name : t.dashboard.card.unassigned}
            </span>
            {overdue ? (
              <span className="shrink-0 font-medium text-rose-600">
                {t.dashboard.card.overdue}
              </span>
            ) : dueToday ? (
              <span className="shrink-0 font-medium text-[#3B4B75]">
                {t.dashboard.card.dueToday}
              </span>
            ) : null}
          </div>

          {task.description ? (
            <p
              className={`mt-1.5 line-clamp-1 text-xs ${
                task.status === "Done" ? "text-slate-400" : "text-slate-500/90"
              }`}
            >
              {task.description}
            </p>
          ) : null}

          <div className="mt-2 flex items-center justify-between gap-2">
            <label className="sr-only" htmlFor={`card-status-${task.id}`}>
              {t.dashboard.card.statusLabel}
            </label>
            <select
              id={`card-status-${task.id}`}
              value={task.status}
              onChange={(e) => onChangeStatus(task.id, e.target.value as TaskStatus)}
              className="cursor-pointer rounded-md bg-transparent py-0.5 pr-1 text-xs font-medium text-slate-500 transition-colors hover:text-[#162033] focus-visible:bg-white focus-visible:outline-2 focus-visible:outline-[#3B4B75]"
            >
              {TASK_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {t.status[status]}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-0.5 opacity-80 transition-opacity group-hover:opacity-100">
              <button
                type="button"
                onClick={() => onEdit(task)}
                aria-label={`${t.dashboard.card.editTask}: ${task.title}`}
                title={t.common.edit}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-white/80 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-[#3B4B75]"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(task)}
                aria-label={`${t.dashboard.card.deleteTask}: ${task.title}`}
                title={t.common.delete}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-[#3B4B75]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
