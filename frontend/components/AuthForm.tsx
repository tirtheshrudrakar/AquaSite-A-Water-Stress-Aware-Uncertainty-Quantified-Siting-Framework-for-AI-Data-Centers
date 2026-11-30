"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent, Suspense } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type AuthMode = "login" | "register";

interface AuthFormProps {
  mode: AuthMode;
}

interface FormState {
  fullName: string;
  organization: string;
  email: string;
  password: string;
  confirmPassword: string;
  rememberMe: boolean;
}

const INITIAL_STATE: FormState = {
  fullName: "",
  organization: "",
  email: "",
  password: "",
  confirmPassword: "",
  rememberMe: false,
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateForm(
  mode: AuthMode,
  state: FormState
): Record<string, string> {
  const errors: Record<string, string> = {};
  if (mode === "register" && state.fullName.trim().length < 2) {
    errors.fullName = "Please enter your full name (at least 2 characters).";
  }
  if (!EMAIL_PATTERN.test(state.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }
  if (state.password.length < 8) {
    errors.password = "Password must be at least 8 characters long.";
  }
  if (mode === "register" && state.confirmPassword !== state.password) {
    errors.confirmPassword = "Passwords do not match.";
  }
  return errors;
}

const INPUT_CLASS =
  "mt-1.5 block w-full rounded-xl border border-border-subtle bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-text-muted/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20";

const OAUTH_BTN =
  "relative inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-border-subtle bg-surface px-5 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

function GoogleIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5 shrink-0"
      fill="none"
    >
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

function MicrosoftIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5 shrink-0"
      fill="none"
    >
      <rect x="1" y="1" width="10.5" height="10.5" fill="#F25022" />
      <rect x="12.5" y="1" width="10.5" height="10.5" fill="#7FBA00" />
      <rect x="1" y="12.5" width="10.5" height="10.5" fill="#00A4EF" />
      <rect x="12.5" y="12.5" width="10.5" height="10.5" fill="#FFB900" />
    </svg>
  );
}

export function AuthForm({ mode }: AuthFormProps) {
  return (
    <Suspense fallback={<AuthFormInner mode={mode} initialError={null} />}>
      <AuthFormWithSearchParams mode={mode} />
    </Suspense>
  );
}

function AuthFormWithSearchParams({ mode }: AuthFormProps) {
  const searchParams = useSearchParams();
  const urlError = searchParams.get("error");
  return <AuthFormInner mode={mode} initialError={urlError} />;
}

interface AuthFormInnerProps extends AuthFormProps {
  initialError: string | null;
}

