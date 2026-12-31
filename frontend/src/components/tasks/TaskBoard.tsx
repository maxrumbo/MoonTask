"use client";

import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { Plus } from "lucide-react";
import { useTranslation } from "@/context/I18nContext";
import { TASK_STATUSES } from "@/lib/constants";
import { TaskCard } from "@/components/tasks/TaskCard";
import { MoonPhaseIcon } from "@/components/ui/MoonPhaseIcon";
import type { Task, TaskStatus } from "@/types";

interface TaskBoardProps {
  tasks: Task[];
  onCreateInColumn: (status: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onChangeStatus: (taskId: number, status: TaskStatus) => void;
}

function KanbanColumn({
  status,
  tasks,
  onCreateInColumn,
  onEdit,
  onDelete,
  onChangeStatus,
}: {
  status: TaskStatus;
  tasks: Task[];
  onCreateInColumn: (status: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onChangeStatus: (taskId: number, status: TaskStatus) => void;
}) {
  const { t } = useTranslation();
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <section
      ref={setNodeRef}
      aria-label={t.status[status]}
      className={`glass-panel flex min-h-[18rem] flex-col rounded-3xl transition-all lg:max-h-[580px] ${
        isOver ? "ring-2 ring-[#3B4B75]/40" : ""
      }`}
    >
      <div className="flex shrink-0 items-center justify-between px-5 pt-4 pb-3">
        <div className="flex items-center gap-2">
          <MoonPhaseIcon status={status} className="h-3.5 w-3.5" />
          <h2 className="text-sm font-semibold text-[#162033]">{t.status[status]}</h2>
          <span className="text-xs font-medium tabular-nums text-slate-400">
            {tasks.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onCreateInColumn(status)}
          aria-label={`${t.dashboard.board.addInColumn}: ${t.status[status]}`}
          title={t.dashboard.board.addInColumn}
          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-[#3B4B75] focus-visible:outline-2 focus-visible:outline-[#3B4B75]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="column-scroll flex flex-1 flex-col gap-2.5 overflow-y-auto px-3.5 pb-4">
        {tasks.length === 0 ? (
          <div className="flex flex-1 items-center justify-center rounded-2xl bg-[#F4F7FC]/60 px-4 py-10 text-center text-xs text-slate-400">
            {t.dashboard.board.emptyColumn}
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={onEdit}
              onDelete={onDelete}
              onChangeStatus={onChangeStatus}
            />
          ))
        )}
      </div>
    </section>
  );
}

export function TaskBoard({
  tasks,
  onCreateInColumn,
  onEdit,
  onDelete,
  onChangeStatus,
}: TaskBoardProps) {
  const { t } = useTranslation();
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [mobileStatus, setMobileStatus] = useState<TaskStatus>("Todo");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  );

  function handleDragStart(event: DragStartEvent) {
    const task = event.active.data.current?.task as Task | undefined;
    if (task) setActiveTask(task);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveTask(null);
    if (!over) return;

    const dragged = active.data.current?.task as Task | undefined;
    const targetStatus = over.id as TaskStatus;
    if (!dragged || !TASK_STATUSES.includes(targetStatus)) return;
    if (dragged.status !== targetStatus) {
      onChangeStatus(dragged.id, targetStatus);
    }
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveTask(null)}
    >
      {/* Mobile: compact status tab switcher to prevent 3-column vertical stack */}
      <div className="space-y-3 lg:hidden">
        <div
          role="tablist"
          aria-label={t.dashboard.filters.boardView}
          className="glass-panel grid grid-cols-3 gap-1 rounded-full p-1"
        >
          {TASK_STATUSES.map((status) => {
            const count = tasks.filter((task) => task.status === status).length;
            const active = mobileStatus === status;
            return (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMobileStatus(status)}
                className={`inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full px-2 text-xs font-medium transition-all focus-visible:outline-2 focus-visible:outline-[#3B4B75] ${
                  active
                    ? "bg-[#3B4B75] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <MoonPhaseIcon status={status} className="h-3 w-3" inverted={active} />
                <span className="truncate">{t.status[status]}</span>
                <span
                  className={`tabular-nums ${
                    active ? "text-blue-100" : "text-slate-400"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <KanbanColumn
          status={mobileStatus}
          tasks={tasks.filter((task) => task.status === mobileStatus)}
          onCreateInColumn={onCreateInColumn}
          onEdit={onEdit}
          onDelete={onDelete}
          onChangeStatus={onChangeStatus}
        />
      </div>

      {/* Desktop: 3-column drag-and-drop board */}
      <div className="hidden grid-cols-3 gap-4 lg:grid">
        {TASK_STATUSES.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            tasks={tasks.filter((task) => task.status === status)}
            onCreateInColumn={onCreateInColumn}
            onEdit={onEdit}
            onDelete={onDelete}
            onChangeStatus={onChangeStatus}
          />
        ))}
      </div>

      <DragOverlay>
        {activeTask ? (
          <TaskCard
            task={activeTask}
            onEdit={onEdit}
            onDelete={onDelete}
            onChangeStatus={onChangeStatus}
            isOverlay
          />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
