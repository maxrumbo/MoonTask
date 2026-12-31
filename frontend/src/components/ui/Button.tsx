import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "danger" | "ghost";
type Size = "sm" | "md";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-[#3B4B75] text-white hover:bg-[#2C3A5E] disabled:bg-slate-400 border border-transparent shadow-sm",
  secondary:
    "bg-white/90 text-slate-700 hover:bg-white border border-slate-200/90 shadow-2xs disabled:text-slate-400",
  danger:
    "bg-red-600 text-white hover:bg-red-700 disabled:bg-red-300 border border-transparent shadow-sm",
  ghost:
    "bg-transparent text-slate-600 hover:bg-white/75 hover:text-slate-900 border border-transparent",
};

const sizeClasses: Record<Size, string> = {
  sm: "min-h-9 px-3.5 py-1.5 text-xs gap-1.5",
  md: "min-h-10 px-4 py-2 text-sm gap-2",
};

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex cursor-pointer items-center justify-center rounded-full font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B4B75] disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    />
  );
}
