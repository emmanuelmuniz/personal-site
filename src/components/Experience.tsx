"use client";

import { useId, useState } from "react";
import type { Experience as Job } from "@/content";
import { useContent } from "./LangProvider";
import { Bullet } from "./Bullet";
import { SectionHead } from "./SectionHead";

const ROW = "md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_7.5rem_1rem]";

export function Experience() {
  const c = useContent();
  return (
    <section id="experience" data-tone="paper" className="relative z-[2] bg-paper px-[var(--pad)] pb-[clamp(6rem,11vw,10rem)]">
      <div className="mx-auto max-w-[90rem]">
        <SectionHead title={c.sections.experience} />

        <ul>
          {c.experience.map((job) => (
            <Row key={`${job.company}-${job.start}`} job={job} />
          ))}
        </ul>

        {/* Education: its own block, with the section-head grammar at a smaller size. */}
        <div className="ticks mt-[clamp(4rem,8vw,6.5rem)] border-b border-hair-light pb-4">
          <h3 className="display text-[clamp(2rem,4vw,3.25rem)] text-ink">{c.sections.education}</h3>
        </div>
        <ul>
          <li className={`ticks grid gap-x-8 gap-y-1 border-b border-hair-light py-6 text-ink md:items-baseline ${ROW}`}>
            <span className="text-[clamp(1.4rem,2.4vw,2.1rem)] font-medium leading-tight tracking-[-0.02em]">{c.education.institution}</span>
            <span className="text-ink-muted">{c.education.degree}</span>
            <span className="meta text-ink-muted md:text-right">
              {c.education.start}–{c.education.end}
            </span>
          </li>
        </ul>
      </div>
    </section>
  );
}

function Row({ job }: { job: Job }) {
  const c = useContent();
  const [open, setOpen] = useState(false);
  const id = useId();
  const span = job.end === job.start ? job.start : `${job.start}–${job.end ?? c.present}`;

  return (
    <li className="ticks border-b border-hair-light text-ink">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className={`group grid w-full cursor-pointer gap-x-8 gap-y-1 py-6 text-left md:items-baseline ${ROW}`}
      >
        <span className="text-[clamp(1.4rem,2.4vw,2.1rem)] font-medium leading-tight tracking-[-0.02em] transition-colors duration-300 group-hover:text-accent">
          {job.company}
        </span>
        <span className="text-ink-muted">{job.role}</span>
        <span className="meta text-ink-muted md:text-right">{span}</span>
        <span aria-hidden className="relative hidden size-4 self-center text-accent md:block">
          <span className="absolute left-0 top-1/2 h-[1.5px] w-4 -translate-y-1/2 bg-current" />
          <span
            className={`absolute left-1/2 top-0 h-4 w-[1.5px] -translate-x-1/2 bg-current transition-transform duration-500 ease-[var(--ease-out)] ${open ? "scale-y-0" : ""}`}
          />
        </span>
        <span className="sr-only">{open ? c.details.close : c.details.open}</span>
      </button>

      <div
        id={id}
        className="grid transition-[grid-template-rows] duration-500 ease-[var(--ease-out)]"
        style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
        inert={!open}
      >
        <div className="overflow-hidden">
          {/* Same columns as the row above, so the details start exactly under the role. */}
          <div className={`grid gap-x-8 pb-8 ${ROW}`}>
            <div className="max-w-[60ch] md:col-start-2 md:col-end-4">
              <p className="leading-[1.6] text-ink">{job.summary}</p>
              {job.highlights ? (
                <ul className="mt-4 space-y-2.5 leading-[1.55] text-ink-muted">
                  {job.highlights.map((h) => (
                    <li key={h} className="flex gap-3">
                      <Bullet className="mt-[0.55em]" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
              <p className="meta mt-5 text-ink-muted">{[job.mode, job.stack.join(" / ")].filter(Boolean).join(" · ")}</p>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}

