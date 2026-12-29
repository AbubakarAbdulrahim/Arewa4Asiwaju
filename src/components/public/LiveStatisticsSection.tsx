"use client";

import { useEffect, useRef, useState } from "react";

type LiveStatistics = {
  totalMembers: number;
  northernStates: number;
  fct: number;
  wardChapters: number;
};

type ApiResponse = { success: true; data: LiveStatistics } | { success: false; error: string };

const numberFormatter = new Intl.NumberFormat("en-NG");

function CountUp({ value, started, suffix }: { value: number; started: boolean; suffix?: string }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (!started) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const frameId = requestAnimationFrame(() => setDisplayValue(value));
      return () => cancelAnimationFrame(frameId);
    }

    const duration = value > 100 ? 900 : 600;
    let frameId = 0;
    const startTime = performance.now();

    const animate = (now: number) => {
      const linear = Math.min((now - startTime) / duration, 1);
      const eased = 1 - (1 - linear) ** 3;
      setDisplayValue(Math.round(value * eased));
      if (linear < 1) frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [started, value]);

  return (
    <>
      <span aria-hidden="true">
        {numberFormatter.format(displayValue)}
        {suffix ? <span className="ml-1 text-[0.55em] font-bold">{suffix}</span> : null}
      </span>
      <span className="sr-only">
        {numberFormatter.format(value)}
        {suffix ?? ""}
      </span>
    </>
  );
}

export function LiveStatisticsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [started, setStarted] = useState(false);
  const [statistics, setStatistics] = useState<LiveStatistics | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 12_000);

    void fetch("/api/stats", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        const result = (await response.json()) as ApiResponse;
        if (!response.ok || !result.success) {
          throw new Error(result.success ? "Live statistics are unavailable." : result.error);
        }
        if (active) setStatistics(result.data);
      })
      .catch((fetchError) => {
        if (!active) return;
        setError(
          fetchError instanceof DOMException && fetchError.name === "AbortError"
            ? "Live statistics took too long to load."
            : fetchError instanceof Error
              ? fetchError.message
              : "Live statistics are temporarily unavailable.",
        );
      })
      .finally(() => window.clearTimeout(timeoutId));

    return () => {
      active = false;
      controller.abort();
      window.clearTimeout(timeoutId);
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (!("IntersectionObserver" in window)) {
      const frameId = requestAnimationFrame(() => setStarted(true));
      return () => cancelAnimationFrame(frameId);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const cards = statistics
    ? [
        {
          label: "Registered Members",
          detail: "Active registered membership",
          value: statistics.totalMembers,
          suffix: "+",
          featured: true,
        },
        {
          label: "Northern States",
          detail: "National regional coverage",
          value: statistics.northernStates,
        },
        {
          label: "Federal Capital Territory",
          detail: "National representation",
          value: statistics.fct,
        },
        {
          label: "Ward Chapters",
          detail: "Organised grassroots structure",
          value: statistics.wardChapters,
          suffix: "+",
        },
      ]
    : null;

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-y border-line bg-[#f2f5f1] py-12 text-ink sm:py-16"
      aria-labelledby="live-statistics-heading"
    >
      <div className="absolute inset-y-0 left-0 w-1.5 bg-brand-forest" aria-hidden="true" />
      <div className="site-container">
        <div className="flex flex-col gap-3 border-b border-[#cdd8cf] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-forest">
              National reach
            </p>
            <h2
              id="live-statistics-heading"
              className="mt-2 text-2xl font-bold tracking-tight sm:text-4xl"
            >
              A movement organised at every level
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-muted">
            A growing network of students and community organisers across the North and FCT.
          </p>
        </div>

        {error ? (
          <div
            className="mt-6 border-l-2 border-brand-forest py-2 pl-4 text-sm text-muted"
            role="status"
          >
            We could not load the live figures. Please refresh shortly.
          </div>
        ) : !cards ? (
          <div
            className="mt-7 grid grid-cols-2 divide-x divide-y divide-[#ccd7ce] border-b border-[#ccd7ce] sm:mt-8 md:grid-cols-4 md:divide-y-0"
            aria-busy="true"
            aria-label="Loading live statistics"
          >
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="min-h-36 px-4 py-5 sm:min-h-40 sm:px-6 sm:py-6">
                <div className="h-3 w-20 animate-pulse rounded-sm bg-[#ccd7ce]" />
                <div className="mt-7 h-9 w-3/4 animate-pulse rounded-sm bg-[#ccd7ce]" />
                <div className="mt-4 h-3 w-4/5 animate-pulse rounded-sm bg-[#dde5df]" />
              </div>
            ))}
          </div>
        ) : (
          <dl className="mt-7 grid grid-cols-2 divide-x divide-y divide-[#ccd7ce] border-b border-[#ccd7ce] sm:mt-8 md:grid-cols-4 md:divide-y-0">
            {cards.map(({ label, detail, value, suffix, featured }) => (
              <div key={label} className="group min-h-36 px-4 py-5 sm:min-h-40 sm:px-6 sm:py-6">
                <dt className="min-h-9 text-[0.68rem] font-bold uppercase leading-relaxed tracking-[0.11em] text-muted sm:text-xs">
                  {label}
                </dt>
                <dd
                  className={`mt-4 font-mono text-3xl font-extrabold leading-none tabular-nums sm:text-4xl ${
                    featured ? "text-brand-forest" : "text-ink"
                  }`}
                >
                  <CountUp value={value} started={started} suffix={suffix} />
                </dd>
                <p className="mt-3 text-xs leading-relaxed text-white/65 sm:text-sm">{detail}</p>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}
