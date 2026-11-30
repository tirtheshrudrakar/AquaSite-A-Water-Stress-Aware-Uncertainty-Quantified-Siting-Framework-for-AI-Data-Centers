import Link from "next/link";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import {
  ARCHITECTURE_STAGES,
  RESEARCH_GAPS,
  STAKEHOLDER_USE_CASES,
  US_HOTSPOT_REGIONS,
} from "@/data/aquasiteContent";

/**
 * Downward editorial and interactive research sections rendered below the
 * 400vh scroll-linked hero canvas.
 */
export function DownwardSections() {
  return (
    <div
      className="relative z-10 border-t border-amber-400/20 bg-[#070605] text-[#edf4f8]"
      style={
        {
          "--background": "#070605",
          "--foreground": "#edf4f8",
          "--surface": "rgba(11, 22, 34, 0.78)",
          "--surface-muted": "#112030",
          "--border-subtle": "#1d3246",
          "--text-muted": "#93abba",
        } as React.CSSProperties
      }
    >
      {/* 1. US Hotspot States Breakdown */}
      <section
        id="us-hotspots"
        aria-labelledby="hotspots-heading"
        className="mx-auto max-w-6xl px-6 py-24 sm:px-8"
      >
        <RevealOnScroll>
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-amber-300">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              US Regional Hotspots
            </span>
            <h2
              id="hotspots-heading"
              className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
            >
              Where AI infrastructure demand collides with watershed limits.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-text-muted sm:text-lg">
              As the map illuminates high-growth US data center corridors,
              AquaSite evaluates each region month by month across two basins:
              direct evaporative cooling on site and indirect water consumed by
              the electricity grid.
            </p>
          </div>
        </RevealOnScroll>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {US_HOTSPOT_REGIONS.map((region, idx) => (
            <RevealOnScroll key={region.id} delayMs={idx * 70}>
              <article className="group flex h-full flex-col justify-between rounded-2xl border border-border-subtle bg-surface p-6 transition-all duration-300 hover:-translate-y-1 hover:border-amber-400/50">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold uppercase tracking-wider text-amber-300">
                      {region.state}
                    </span>
                    <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 font-mono text-[11px] text-amber-200">
                      {region.badge}
                    </span>
                  </div>
                  <p className="mt-1.5 font-mono text-[11px] text-text-muted">
                    {region.corridor}
                  </p>

                  <h3 className="mt-3 text-lg font-semibold leading-snug text-foreground group-hover:text-amber-200 transition-colors">
                    {region.headline}
                  </h3>

                  <div className="mt-4 space-y-2.5 text-sm leading-relaxed text-text-muted">
                    <p>
                      <span className="font-medium text-foreground">
                        Direct basin:{" "}
                      </span>
                      {region.directWaterNote}
                    </p>
                    <p>
                      <span className="font-medium text-foreground">
                        Indirect grid:{" "}
                      </span>
                      {region.indirectGridNote}
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-1.5 border-t border-border-subtle pt-4 font-mono text-[11px]">
                  <p className="text-accent">{region.twciRisk}</p>
                  <p className="text-text-muted">{region.coolingTradeoff}</p>
                </div>
              </article>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      {/* 2. Research Gaps G1-G6 & Formulations */}
      <section
        id="research-gaps"
        aria-labelledby="gaps-heading"
        className="border-t border-border-subtle/70 bg-[#080a0f]/70"
      >
        <div className="mx-auto max-w-6xl px-6 py-24 sm:px-8">
          <RevealOnScroll>
            <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent">
                  Methodology &amp; Contributions
                </span>
                <h2
                  id="gaps-heading"
                  className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
                >
                  Six gaps in conventional siting screens—solved from scratch.
                </h2>
              </div>

              <div className="rounded-xl border border-border-subtle bg-surface px-4 py-3 font-mono text-xs text-text-muted">
                <div>
                  <span className="text-amber-300">TWCI</span> = &Sigma;
                  <sub>m</sub> (w<sub>m</sub> &middot; WSEI<sub>m</sub>)
                </div>
                <div className="mt-1">
                  <span className="text-accent">Water</span>
                  <sub>total</sub> = E &middot; WUE<sub>direct</sub> + E &middot;
                  PUE &middot; I<sub>grid</sub>
                </div>
              </div>
            </div>
          </RevealOnScroll>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {RESEARCH_GAPS.map((gap, idx) => (
              <RevealOnScroll key={gap.code} delayMs={idx * 65}>
                <article className="flex h-full flex-col rounded-2xl border border-border-subtle bg-surface p-6 transition-colors hover:border-accent/60">
                  <div className="flex items-center justify-between">
                    <span className="rounded-md bg-accent/15 px-2.5 py-1 font-mono text-xs font-bold text-accent">
                      {gap.code}
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-text-muted">
                      AquaSite Model
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-foreground">
                    {gap.aquasiteContribution}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-text-muted">
                    {gap.summary}
                  </p>
                  <p className="mt-4 border-t border-border-subtle pt-3 text-xs text-text-muted">
                    <span className="font-mono text-[11px] uppercase text-amber-300/90">
                      Replaces:{" "}
                    </span>
                    {gap.legacyLimitation}
                  </p>
                </article>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Modular System Architecture */}
      <section
        id="architecture"
        aria-labelledby="arch-heading"
        className="border-t border-border-subtle/70"
      >
        <div className="mx-auto max-w-6xl px-6 py-24 sm:px-8">
          <RevealOnScroll>
            <div className="max-w-3xl">
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-amber-300">
                Reproducible Architecture
              </span>
              <h2
                id="arch-heading"
                className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
              >
                Built from open datasets, public APIs, and modular Python models.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-text-muted">
                Every stage—from raw ingestion and H3 spatial indexing to Monte
                Carlo sampling, Pareto optimization, and the FastAPI service—is
                structured for independent validation and one-command
                reproducibility.
              </p>
            </div>
          </RevealOnScroll>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ARCHITECTURE_STAGES.map((stage, idx) => (
              <RevealOnScroll key={stage.step} delayMs={idx * 80}>
                <div className="flex h-full flex-col rounded-2xl border border-border-subtle bg-surface p-5">
                  <span className="font-mono text-xs font-semibold text-accent">
                    {stage.step}
                  </span>
                  <h3 className="mt-2 text-base font-semibold text-foreground">
                    {stage.title}
                  </h3>
                  <ul className="mt-4 space-y-2 text-sm text-text-muted">
                    {stage.items.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400/80"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Use Cases & Closing CTA */}
      <section
        id="use-cases"
        aria-labelledby="use-cases-heading"
        className="border-t border-border-subtle/70 bg-[#080a0f]/70"
      >
        <div className="mx-auto max-w-6xl px-6 py-24 sm:px-8">
          <RevealOnScroll>
            <div className="max-w-3xl">
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent">
                Stakeholder Use Cases
              </span>
              <h2
                id="use-cases-heading"
                className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
              >
                Transparent water intelligence across every planning decision.
              </h2>
            </div>
          </RevealOnScroll>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {STAKEHOLDER_USE_CASES.map((item, idx) => (
              <RevealOnScroll key={item.audience} delayMs={idx * 60}>
                <div className="h-full rounded-2xl border border-border-subtle bg-surface p-6">
                  <h3 className="text-base font-semibold text-foreground">
                    {item.audience}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-text-muted">
                    {item.impact}
                  </p>
                </div>
              </RevealOnScroll>
            ))}
          </div>

          <RevealOnScroll delayMs={120}>
            <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-2xl border border-amber-400/25 bg-surface p-8 sm:flex-row sm:items-center">
              <div className="max-w-xl">
                <p className="font-mono text-xs uppercase tracking-wider text-amber-300">
                  Responsible Planning &amp; Open Research
                </p>
                <h3 className="mt-2 text-2xl font-bold tracking-tight text-foreground">
                  Explore basin-level siting scores with confidence bands.
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-text-muted">
                  AquaSite supports transparent planning using documented
                  assumptions and open data—communicating uncertainty rather than
                  black-box point estimates.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-3">
                <Link
                  href="/register"
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-accent px-6 text-sm font-semibold text-white transition-colors hover:bg-accent-strong dark:text-slate-950"
                >
                  Register
                </Link>
                <Link
                  href="/login"
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-border-subtle bg-background px-6 text-sm font-semibold text-foreground transition-colors hover:border-accent hover:bg-surface-muted"
                >
                  Login
                </Link>
              </div>
            </div>
          </RevealOnScroll>

          <footer className="mt-14 border-t border-border-subtle pt-8 font-mono text-xs leading-relaxed text-text-muted">
            <p>
              Weather data by Open-Meteo.com (CC BY 4.0) · Map data &copy;
              OpenStreetMap contributors (ODbL) · Aqueduct data &copy; World
              Resources Institute.
            </p>
            <p className="font-semibold text-foreground text-center">
              Terraflow
            </p>

            <p className="text-center">
              An independent research initiative
            </p>

            <p className="text-center">
              Developed by Tanisha & Tirthesh
            </p>

            <p className="text-center">
              © 2026 AquaSite. All rights reserved.
            </p>
          </footer>
        </div>
      </section>
    </div>
  );
}
