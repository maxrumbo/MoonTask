"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useTranslation } from "@/context/I18nContext";
import { ApiError } from "@/lib/api-client";
import { Button } from "@/components/ui/Button";
import { LanguageSwitch } from "@/components/ui/LanguageSwitch";
import { MoonMark } from "@/components/ui/MoonMark";
import { Spinner } from "@/components/ui/Spinner";

const USERNAME_REGEX = /^[a-z0-9_.]{3,50}$/;

export default function RegisterPage() {
  const router = useRouter();
  const { user, ready, register } = useAuth();
  const { t } = useTranslation();

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const passwordMeetsMin = password.length >= 8;

  useEffect(() => {
    if (ready && user) {
      router.replace("/dashboard");
    }
  }, [ready, user, router]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    const normalizedUsername = username.trim().toLowerCase();

    if (trimmedName.length < 2) {
      setError(t.auth.errors.nameTooShort);
      return;
    }
    if (!USERNAME_REGEX.test(normalizedUsername)) {
      setError(t.auth.errors.usernameInvalid);
      return;
    }
    if (password.length < 8) {
      setError(t.auth.errors.passwordTooShort);
      return;
    }
    if (password !== confirmPassword) {
      setError(t.auth.errors.passwordMismatch);
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      await register(trimmedName, normalizedUsername, password);
      router.replace("/dashboard");
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 409) {
          setError(t.auth.errors.usernameTaken);
        } else if (err.status === 0) {
          setError(t.auth.errors.network);
        } else {
          setError(t.auth.errors.generic);
        }
      } else {
        setError(t.auth.errors.generic);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2.5">
          <MoonMark className="h-8 w-8" />
          <span className="text-base font-bold tracking-tight text-[#162033]">
            {t.common.appName}
          </span>
        </div>
        <LanguageSwitch />
      </header>

      <main className="flex flex-1 items-center justify-center px-4 pb-12">
        <section className="glass-panel w-full max-w-md rounded-3xl p-8">
          <h1 className="text-2xl font-bold tracking-tight text-[#162033]">
            {t.auth.registerTitle}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">{t.auth.registerSubtitle}</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label
                htmlFor="register-name"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                {t.auth.nameLabel}
              </label>
              <input
                id="register-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError("");
                }}
                placeholder={t.auth.namePlaceholder}
                className="min-h-11 w-full rounded-xl border border-slate-200/90 bg-white/95 px-3.5 text-base text-slate-900 shadow-2xs placeholder:text-slate-400 focus-visible:border-[#3B4B75] focus-visible:outline-2 focus-visible:outline-[#3B4B75] sm:text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="register-username"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                {t.auth.usernameLabel}
              </label>
              <input
                id="register-username"
                name="username"
                type="text"
                autoComplete="username"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                required
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (error) setError("");
                }}
                placeholder={t.auth.usernamePlaceholder}
                className="min-h-11 w-full rounded-xl border border-slate-200/90 bg-white/95 px-3.5 text-base text-slate-900 shadow-2xs placeholder:text-slate-400 focus-visible:border-[#3B4B75] focus-visible:outline-2 focus-visible:outline-[#3B4B75] sm:text-sm"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-baseline justify-between gap-2">
                <label
                  htmlFor="register-password"
                  className="block text-sm font-medium text-slate-700"
                >
                  {t.auth.passwordLabel}
                </label>
                <span
                  id="register-password-hint"
                  className={`inline-flex items-center gap-1 text-xs font-medium ${
                    passwordMeetsMin ? "text-emerald-700" : "text-slate-500"
                  }`}
                >
                  {passwordMeetsMin ? (
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : null}
                  <span>{t.auth.passwordRequirement}</span>
                </span>
              </div>
              <div className="relative">
                <input
                  id="register-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  minLength={8}
                  aria-describedby="register-password-hint"
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder={t.auth.passwordRequirement}
                  className="min-h-11 w-full rounded-xl border border-slate-200/90 bg-white/95 pr-11 pl-3.5 text-base text-slate-900 shadow-2xs placeholder:text-slate-400 focus-visible:border-[#3B4B75] focus-visible:outline-2 focus-visible:outline-[#3B4B75] sm:text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-1.5 my-auto inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-[#3B4B75]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="register-confirm-password"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                {t.auth.confirmPasswordLabel}
              </label>
              <input
                id="register-confirm-password"
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (error) setError("");
                }}
                placeholder={t.auth.confirmPasswordPlaceholder}
                className="min-h-11 w-full rounded-xl border border-slate-200/90 bg-white/95 px-3.5 text-base text-slate-900 shadow-2xs placeholder:text-slate-400 focus-visible:border-[#3B4B75] focus-visible:outline-2 focus-visible:outline-[#3B4B75] sm:text-sm"
              />
            </div>

            {error ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50/95 px-3.5 py-2.5 text-sm text-red-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            ) : null}

            <Button
              type="submit"
              disabled={submitting}
              className="min-h-11 w-full"
              id="register-submit"
            >
              {submitting ? <Spinner size="sm" /> : null}
              <span>{submitting ? t.auth.creatingAccount : t.auth.createAccount}</span>
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            {t.auth.hasAccountPrompt}{" "}
            <Link
              href="/login"
              className="font-semibold text-[#3B4B75] hover:underline focus-visible:outline-2 focus-visible:outline-[#3B4B75]"
            >
              {t.auth.loginLink}
            </Link>
          </p>
        </section>
      </main>
    </div>
  );
}
