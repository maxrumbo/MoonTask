import { MoonPhaseIcon } from "@/components/ui/MoonPhaseIcon";
import type { TaskStatus } from "@/types";

const statusStyles: Record<TaskStatus, string> = {
  Todo: "bg-[#F4F7FC] text-slate-600 border-slate-200/80",
  "In Progress": "bg-[#EAF0FB] text-[#2C3A5E] border-[#C9D8F2]",
  Done: "bg-[#E6ECF6] text-[#1E2A47] border-[#CBD6EA]",
};

export function StatusBadge({ status, label }: { status: TaskStatus; label: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusStyles[status]}`}
    >
      <MoonPhaseIcon status={status} className="h-3 w-3" />
      {label}
    </span>
  );
}
