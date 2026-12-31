"use client";

import { useEffect, useRef, useState } from "react";
import { LogOut } from "lucide-react";
import { useTranslation } from "@/context/I18nContext";
import { LanguageSwitch } from "@/components/ui/LanguageSwitch";
import { MoonMark } from "@/components/ui/MoonMark";
import type { User } from "@/types";

interface AppHeaderProps {
  user: User;
  onLogout: () => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export function AppHeader({ user, onLogout }: AppHeaderProps) {
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <header className="relative z-30">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <MoonMark className="h-9 w-9 shadow-sm" />
          <span className="text-lg font-bold tracking-tight text-[#1E2A47]">
            {t.common.appName}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <LanguageSwitch />

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              id="profile-menu-trigger"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              aria-label={user.name}
              title={user.name}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-[#2E3C5E] text-xs font-semibold text-white shadow-sm transition-transform hover:scale-105 hover:bg-[#1E2B4D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B4B75]"
            >
              {getInitials(user.name)}
            </button>

            {menuOpen ? (
              <div
                role="menu"
                aria-labelledby="profile-menu-trigger"
                className="absolute right-0 z-50 mt-2.5 w-56 overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-[0_12px_32px_rgba(22,32,51,0.14)]"
              >
                <div className="border-b border-slate-200/70 px-3 py-2.5">
                  <p className="truncate text-sm font-semibold text-[#162033]">
                    {user.name}
                  </p>
                  <p className="truncate text-xs text-slate-500">@{user.username}</p>
                </div>

                <div className="pt-1">
                  <button
                    type="button"
                    role="menuitem"
                    id="logout-button"
                    onClick={() => {
                      setMenuOpen(false);
                      onLogout();
                    }}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-50/90 focus-visible:outline-2 focus-visible:outline-[#3B4B75]"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>{t.auth.logout}</span>
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}
