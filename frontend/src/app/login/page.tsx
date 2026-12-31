"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, EyeOff, Sparkles } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useTranslation } from "@/context/I18nContext";
import { ApiError } from "@/lib/api-client";
import { DEMO_ACCOUNTS } from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { LanguageSwitch } from "@/components/ui/LanguageSwitch";
import { MoonMark } from "@/components/ui/MoonMark";
import { Spinner } from "@/components/ui/Spinner";

const DEFAULT_DEMO = DEMO_ACCOUNTS[0];

export default function LoginPage() {
  const router = useRouter();
  const { user, ready, login } = useAuth();
  const { t } = useTranslation();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (ready && user) {
      router.replace("/dashboard");
    }
  }, [ready, user, router]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError(t.auth.errors.requiredFields);
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      await login(username.trim(), password);
      router.replace("/dashboard");
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 401) {
          setError(t.auth.errors.invalidCredentials);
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

  function handleFillDemo() {
    setUsername(DEFAULT_DEMO.username);
    setPassword(DEFAULT_DEMO.password);
    setError("");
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
            {t.auth.loginTitle}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">{t.auth.loginSubtitle}</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label
                htmlFor="login-username"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                {t.auth.usernameLabel}
              </label>
              <input
                id="login-username"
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
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                {t.auth.passwordLabel}
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder={t.auth.passwordPlaceholder}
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

            {error ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50/95 px-3.5 py-2.5 text-sm text-red-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            ) : null}

            <div className="space-y-2.5 pt-1">
              <Button
                type="submit"
                disabled={submitting}
                className="min-h-11 w-full"
                id="login-submit"
              >
                {submitting ? <Spinner size="sm" /> : null}
                <span>{submitting ? t.auth.signingIn : t.auth.signIn}</span>
              </Button>

              <Button
                type="button"
                variant="secondary"
                onClick={handleFillDemo}
                className="min-h-10 w-full text-xs text-slate-600"
                id="demo-credential-btn"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#3B4B75]" aria-hidden="true" />
                <span>{t.auth.demoButton}</span>
              </Button>
            </div>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            {t.auth.noAccountPrompt}{" "}
            <Link
              href="/register"
              className="font-semibold text-[#3B4B75] hover:underline focus-visible:outline-2 focus-visible:outline-[#3B4B75]"
            >
              {t.auth.registerLink}
            </Link>
          </p>
        </section>
      </main>
    </div>
  );
}
