import { useId } from "react";

export function MoonMark({ className = "h-9 w-9" }: { className?: string }) {
  const gradId = `mt-bg-${useId().replace(/:/g, "")}`;

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2D3958" />
          <stop offset="100%" stopColor="#192136" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="10" fill={`url(#${gradId})`} />
      <circle cx="10" cy="20" r="3.6" stroke="#8C9BB8" strokeWidth="1.6" />
      <circle cx="20" cy="20" r="3.6" stroke="#DCE6F7" strokeWidth="1.6" />
      <path d="M20 16.4A3.6 3.6 0 0 0 20 23.6Z" fill="#DCE6F7" />
      <circle cx="30" cy="20" r="4" fill="#F8FAFC" />
    </svg>
  );
}
