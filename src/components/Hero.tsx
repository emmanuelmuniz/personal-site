"use client";

import { useRef } from "react";
import { shared } from "@/content";
import { gsap, useGSAP } from "@/lib/gsap";
import { useContent } from "./LangProvider";
import { CubeLayer } from "./scene/CubeLayer";

export function Hero() {
  const c = useContent();
  const last = shared.nameLines.length - 1;
  const ref = useRef<HTMLElement>(null);

  // As the paper surface rises, the hero copy lifts away so it never sits on the paper.
  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.to(root.querySelector("[data-hero-copy]"), {
          opacity: 0,
          y: -60,
          ease: "none",
          scrollTrigger: { trigger: root, start: "top top", end: "45% top", scrub: true },
        });
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id="top" data-tone="studio" className="relative flex min-h-[100svh] flex-col overflow-hidden bg-studio text-navy">
      {/* Light: a studio sweep, brightest where the cube sits. */}
      <div aria-hidden className="hero-light pointer-events-none absolute inset-0" />
      <CubeLayer />
      <div
        data-hero-copy
        className="pointer-events-none relative z-[2] mx-auto flex w-full max-w-[90rem] flex-1 flex-col px-[var(--pad)] pb-[clamp(1.75rem,3.5vw,3rem)] pt-[5.25rem] min-[900px]:pt-[7rem]"
      >
        {/* Narrow screens: name across the top, the cube on a stage in the middle, role and line
            below, so the screen is composed top to bottom. Wide: name and role left, cube right. */}
        <div className="flex flex-1 flex-col min-[900px]:my-auto min-[900px]:max-w-[50%] min-[900px]:flex-none">
          <h1 className="display text-[clamp(3.5rem,17vw,6.5rem)] min-[900px]:text-[clamp(3.5rem,8.4vw,8.25rem)]" aria-label={shared.name}>
            {shared.nameLines.map((line, i) => (
              <span key={line} aria-hidden className="-mt-[0.16em] block overflow-y-clip pb-[0.04em] pt-[0.16em]">
                <span className={`rise block ${i === last ? "text-accent" : ""}`} style={{ animationDelay: `${120 + i * 110}ms` }}>
                  {line}
                </span>
              </span>
            ))}
          </h1>
          <div data-hero-stage aria-hidden className="min-h-[9rem] flex-1 min-[900px]:hidden" />
          {/* Same grammar as every section head: title over a ticked hairline. */}
          <div
            data-hero-role
            className="fade-up ticks mt-[clamp(1rem,2vw,1.5rem)] border-b border-navy/20 pb-3 text-navy"
            style={{ animationDelay: "550ms" }}
          >
            <p className="display text-[clamp(1.5rem,2.3vw,2.25rem)] font-medium tracking-[-0.02em]">{c.role}</p>
          </div>
          <p
            className="fade-up mt-[clamp(1.75rem,2.6vw,2.5rem)] max-w-[44ch] text-[clamp(1.125rem,1.5vw,1.375rem)] font-medium leading-[1.4] text-navy/85"
            style={{ animationDelay: "700ms" }}
          >
            {c.heroLine}
          </p>
        </div>

        <div className="mt-5 hidden justify-end sm:flex min-[900px]:mt-0">
          <a
            href="#work"
            className="fade-up meta pointer-events-auto inline-flex items-center gap-2 text-navy/70 transition-colors hover:text-navy"
            style={{ animationDelay: "850ms" }}
          >
            {c.menu.featured} <span aria-hidden>↓</span>
          </a>
        </div>
      </div>
    </section>
  );
}