function AuthFormInner({ mode, initialError }: AuthFormInnerProps) {
  const isRegister = mode === "register";
  const router = useRouter();

  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [authError, setAuthError] = useState<string | null>(initialError);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<
    "google" | "azure" | null
  >(null);

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
    if (authError) setAuthError(null);
    if (successMessage) setSuccessMessage(null);
  }

  async function handleOAuth(provider: "google" | "azure") {
    setOauthLoading(provider);
    setAuthError(null);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setAuthError(
        "Supabase is not configured yet. Add your credentials to .env.local."
      );
      setOauthLoading(null);
      return;
    }

    const redirectTo = `${window.location.origin}/auth/callback?next=/dashboard`;

    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo,
        ...(provider === "azure"
          ? { scopes: "email profile openid User.Read" }
          : {}),
      },
    });

    if (error) {
      setAuthError(error.message);
      setOauthLoading(null);
    }
    // On success the browser navigates away, so no need to reset loading state.
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validateForm(mode, form);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setLoading(true);
    setAuthError(null);
    setSuccessMessage(null);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setAuthError(
        "Supabase is not configured yet. Add your credentials to .env.local."
      );
      setLoading(false);
      return;
    }

    if (isRegister) {
      const { error } = await supabase.auth.signUp({
        email: form.email.trim(),
        password: form.password,
        options: {
          data: {
            full_name: form.fullName.trim(),
            organization: form.organization.trim() || null,
          },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
        },
      });
      if (error) {
        setAuthError(error.message);
      } else {
        setSuccessMessage(
          `Check your inbox at ${form.email.trim()} to confirm your account.`
        );
        setForm(INITIAL_STATE);
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email: form.email.trim(),
        password: form.password,
      });
      if (error) {
        setAuthError(error.message);
      } else {
        router.push("/dashboard");
      }
    }

    setLoading(false);
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">
          {isRegister ? "Create your account" : "Sign in to your account"}
        </h2>
        <p className="mt-1.5 text-sm text-text-muted">
          {isRegister
            ? "Register to run multi-objective siting analyses and watershed simulations."
            : "Enter your credentials to access your AquaSite siting workspace."}
        </p>
      </div>

      {/* OAuth Buttons */}
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => handleOAuth("google")}
          disabled={oauthLoading !== null || loading}
          className={OAUTH_BTN}
        >
          {oauthLoading === "google" ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-border-subtle border-t-accent" />
          ) : (
            <GoogleIcon />
          )}
          <span>
            {isRegister ? "Sign up" : "Sign in"} with Google
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleOAuth("azure")}
          disabled={oauthLoading !== null || loading}
          className={OAUTH_BTN}
        >
          {oauthLoading === "azure" ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-border-subtle border-t-accent" />
          ) : (
            <MicrosoftIcon />
          )}
          <span>
            {isRegister ? "Sign up" : "Sign in"} with Microsoft
          </span>
        </button>
      </div>

      <div className="relative my-5">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border-subtle" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-surface px-3 text-xs text-text-muted">
            or continue with email
          </span>
        </div>
      </div>

      {/* Auth error / success banners */}
      {authError && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-400"
        >
          {authError}
        </div>
      )}
      {successMessage && (
        <div
          role="status"
          className="mb-4 rounded-xl border border-accent/40 bg-surface-muted p-4 text-sm"
        >
          <p className="font-semibold text-accent">
            {isRegister ? "Registration successful" : "Success"}
          </p>
          <p className="mt-1 text-text-muted">{successMessage}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {isRegister && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="fullName"
                className="block text-sm font-medium text-foreground"
              >
                Full name
              </label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                autoComplete="name"
                placeholder="Ada Lovelace"
                value={form.fullName}
                onChange={(e) => updateField("fullName", e.target.value)}
                aria-invalid={Boolean(fieldErrors.fullName)}
                className={INPUT_CLASS}
                required
              />
              {fieldErrors.fullName && (
                <p className="mt-1.5 text-xs text-red-400">
                  {fieldErrors.fullName}
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="organization"
                className="block text-sm font-medium text-foreground"
              >
                Organization{" "}
                <span className="font-normal text-text-muted">(optional)</span>
              </label>
              <input
                id="organization"
                name="organization"
                type="text"
                autoComplete="organization"
                placeholder="Research Lab / Utility"
                value={form.organization}
                onChange={(e) => updateField("organization", e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          </div>
        )}

        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-foreground"
          >
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="researcher@institution.org"
            value={form.email}
            onChange={(e) => updateField("email", e.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            className={INPUT_CLASS}
            required
          />
          {fieldErrors.email && (
            <p className="mt-1.5 text-xs text-red-400">{fieldErrors.email}</p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-foreground"
            >
              Password
            </label>
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="font-mono text-xs text-text-muted transition-colors hover:text-accent"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete={isRegister ? "new-password" : "current-password"}
            placeholder="Minimum 8 characters"
            value={form.password}
            onChange={(e) => updateField("password", e.target.value)}
            aria-invalid={Boolean(fieldErrors.password)}
            className={INPUT_CLASS}
            required
          />
          {fieldErrors.password && (
            <p className="mt-1.5 text-xs text-red-400">
              {fieldErrors.password}
            </p>
          )}
        </div>

        {isRegister ? (
          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-medium text-foreground"
            >
              Confirm password
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={form.confirmPassword}
              onChange={(e) => updateField("confirmPassword", e.target.value)}
              aria-invalid={Boolean(fieldErrors.confirmPassword)}
              className={INPUT_CLASS}
              required
            />
            {fieldErrors.confirmPassword && (
              <p className="mt-1.5 text-xs text-red-400">
                {fieldErrors.confirmPassword}
              </p>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-between pt-1">
            <label className="inline-flex items-center gap-2 text-sm text-text-muted">
              <input
                type="checkbox"
                checked={form.rememberMe}
                onChange={(e) => updateField("rememberMe", e.target.checked)}
                className="h-4 w-4 rounded border-border-subtle accent-accent"
              />
              Keep me signed in
            </label>
          </div>
        )}

        <button
          type="submit"
          disabled={loading || oauthLoading !== null}
          className="mt-2 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent dark:text-slate-950"
        >
          {loading && (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          )}
          {isRegister ? "Create account" : "Sign in"}
        </button>
      </form>

      <div className="mt-6 border-t border-border-subtle pt-5 text-center text-sm text-text-muted">
        {isRegister ? (
          <>
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-accent hover:underline">
              Sign in
            </Link>
          </>
        ) : (
          <>
            New to AquaSite?{" "}
            <Link href="/register" className="font-semibold text-accent hover:underline">
              Create an account
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
