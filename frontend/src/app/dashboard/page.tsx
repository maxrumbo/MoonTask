"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useTranslation } from "@/context/I18nContext";
import { useTasks } from "@/hooks/useTasks";
import { useUsers } from "@/hooks/useUsers";
import { ChatWidget } from "@/components/chat/ChatWidget";
import { AppHeader } from "@/components/layout/AppHeader";
import { DeleteTaskDialog } from "@/components/tasks/DeleteTaskDialog";
import { TaskBoard } from "@/components/tasks/TaskBoard";
import { TaskFilters, type ViewMode } from "@/components/tasks/TaskFilters";
import { TaskFormModal } from "@/components/tasks/TaskFormModal";
import { TaskStats } from "@/components/tasks/TaskStats";
import { TaskTable } from "@/components/tasks/TaskTable";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import type { Task, TaskFiltersState, TaskPayload, TaskStatus } from "@/types";

export default function DashboardPage() {
  const router = useRouter();
  const { user, ready, logout } = useAuth();
  const { t } = useTranslation();

  const [filters, setFilters] = useState<TaskFiltersState>({
    status: "",
    assigneeId: "",
    search: "",
  });
  const [viewMode, setViewMode] = useState<ViewMode>("board");
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultStatus, setDefaultStatus] = useState<TaskStatus>("Todo");
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const [feedback, setFeedback] = useState<{ type: "info" | "error"; text: string } | null>(
    null,
  );

  useEffect(() => {
    if (ready && !user) {
      router.replace("/login");
    }
  }, [ready, user, router]);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 3500);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const authenticated = ready && user !== null;
  const { users } = useUsers(authenticated);
  const { tasks, loading, error, reload, addTask, editTask, changeStatus, removeTask } =
    useTasks(authenticated, filters);

  if (!ready || !user) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-3">
        <Spinner size="lg" />
        <p className="text-sm text-slate-500">{t.dashboard.loadingWorkspace}</p>
      </main>
    );
  }

  function handleLogout() {
    logout();
    router.replace("/login");
  }

  function openCreate(status: TaskStatus = "Todo") {
    setEditingTask(null);
    setDefaultStatus(status);
    setFormOpen(true);
  }

  function openEdit(task: Task) {
    setEditingTask(task);
    setDefaultStatus(task.status);
    setFormOpen(true);
  }

  async function handleFormSubmit(payload: TaskPayload) {
    if (editingTask) {
      await editTask(editingTask.id, payload);
      setFeedback({ type: "info", text: t.dashboard.toast.taskUpdated });
    } else {
      await addTask(payload);
      setFeedback({ type: "info", text: t.dashboard.toast.taskCreated });
    }
  }

  async function handleStatusChange(taskId: number, status: TaskStatus) {
    try {
      await changeStatus(taskId, status);
    } catch {
      setFeedback({ type: "error", text: t.dashboard.toast.statusUpdateFailed });
    }
  }

  async function handleDeleteConfirm(taskId: number) {
    await removeTask(taskId);
    setFeedback({ type: "info", text: t.dashboard.toast.taskDeleted });
  }

  const hasFilters = Boolean(filters.search || filters.status || filters.assigneeId);

  return (
    <div className="min-h-dvh">
      <AppHeader user={user} onLogout={handleLogout} />

      <main className="mx-auto max-w-7xl space-y-5 px-4 py-6 pb-24 sm:px-6">
        {feedback ? (
          <div
            role={feedback.type === "error" ? "alert" : "status"}
            aria-live="polite"
            className={`flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm shadow-2xs backdrop-blur-md ${
              feedback.type === "error"
                ? "border-red-200 bg-red-50/90 text-red-700"
                : "border-white/90 bg-white/85 text-[#2C3A5E]"
            }`}
          >
            <span>{feedback.text}</span>
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch">
          <div className="lg:col-span-7">
            <TaskStats tasks={tasks} />
          </div>
          <div className="lg:col-span-5">
            <TaskFilters
              filters={filters}
              users={users}
              viewMode={viewMode}
              onChangeFilters={setFilters}
              onChangeView={setViewMode}
              onCreateTask={() => openCreate("Todo")}
            />
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white py-20">
            <Spinner size="lg" />
            <p className="text-sm text-slate-500">{t.dashboard.loadingWorkspace}</p>
          </div>
        ) : error ? (
          <div
            role="alert"
            className="flex flex-col items-center justify-center gap-3 rounded-xl border border-red-200 bg-red-50 px-6 py-12 text-center"
          >
            <AlertCircle className="h-6 w-6 text-red-600" aria-hidden="true" />
            <p className="text-sm font-medium text-red-800">{t.dashboard.loadError}</p>
            <Button variant="secondary" size="sm" onClick={reload}>
              {t.common.retry}
            </Button>
          </div>
        ) : viewMode === "board" ? (
          <TaskBoard
            tasks={tasks}
            onCreateInColumn={openCreate}
            onEdit={openEdit}
            onDelete={setDeletingTask}
            onChangeStatus={handleStatusChange}
          />
        ) : (
          <TaskTable
            tasks={tasks}
            hasFilters={hasFilters}
            onCreateTask={() => openCreate("Todo")}
            onEdit={openEdit}
            onDelete={setDeletingTask}
            onChangeStatus={handleStatusChange}
          />
        )}
      </main>

      {formOpen ? (
        <TaskFormModal
          key={editingTask ? `edit-${editingTask.id}` : `new-${defaultStatus}`}
          open={formOpen}
          task={editingTask}
          defaultStatus={defaultStatus}
          users={users}
          onClose={() => setFormOpen(false)}
          onSubmit={handleFormSubmit}
        />
      ) : null}

      <DeleteTaskDialog
        task={deletingTask}
        onClose={() => setDeletingTask(null)}
        onConfirm={handleDeleteConfirm}
      />

      <ChatWidget />
    </div>
  );
}
