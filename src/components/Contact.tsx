"use client";

import { shared } from "@/content";
import { Arrow } from "./Arrow";
import { CopyEmail } from "./CopyEmail";
import { useContent } from "./LangProvider";
import { Reveal } from "./Reveal";

export function Contact() {
  const c = useContent();
  const words = c.contact.headline.split(" ");
  const last = words.length > 1 ? words.pop() : null;
  return (
    <section id="contact" data-tone="accent" className="relative z-[2] bg-paper">
      <div className="rounded-t-[clamp(2rem,5vw,4rem)] bg-accent px-[var(--pad)] pb-8 pt-[clamp(5rem,10vw,9rem)] text-white">
        <Reveal className="mx-auto max-w-[90rem]">
          <h2 data-split className="display text-[clamp(3rem,14vw,15rem)]">
            {words.join(" ")}
            {last ? <span className="text-navy"> {last}</span> : null}
          </h2>
          <div className="mt-10 grid gap-10 md:grid-cols-12">
            <p data-reveal className="max-w-[40ch] text-[1.1875rem] font-medium leading-[1.45] md:col-span-5">
              {c.contact.text}
            </p>
            <div data-reveal className="md:col-span-7">
              <CopyEmail email={shared.email} labels={c.copy} />
              <div className="mt-6 flex flex-wrap gap-3">
                {shared.links.map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="pill bg-white/15 text-white hover:bg-white/25">
                    {l.label} <Arrow />
                  </a>
                ))}
              </div>
              <p className="mt-10 max-w-[52ch] text-[0.9375rem] leading-[1.6] text-accent-soft">
                {c.contact.services}{" "}
                <a href={shared.services} target="_blank" rel="noreferrer" className="link font-semibold text-white">
                  {c.contact.servicesLink}
                </a>
                .
              </p>
            </div>
          </div>
        </Reveal>

        <footer className="mx-auto mt-[clamp(5rem,10vw,8rem)] flex max-w-[90rem] items-center justify-between gap-6 border-t border-white/20 pt-6">
          <p className="meta text-accent-soft">
            © {shared.year} {shared.name}
          </p>
          <a href="#top" className="meta link text-accent-soft hover:text-white">
            {c.contact.backToTop}
          </a>
        </footer>
      </div>
    </section>
  );
}
