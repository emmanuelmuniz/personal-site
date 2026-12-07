"use client";

import Image from "next/image";
import { shared } from "@/content";
import { useContent } from "./LangProvider";
import { Bullet } from "./Bullet";
import { SectionHead } from "./SectionHead";

export function About() {
  const c = useContent();

  return (
    <section id="about" data-tone="paper" className="relative z-[2] bg-paper px-[var(--pad)] pb-[clamp(6rem,11vw,10rem)]">
      <div className="mx-auto max-w-[90rem]">
        <SectionHead title={c.sections.about} meta={c.role} />

        {/* Portrait left, held in view while the text beside it scrolls; one reading column right. */}
        <div className="grid gap-x-10 gap-y-10 md:grid-cols-12">
          <figure className="flex items-end gap-5 md:sticky md:top-28 md:col-span-3 md:block md:self-start">
            <div className="photo aspect-[4/5] w-[7.5rem] shrink-0 overflow-hidden rounded-[1rem] bg-paper-2 md:w-full md:max-w-[15rem] md:rounded-[1.25rem]">
              <Image
                src={shared.photo.src}
                alt={c.portraitAlt}
                width={800}
                height={800}
                quality={90}
                // The square photo covers a 4:5 frame, so it is drawn as wide as the frame is tall.
                sizes="(min-width: 768px) 19rem, 9.5rem"
                style={{ objectPosition: "50% 18%" }}
              />
            </div>
            <figcaption className="ticks min-w-0 flex-1 border-b border-hair-light pb-3 md:mt-4 md:w-full md:max-w-[15rem]">
              <span className="font-semibold text-ink">{shared.name}</span>
            </figcaption>
          </figure>

          {/* A short lead over the whole text area; on wide screens the two paragraphs and the
              "Currently" items each spread across it, so the section reads full width. */}
          <div className="md:col-span-9 lg:col-start-4">
            <p className="max-w-[26ch] text-balance text-[clamp(1.75rem,3.2vw,3rem)] font-semibold leading-[1.12] tracking-[-0.025em] text-ink">
              {c.aboutLead}
            </p>

            <div className="mt-[clamp(2rem,4vw,3.25rem)] grid max-w-[62ch] gap-5 leading-[1.65] text-ink-muted lg:max-w-none lg:grid-cols-2 lg:gap-x-10">
              {c.intro.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>

            <div className="mt-[clamp(2.5rem,5vw,3.5rem)] max-w-[62ch] border-t border-hair-light pt-6 lg:max-w-none">
              <h3 className="font-semibold text-ink">{c.sections.now}</h3>
              <ul className="mt-4 grid gap-3 leading-snug text-ink lg:grid-cols-3 lg:gap-x-10">
                {c.now.map((n) => (
                  <li key={n} className="flex gap-3">
                    <Bullet className="mt-[0.5em]" />
                    <span>{n}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
