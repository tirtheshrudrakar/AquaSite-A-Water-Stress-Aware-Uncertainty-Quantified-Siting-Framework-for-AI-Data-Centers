import Link from "next/link";
import { DownwardSections } from "@/components/DownwardSections";
import { ScrollSequenceCanvas } from "@/components/ScrollSequenceCanvas";
import { SiteHeader } from "@/components/SiteHeader";

interface FrameworkPillar {
  index: string;
  title: string;
  description: string;
}

const FRAMEWORK_PILLARS: FrameworkPillar[] = [
  {
    index: "01",
    title: "Seasonal Water Stress",
    description:
      "Moves beyond static annual averages to capture seasonal watershed scarcity across candidate siting regions.",
  },
  {
    index: "02",
    title: "Direct + Indirect Demand",
    description:
      "Accounts for both on-site evaporative cooling and upstream water consumed by power plants supplying electricity.",
  },
  {
    index: "03",
    title: "Carbon & Uncertainty",
    description:
      "Replaces single-objective deterministic scores with multi-objective evaluation and quantified uncertainty bounds.",
  },
  {
    index: "04",
    title: "Basin-Level Simulation",
    description:
      "Simulates cumulative watershed impacts of a planned data center pipeline using original models and open public data.",
  },
];

export default function Home() {
  return (
    <div className="bg-[#070605]">
      <ScrollSequenceCanvas>
        <SiteHeader activeRoute="home" />

      <main className="flex flex-1 flex-col justify-center">
        <section
          aria-labelledby="hero-heading"
          className="mx-auto w-full max-w-6xl px-6 py-16 sm:px-8 sm:py-24 lg:py-28"
        >
          <div className="max-w-4xl">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-border-subtle bg-surface px-3.5 py-1.5 font-mono text-xs font-medium tracking-wide text-text-muted">
              <span className="text-accent font-semibold">OPEN RESEARCH</span>
              <span aria-hidden="true">·</span>
              <span>ORIGINAL INDICES &amp; MODELS</span>
              <span aria-hidden="true">·</span>
              <span>PUBLIC APIS ONLY</span>
            </div>

            <h1
              id="hero-heading"
              className="mt-7 text-4xl font-bold tracking-tight text-foreground sm:text-6xl sm:leading-[1.08]"
            >
              Water-Stress-Aware Siting for{" "}
              <span className="text-accent">AI Data Centers.</span>
            </h1>

            <p className="mt-6 max-w-3xl text-lg leading-relaxed text-text-muted sm:text-xl">
              AI facilities consume water directly through evaporative cooling and
              indirectly through the power plants that energize them—yet water is
              often the last factor weighed in siting decisions.{" "}
              <span className="font-medium text-foreground">TerraFlow</span> is an
              open, reproducible, uncertainty-quantified framework that scores
              candidate locations and simulates cumulative basin-level impact
              across planned data center pipelines.
            </p>

            <div className="mt-10 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <Link
                href="/register"
                className="inline-flex h-12 items-center justify-center rounded-xl bg-accent px-7 text-base font-semibold text-white transition-colors hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent dark:text-slate-950"
              >
                Register for Access
              </Link>
              <Link
                href="/login"
                className="inline-flex h-12 items-center justify-center rounded-xl border border-border-subtle bg-surface px-7 text-base font-semibold text-foreground transition-colors hover:border-accent hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Login to Workspace
              </Link>
            </div>

            <p className="mt-4 font-mono text-xs text-text-muted">
              From-scratch software framework · Reproducible scoring · Zero proprietary black boxes
            </p>
          </div>

          <div className="mt-16 grid gap-4 border-t border-border-subtle pt-10 sm:grid-cols-2 lg:grid-cols-4">
            {FRAMEWORK_PILLARS.map((pillar) => (
              <article
                key={pillar.index}
                className="rounded-xl border border-border-subtle bg-surface p-5 transition-colors hover:border-accent/60"
              >
                <span className="font-mono text-xs font-semibold tracking-wider text-accent">
                  {pillar.index}
                </span>
                <h2 className="mt-2.5 text-base font-semibold tracking-tight text-foreground">
                  {pillar.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-text-muted">
                  {pillar.description}
                </p>
              </article>
            ))}
          </div>
        </section>
      </main>
      </ScrollSequenceCanvas>

      <DownwardSections />
    </div>
  );
}
