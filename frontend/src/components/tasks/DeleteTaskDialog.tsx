"use client";

import { useState } from "react";
import { AlertCircle } from "lucide-react";
import { useTranslation } from "@/context/I18nContext";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Spinner } from "@/components/ui/Spinner";
import type { Task } from "@/types";

interface DeleteTaskDialogProps {
  task: Task | null;
  onClose: () => void;
  onConfirm: (taskId: number) => Promise<void>;
}

export function DeleteTaskDialog({
  task,
  onClose,
  onConfirm,
}: DeleteTaskDialogProps) {
  const { t } = useTranslation();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  async function handleConfirm() {
    if (!task) return;
    setDeleting(true);
    setError("");
    try {
      await onConfirm(task.id);
      onClose();
    } catch {
      setError(t.dashboard.deleteDialog.deleteError);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Modal
      open={task !== null}
      titleId="delete-task-dialog-title"
      title={t.dashboard.deleteDialog.title}
      onClose={onClose}
      maxWidthClass="w-[min(380px,calc(100vw-2rem))]"
    >
      <div className="space-y-3">
        <p className="text-sm text-slate-600">
          {t.dashboard.deleteDialog.descriptionPrefix}
        </p>

        <div className="rounded-xl bg-[#F4F7FC] px-3.5 py-2.5 text-sm font-semibold leading-snug text-[#162033] break-words">
          {task?.title}
        </div>

        <p className="text-xs text-slate-500">
          {t.dashboard.deleteDialog.descriptionSuffix}
        </p>
      </div>

      {error ? (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      <div className="mt-5 flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
        <Button
          variant="secondary"
          size="sm"
          autoFocus
          onClick={onClose}
          disabled={deleting}
        >
          {t.common.cancel}
        </Button>
        <Button
          variant="danger"
          size="sm"
          onClick={handleConfirm}
          disabled={deleting}
          id="confirm-delete-task-btn"
        >
          {deleting ? <Spinner size="sm" /> : null}
          <span>{deleting ? t.common.deleting : t.dashboard.deleteDialog.confirm}</span>
        </Button>
      </div>
    </Modal>
  );
}
