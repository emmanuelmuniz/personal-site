"use client";

import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";
import type { Project } from "@/content";
import { gsap, useGSAP } from "@/lib/gsap";
import { Arrow } from "./Arrow";
import { useContent } from "./LangProvider";
import { Reveal } from "./Reveal";
import { SectionHead } from "./SectionHead";

export function Work() {
  const c = useContent();
  const ref = useRef<HTMLElement>(null);

  // The paper surface rises over the studio hero like a horizon, then flattens out.
  useGSAP(
    () => {
      const root = ref.current;
      const cap = root?.querySelector<HTMLElement>("[data-cap]");
      if (!root || !cap) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ scrollTrigger: { trigger: root, start: "top bottom", end: "top 10%", scrub: 0.6 } })
          .fromTo(cap, { scaleY: 0.1, scaleX: 0.75 }, { scaleY: 1, scaleX: 1, ease: "none", duration: 0.5 })
          .to(cap, { scaleY: 0, ease: "none", duration: 0.5 });
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(cap, { scaleY: 0 });
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id="work" data-tone="paper" className="relative z-[2] overflow-x-clip bg-paper px-[var(--pad)] pb-[clamp(6rem,11vw,10rem)] pt-[clamp(5rem,9vw,8rem)]">
      <div
        data-cap
        aria-hidden
        className="absolute bottom-[calc(100%-1px)] left-[-15%] right-[-15%] h-[30vh] origin-bottom rounded-t-[50%] bg-paper"
      />
      <div className="mx-auto max-w-[90rem]">
        <SectionHead title={c.sections.work} meta={String(c.projects.length).padStart(2, "0")} />
        <div className="grid gap-x-6 gap-y-20 md:grid-cols-2">
          {c.projects.map((p) => (
            <Card key={p.name} project={p} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Card({ project: p }: { project: Project }) {
  const c = useContent();
  const l = c.projectLabels;
  const cursor = useRef<HTMLSpanElement>(null);
  const [hover, setHover] = useState(false);

  function move(e: PointerEvent<HTMLAnchorElement>) {
    const el = cursor.current;
    if (!el || e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    el.style.transform = `translate3d(${e.clientX - r.left}px, ${e.clientY - r.top}px, 0) translate(-50%, -50%)`;
  }

  const facts = [
    { label: l.kind, value: p.kind },
    { label: l.year, value: p.year },
    { label: l.status, value: p.status },
  ];

  return (
    <Reveal as="article">
      <a
        data-reveal
        href={p.url}
        target="_blank"
        rel="noreferrer"
        onPointerMove={move}
        onPointerEnter={(e) => e.pointerType !== "touch" && setHover(true)}
        onPointerLeave={() => setHover(false)}
        className="group relative block cursor-none overflow-hidden rounded-[1.5rem] bg-paper-2 focus-visible:outline-offset-4 [@media(pointer:coarse)]:cursor-pointer"
        aria-label={`${p.name}: ${l.visit}`}
      >
        <div className="aspect-[16/10] overflow-hidden">
          <Image
            src={p.image.src}
            alt={p.image.alt}
            width={p.image.width}
            height={p.image.height}
            sizes="(min-width: 768px) 46vw, 92vw"
            className="h-full w-full object-cover object-top transition-transform duration-[1200ms] ease-[var(--ease-out)] group-hover:scale-[1.04]"
          />
        </div>
        <span
          ref={cursor}
          aria-hidden
          className={`pill pointer-events-none absolute left-0 top-0 bg-accent text-white transition-[opacity,scale] duration-300 ${hover ? "scale-100 opacity-100" : "scale-50 opacity-0"}`}
        >
          {l.visit} <Arrow />
        </span>
      </a>

      <div data-reveal className="mt-6 flex items-baseline justify-between gap-4">
        <h3 className="display text-[clamp(2.25rem,3.6vw,3.25rem)] text-ink">{p.name}</h3>
        <div className="flex shrink-0 gap-5 text-[0.9375rem] font-semibold">
          <a href={p.url} target="_blank" rel="noreferrer" className="link inline-flex items-center gap-1.5">
            {l.visit} <Arrow />
          </a>
          {p.repo ? (
            <a href={p.repo} target="_blank" rel="noreferrer" className="link inline-flex items-center gap-1.5">
              {l.source} <Arrow />
            </a>
          ) : null}
        </div>
      </div>
      <p data-reveal className="mt-3 max-w-[56ch] leading-[1.6] text-ink-muted">
        {p.summary}
      </p>
      {/* Phones: one row per fact, label left and value right. From sm: three columns. */}
      <dl data-reveal className="mt-6 grid border-t border-hair-light sm:grid-cols-3">
        {facts.map((f) => (
          <div
            key={f.label}
            className="flex items-baseline justify-between gap-4 border-b border-hair-light py-3 sm:block sm:border-b-0 sm:border-r sm:pr-3 sm:last:border-r-0 sm:[&:not(:first-child)]:pl-3"
          >
            <dt className="meta text-ink-muted">{f.label}</dt>
            <dd className="text-right text-[0.9375rem] font-semibold text-ink sm:mt-1 sm:text-left">{f.value}</dd>
          </div>
        ))}
      </dl>
      <p data-reveal className="meta mt-3 text-ink-muted">
        {p.stack.join(" / ")}
      </p>
    </Reveal>
  );
}
