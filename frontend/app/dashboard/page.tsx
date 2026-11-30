import { connection } from "next/server";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/components/SiteHeader";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard — AquaSite",
  description:
    "Your AquaSite workspace for multi-objective data center siting analysis.",
};

async function DashboardContent() {
  await connection();

  const supabase = await createSupabaseServerClient();



  if (!supabase) {
    return (
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <SiteHeader activeRoute="dashboard" />
        <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center sm:px-8">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-amber-400">
            Configuration Required
          </span>
          <h1 className="text-2xl font-bold text-foreground">
            Supabase not configured
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-text-muted">
            Copy{" "}
            <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs">
              .env.local            </code>{" "}
            to{" "}
            <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs">
              .env.local
            </code>{" "}
            and fill in your{" "}
            <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs">
              NEXT_PUBLIC_SUPABASE_URL
            </code>{" "}
            and{" "}
            <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs">
              NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
            </code>
            .
          </p>
          <Link
            href="/"
            className="mt-4 rounded-xl border border-border-subtle px-5 py-2.5 text-sm font-medium text-foreground hover:border-accent hover:bg-surface-muted"
          >
            Back to overview
          </Link>
        </main>
      </div>
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const displayName =
    (user.user_metadata?.full_name as string | undefined) ??
    user.email?.split("@")[0] ??
    "Researcher";

  const provider =
    (user.app_metadata?.provider as string | undefined) ?? "email";

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-12 sm:px-8">
        {/* Welcome header */}
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-border-subtle pb-8 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
              Workspace
            </span>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-foreground">
              Welcome, {displayName}
            </h1>
            <p className="mt-1 text-sm text-text-muted">
              Signed in via{" "}
              <span className="font-medium capitalize text-foreground">
                {provider === "azure" ? "Microsoft" : provider}
              </span>{" "}
              · {user.email}
            </p>
          </div>

          <form action="/auth/sign-out" method="POST">
            <button
              type="submit"
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-border-subtle bg-surface px-4 text-sm font-medium text-text-muted transition-colors hover:border-red-500/50 hover:bg-red-500/10 hover:text-red-400"
            >
              Sign out
            </button>
          </form>
        </div>

        {/* Module cards */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              step: "01",
              title: "Water Stress Explorer",
              description:
                "Query WRI Aqueduct 4.0 monthly WSEI for candidate grid cells and visualize seasonal watershed exposure.",
              status: "Coming soon",
            },
            {
              step: "02",
              title: "Direct Water Model",
              description:
                "Parametric WUE curves as a function of wet-bulb temperature and cooling technology per LBNL 2024.",
              status: "Coming soon",
            },
            {
              step: "03",
              title: "TWCI Scorer",
              description:
                "Temporal Water Coincidence Index: weight monthly stress by monthly cooling demand to expose peak collisions.",
              status: "Coming soon",
            },
            {
              step: "04",
              title: "Two-Basin Accounting",
              description:
                "Attribute direct evaporative and indirect grid-generation water to their respective upstream basins.",
              status: "Coming soon",
            },
            {
              step: "05",
              title: "Pareto Optimizer",
              description:
                "Non-dominated sorting across water burden, carbon intensity, and power overhead for site × cooling tech.",
              status: "Coming soon",
            },
            {
              step: "06",
              title: "Pipeline Simulator",
              description:
                "Aggregate planned facilities per HydroBASINS polygon against supply capacity; project threshold years.",
              status: "Coming soon",
            },
          ].map((card) => (
            <div
              key={card.step}
              className="flex flex-col rounded-2xl border border-border-subtle bg-surface p-6"
            >
              <span className="font-mono text-xs font-semibold tracking-wider text-accent">
                {card.step}
              </span>
              <h2 className="mt-2 text-base font-semibold text-foreground">
                {card.title}
              </h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-text-muted">
                {card.description}
              </p>
              <span className="mt-5 inline-block self-start rounded-full border border-border-subtle px-2.5 py-1 font-mono text-[11px] text-text-muted">
                {card.status}
              </span>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen flex-col bg-background text-foreground">
          <SiteHeader />
          <main className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-6">
            <p className="text-sm text-text-muted">
              Loading your AquaSite workspace...
            </p>
          </main>
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}