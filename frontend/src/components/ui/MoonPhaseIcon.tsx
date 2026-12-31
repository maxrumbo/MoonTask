import type { TaskStatus } from "@/types";

interface MoonPhaseIconProps {
  status: TaskStatus;
  className?: string;
  inverted?: boolean;
}

export function MoonPhaseIcon({
  status,
  className = "h-3.5 w-3.5",
  inverted = false,
}: MoonPhaseIconProps) {
  const stroke = inverted
    ? "#FFFFFF"
    : status === "Todo"
      ? "#64748B"
      : "#3B4B75";
  const fill = inverted ? "#FFFFFF" : "#3B4B75";

  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {status === "Todo" ? (
        <circle cx="8" cy="8" r="5.5" stroke={stroke} strokeWidth="1.7" />
      ) : status === "In Progress" ? (
        <>
          <circle cx="8" cy="8" r="5.5" stroke={stroke} strokeWidth="1.7" />
          <path d="M8 2.5A5.5 5.5 0 0 0 8 13.5Z" fill={fill} />
        </>
      ) : (
        <circle cx="8" cy="8" r="6" fill={fill} />
      )}
    </svg>
  );
}
