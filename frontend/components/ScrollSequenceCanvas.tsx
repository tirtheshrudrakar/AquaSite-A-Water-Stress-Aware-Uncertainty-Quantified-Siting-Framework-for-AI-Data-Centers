"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { US_HOTSPOT_REGIONS } from "@/data/aquasiteContent";

const FRAME_COUNT = 40;
const LERP_SPEED = 10;
const PRELOAD_CONCURRENCY = 6;
const CANVAS_BG = "#070605";

type ScrollPhase = "hero" | "grid" | "hotspots";

function getScrollPhase(progress: number): ScrollPhase {
  if (progress >= 0.6) return "hotspots";
  if (progress >= 0.34) return "grid";
  return "hero";
}

function getFrameUrl(index: number): string {
  const padded = String(index + 1).padStart(3, "0");
  return `/frames/ezgif-frame-${padded}.png`;
}

/**
 * Find the closest already-loaded frame index when a target frame is still loading.
 */
function findNearestLoadedFrame(
  frames: (HTMLImageElement | null)[],
  targetIndex: number
): HTMLImageElement | null {
  if (frames[targetIndex]) return frames[targetIndex];
  for (let offset = 1; offset < frames.length; offset += 1) {
    const before = targetIndex - offset;
    if (before >= 0 && frames[before]) return frames[before];
    const after = targetIndex + offset;
    if (after < frames.length && frames[after]) return frames[after];
  }
  return null;
}

/**
 * Draw an image scaled with "cover" semantics centered inside the logical viewport.
 */
function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  width: number,
  height: number,
  alpha: number
) {
  if (!img.naturalWidth || !img.naturalHeight) return;
  const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight);
  const drawWidth = img.naturalWidth * scale;
  const drawHeight = img.naturalHeight * scale;
  const dx = (width - drawWidth) / 2;
  const dy = (height - drawHeight) / 2;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, dx, dy, drawWidth, drawHeight);
  ctx.restore();
}

interface ScrollSequenceCanvasProps {
  children: ReactNode;
}

/**
 * Full-screen sticky HTML5 canvas pinned inside a 400vh scroll container.
 * Maps scroll progress (0% -> frame 001, 100% -> frame 040) with progressive
 * preloading, DPR scaling, prefers-reduced-motion support, smooth rAF lerp,
 * and scroll-synced US hotspot annotations.
 */
