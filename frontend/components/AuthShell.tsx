import Link from "next/link";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/SiteHeader";

interface AuthShellProps {
  activeRoute: "login" | "register";
  eyebrow: string;
  asideTitle: string;
  asideDescription: string;
  children: ReactNode;
}

const RESEARCH_NOTES = [
  "Seasonal water-stress scoring instead of annual averages",
  "Direct evaporative cooling + indirect grid power water demand",
  "Carbon intensity & Monte Carlo uncertainty quantification",
  "Cumulative basin-level impact modeling on open public data",
];

/**
 * Shared two-column typographic shell for the Login and Register routes.
 */
export function AuthShell({
  activeRoute,
  eyebrow,
  asideTitle,
  asideDescription,
  children,
}: AuthShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader activeRoute={activeRoute} />

      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-6 py-12 sm:px-8 sm:py-16">
        <div className="grid w-full items-start gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5 lg:pt-4">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              {eyebrow}
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {asideTitle}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-text-muted">
              {asideDescription}
            </p>

            <ul className="mt-8 space-y-3 border-t border-border-subtle pt-6">
              {RESEARCH_NOTES.map((note, idx) => (
                <li
                  key={note}
                  className="flex items-start gap-3 text-sm text-text-muted"
                >
                  <span className="mt-0.5 font-mono text-xs font-semibold text-accent">
                    0{idx + 1}
                  </span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-text-muted transition-colors hover:text-accent"
              >
                <span aria-hidden="true">&larr;</span>
                Back to AquaSite overview
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-border-subtle bg-surface p-6 shadow-sm sm:p-8">
              {children}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
