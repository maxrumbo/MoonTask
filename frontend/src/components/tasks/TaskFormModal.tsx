"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle } from "lucide-react";
import { useTranslation } from "@/context/I18nContext";
import { TASK_STATUSES } from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Spinner } from "@/components/ui/Spinner";
import type { Task, TaskPayload, TaskStatus, User } from "@/types";

interface TaskFormModalProps {
  open: boolean;
  task: Task | null;
  defaultStatus: TaskStatus;
  users: User[];
  onClose: () => void;
  onSubmit: (payload: TaskPayload) => Promise<void>;
}

const fieldClass =
  "min-h-10 w-full rounded-xl border border-slate-200/90 bg-white px-3 text-sm text-[#162033] placeholder:text-slate-400 focus-visible:border-[#3B4B75] focus-visible:outline-2 focus-visible:outline-[#3B4B75]";

export function TaskFormModal({
  open,
  task,
  defaultStatus,
  users,
  onClose,
  onSubmit,
}: TaskFormModalProps) {
  const { t } = useTranslation();
  const isEdit = task !== null;

  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? defaultStatus);
  const [deadline, setDeadline] = useState(task?.deadline ?? "");
  const [assigneeId, setAssigneeId] = useState(
    task?.assignee_id ? String(task.assignee_id) : "",
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanedTitle = title.trim();
    if (!cleanedTitle) {
      setError(t.dashboard.modal.titleRequired);
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      await onSubmit({
        title: cleanedTitle,
        description: description.trim() ? description.trim() : null,
        status,
        deadline: deadline ? deadline : null,
        assignee_id: assigneeId ? Number(assigneeId) : null,
      });
      onClose();
    } catch {
      setError(t.dashboard.modal.saveError);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      titleId="task-form-modal-title"
      title={isEdit ? t.dashboard.modal.editTitle : t.dashboard.modal.createTitle}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
        <div>
          <label
            htmlFor="task-title-input"
            className="mb-1 block text-xs font-semibold text-slate-600"
          >
            {t.dashboard.modal.titleLabel}{" "}
            <span className="text-red-500" aria-hidden="true">
              *
            </span>
          </label>
          <input
            id="task-title-input"
            name="title"
            type="text"
            required
            autoFocus
            maxLength={255}
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError("");
            }}
            placeholder={t.dashboard.modal.titlePlaceholder}
            className={fieldClass}
          />
        </div>

        <div>
          <label
            htmlFor="task-description-input"
            className="mb-1 block text-xs font-semibold text-slate-600"
          >
            {t.dashboard.modal.descriptionLabel}
          </label>
          <textarea
            id="task-description-input"
            name="description"
            rows={3}
            maxLength={2000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={t.dashboard.modal.descriptionPlaceholder}
            className="w-full rounded-xl border border-slate-200/90 bg-white px-3 py-2 text-sm leading-relaxed text-[#162033] placeholder:text-slate-400 focus-visible:border-[#3B4B75] focus-visible:outline-2 focus-visible:outline-[#3B4B75]"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="task-status-input"
              className="mb-1 block text-xs font-semibold text-slate-600"
            >
              {t.dashboard.modal.statusLabel}
            </label>
            <select
              id="task-status-input"
              name="status"
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className={fieldClass}
            >
              {TASK_STATUSES.map((option) => (
                <option key={option} value={option}>
                  {t.status[option]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="task-deadline-input"
              className="mb-1 block text-xs font-semibold text-slate-600"
            >
              {t.dashboard.modal.deadlineLabel}
            </label>
            <input
              id="task-deadline-input"
              name="deadline"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className={fieldClass}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="task-assignee-input"
            className="mb-1 block text-xs font-semibold text-slate-600"
          >
            {t.dashboard.modal.assigneeLabel}
          </label>
          <select
            id="task-assignee-input"
            name="assignee_id"
            value={assigneeId}
            onChange={(e) => setAssigneeId(e.target.value)}
            className={fieldClass}
          >
            <option value="">{t.dashboard.modal.unassignedOption}</option>
            {users.map((user) => (
              <option key={user.id} value={String(user.id)}>
                {user.name} ({user.username})
              </option>
            ))}
          </select>
        </div>

        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        ) : null}

        <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
          <Button variant="secondary" size="sm" onClick={onClose} disabled={submitting}>
            {t.common.cancel}
          </Button>
          <Button type="submit" size="sm" disabled={submitting} id="task-form-submit">
            {submitting ? <Spinner size="sm" /> : null}
            <span>
              {submitting
                ? t.common.saving
                : isEdit
                  ? t.dashboard.modal.editSubmit
                  : t.dashboard.modal.createSubmit}
            </span>
          </Button>
        </div>
      </form>
    </Modal>
  );
}