export function ScrollSequenceCanvas({ children }: ScrollSequenceCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const [phase, setPhase] = useState<ScrollPhase>("hero");
  const [selectedRegionId, setSelectedRegionId] = useState<string>(
    US_HOTSPOT_REGIONS[0].id
  );

  const activeRegion =
    US_HOTSPOT_REGIONS.find((r) => r.id === selectedRegionId) ??
    US_HOTSPOT_REGIONS[0];

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    let cancelled = false;
    let rafId = 0;
    let lastTimestamp = performance.now();

    const frames: (HTMLImageElement | null)[] = new Array(FRAME_COUNT).fill(null);
    const targetFrameRef = { current: 0 };
    const currentFrameRef = { current: 0 };
    const lastDrawnFrameRef = { current: -1 };
    const needsRedrawRef = { current: true };
    const viewportSizeRef = { width: 0, height: 0 };

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let prefersReducedMotion = motionQuery.matches;

    const handleMotionChange = (event: MediaQueryListEvent) => {
      prefersReducedMotion = event.matches;
      needsRedrawRef.current = true;
    };
    motionQuery.addEventListener("change", handleMotionChange);

    const updateCanvasSize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextWidth = Math.round(rect.width * dpr);
      const nextHeight = Math.round(rect.height * dpr);

      if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
        canvas.width = nextWidth;
        canvas.height = nextHeight;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      viewportSizeRef.width = rect.width;
      viewportSizeRef.height = rect.height;
      needsRedrawRef.current = true;
    };

    const computeScrollProgress = () => {
      const rect = container.getBoundingClientRect();
      const scrollableDistance = rect.height - window.innerHeight;
      const progress =
        scrollableDistance > 0
          ? Math.min(1, Math.max(0, -rect.top / scrollableDistance))
          : 0;
      targetFrameRef.current = progress * (FRAME_COUNT - 1);
      if (prefersReducedMotion) {
        currentFrameRef.current = Math.round(targetFrameRef.current);
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress})`;
      }
      needsRedrawRef.current = true;
      return progress;
    };

    const handleScrollOrResize = () => {
      const progress = computeScrollProgress();
      const nextPhase = getScrollPhase(progress);
      setPhase((prev) => (prev === nextPhase ? prev : nextPhase));
    };

    const loadFrame = (index: number): Promise<void> =>
      new Promise((resolve) => {
        if (cancelled) {
          resolve();
          return;
        }
        const img = new Image();
        img.decoding = "async";
        img.src = getFrameUrl(index);

        const markReady = async () => {
          if (cancelled) {
            resolve();
            return;
          }
          try {
            if (typeof img.decode === "function") {
              await img.decode();
            }
          } catch {
            // Fall back to onload readiness if decode rejects on a frame.
          }
          if (!cancelled) {
            frames[index] = img;
            needsRedrawRef.current = true;
          }
          resolve();
        };

        img.onload = () => {
          void markReady();
        };
        img.onerror = () => resolve();
      });

    // Progressive preload: frame 0 first for immediate paint, then bounded worker queue.
    const preloadAllFrames = async () => {
      await loadFrame(0);
      if (cancelled) return;

      let nextIndex = 1;
      const worker = async () => {
        while (!cancelled && nextIndex < FRAME_COUNT) {
          const currentIdx = nextIndex;
          nextIndex += 1;
          await loadFrame(currentIdx);
        }
      };

      const workers = Array.from(
        { length: Math.min(PRELOAD_CONCURRENCY, FRAME_COUNT - 1) },
        () => worker()
      );
      await Promise.all(workers);
    };

    const renderFrame = (frameValue: number) => {
      const { width, height } = viewportSizeRef;
      if (!width || !height) return;

      ctx.fillStyle = CANVAS_BG;
      ctx.fillRect(0, 0, width, height);

      const clamped = Math.min(FRAME_COUNT - 1, Math.max(0, frameValue));
      const baseIndex = Math.floor(clamped);
      const nextIndex = Math.min(FRAME_COUNT - 1, baseIndex + 1);
      const blend = prefersReducedMotion ? 0 : clamped - baseIndex;

      const baseImg = findNearestLoadedFrame(frames, baseIndex);
      if (baseImg) {
        drawCoverImage(ctx, baseImg, width, height, 1);
      }

      if (blend > 0.001 && nextIndex !== baseIndex) {
        const nextImg = frames[nextIndex];
        if (nextImg && nextImg !== baseImg) {
          drawCoverImage(ctx, nextImg, width, height, blend);
        }
      }
    };

    const tick = (now: number) => {
      if (cancelled) return;

      const dt = Math.min(0.1, Math.max(0, (now - lastTimestamp) / 1000));
      lastTimestamp = now;

      const target = targetFrameRef.current;
      if (prefersReducedMotion) {
        currentFrameRef.current = Math.round(target);
      } else {
        const diff = target - currentFrameRef.current;
        if (Math.abs(diff) < 0.001) {
          currentFrameRef.current = target;
        } else {
          const alpha = 1 - Math.exp(-LERP_SPEED * dt);
          currentFrameRef.current += diff * alpha;
        }
      }

      if (
        needsRedrawRef.current ||
        Math.abs(currentFrameRef.current - lastDrawnFrameRef.current) > 0.0005
      ) {
        renderFrame(currentFrameRef.current);
        lastDrawnFrameRef.current = currentFrameRef.current;
        needsRedrawRef.current = false;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    updateCanvasSize();
    computeScrollProgress();
    void preloadAllFrames();
    rafId = window.requestAnimationFrame(tick);

    const resizeObserver = new ResizeObserver(() => {
      updateCanvasSize();
      handleScrollOrResize();
    });
    resizeObserver.observe(canvas);

    window.addEventListener("scroll", handleScrollOrResize, { passive: true });
    window.addEventListener("resize", handleScrollOrResize, { passive: true });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      motionQuery.removeEventListener("change", handleMotionChange);
      window.removeEventListener("scroll", handleScrollOrResize);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative h-[400vh] w-full bg-[#070605] text-foreground"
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
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#070605]">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="block h-full w-full"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 65% 45%, rgba(212, 162, 68, 0.07) 0%, rgba(7, 6, 5, 0.42) 58%, rgba(7, 6, 5, 0.82) 100%)",
          }}
        />

        {/* Mid-scroll HUD: zooms from globe into US spatial grid */}
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-8 z-20 mx-auto max-w-3xl px-6 transition-all duration-500 ease-out motion-reduce:transition-none ${
            phase === "grid"
              ? "translate-y-0 opacity-100"
              : "translate-y-4 opacity-0"
          }`}
        >
          <div className="rounded-2xl border border-amber-400/25 bg-[#090d14]/80 px-5 py-4 backdrop-blur-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-amber-300">
                <span className="h-2 w-2 rounded-full bg-amber-400 motion-safe:animate-pulse" />
                Spatial Resolution · H3 Hexagonal Grid
              </span>
              <span className="font-mono text-xs text-slate-400">
                WRI Aqueduct 4.0 × Open-Meteo ERA5
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-200">
              Tiling North America into cell × month records to align seasonal
              water stress (WSEI) with wet-bulb temperature and two-basin grid
              water intensity—keep scrolling to illuminate US siting hotspots.
            </p>
          </div>
        </div>

        {/* Late-scroll HUD: appears when glowing US hotspot states light up */}
        <div
          className={`absolute inset-x-0 bottom-5 z-20 mx-auto max-w-5xl px-4 transition-all duration-500 ease-out sm:bottom-7 sm:px-6 motion-reduce:transition-none ${
            phase === "hotspots"
              ? "pointer-events-auto translate-y-0 opacity-100"
              : "pointer-events-none translate-y-6 opacity-0"
          }`}
        >
          <div className="rounded-2xl border border-amber-400/30 bg-[#080b11]/88 p-4 shadow-2xl backdrop-blur-md sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400 motion-safe:animate-ping" />
                <span className="font-mono text-xs font-semibold uppercase tracking-widest text-amber-300">
                  US Hotspot States Illuminated
                </span>
              </div>
              <a
                href="#us-hotspots"
                className="font-mono text-xs font-medium text-accent transition-colors hover:text-accent-strong"
              >
                Full regional analysis &darr;
              </a>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {US_HOTSPOT_REGIONS.map((region) => {
                const isSelected = region.id === activeRegion.id;
                return (
                  <button
                    key={region.id}
                    type="button"
                    onClick={() => setSelectedRegionId(region.id)}
                    className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
                      isSelected
                        ? "border-amber-400/70 bg-amber-400/15 text-amber-200"
                        : "border-border-subtle bg-surface/60 text-text-muted hover:border-amber-400/40 hover:text-foreground"
                    }`}
                  >
                    {region.state}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 grid gap-3 border-t border-border-subtle/80 pt-3 sm:grid-cols-3">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-amber-300/90">
                  {activeRegion.corridor}
                </p>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  {activeRegion.headline}
                </p>
              </div>
              <p className="text-xs leading-relaxed text-text-muted">
                <span className="font-semibold text-slate-200">
                  Site Basin:{" "}
                </span>
                {activeRegion.directWaterNote}
              </p>
              <p className="text-xs leading-relaxed text-text-muted">
                <span className="font-semibold text-amber-200">
                  Grid &amp; Trade-off:{" "}
                </span>
                {activeRegion.indirectGridNote}
              </p>
            </div>
          </div>
        </div>

        {/* Subtle bottom scroll-progress hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-0.5 bg-white/10"
        >
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-gradient-to-r from-accent via-amber-400 to-amber-300"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
      </div>

      <div className="relative z-10 -mt-[100vh] flex min-h-screen flex-col">
        {children}
      </div>
    </div>
  );
}
