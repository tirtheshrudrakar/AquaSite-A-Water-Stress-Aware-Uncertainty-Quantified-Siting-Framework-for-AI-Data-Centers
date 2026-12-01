import Link from "next/link";
import Image from "next/image";
import terraflowLogo from "@/app/terraflow logo 1.png";

interface SiteHeaderProps {
  activeRoute?: "home" | "login" | "register" | "dashboard";
}

/**
 * Shared top navigation bar with the AquaSite wordmark and auth route links.
 */
export function SiteHeader({ activeRoute = "home" }: SiteHeaderProps) {
  const isDashboard = activeRoute === "dashboard";

  return (
    <header className="w-full border-b border-border-subtle bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6 sm:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-foreground transition-opacity hover:opacity-80"
        >
          <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-md bg-[#01030a]">
            <Image
              src={terraflowLogo}
              alt="AquaSite logo"
              fill
              sizes="32px"
              className="object-cover scale-150"
            />
          </span>
          <span className="text-lg font-semibold tracking-tight">AquaSite</span>
        </Link>

        <nav aria-label="Site navigation" className="flex items-center gap-3">
      {activeRoute !== "home" && !isDashboard && (
        <Link
          href="/"
          className="hidden rounded-lg px-3 py-1.5 text-sm font-medium text-text-muted transition-colors hover:text-foreground sm:inline-flex"
        >
          Overview
        </Link>
      )}
      {isDashboard ? (
        <form action="/auth/sign-out" method="POST">
          <button
            type="submit"
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-border-subtle px-3 text-sm font-medium text-text-muted transition-colors hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400"
          >
            Sign out
          </button>
        </form>
      ) : (
        <>
          <Link
            href="/login"
            aria-current={activeRoute === "login" ? "page" : undefined}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${activeRoute === "login"
              ? "bg-surface-muted text-foreground border border-border-subtle"
              : "text-text-muted hover:bg-surface-muted hover:text-foreground"
              }`}
          >
            Login
          </Link>
          <Link
            href="/register"
            aria-current={activeRoute === "register" ? "page" : undefined}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${activeRoute === "register"
              ? "bg-accent-strong text-white dark:text-slate-950"
              : "bg-accent text-white hover:bg-accent-strong dark:text-slate-950"
              }`}
          >
            Register
          </Link>
        </>
      )}
    </nav>
      </div >
    </header >
  );
}
