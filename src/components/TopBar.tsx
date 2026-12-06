"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { shared } from "@/content";
import { Arrow } from "./Arrow";
import { LangToggle } from "./LangToggle";
import { useContent } from "./LangProvider";
import { LogoMark } from "./Logo";

type Tone = "studio" | "paper" | "accent";

/**
 * Fixed bar. Wide screens: logo, the section links in one pill with a sliding marker for the
 * section in view, then language and the contact pill. Narrow screens: the links move into a
 * dropdown panel under a Menu pill. Colours follow the section beneath the bar.
 */
export function TopBar() {
  const c = useContent();
  const links = c.nav.filter((n) => n.href !== "#contact");
  const [tone, setTone] = useState<Tone>("studio");
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLUListElement>(null);
  const markRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Tone from the section under the bar; active link from the section crossing mid-screen.
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      let nextTone: Tone = "studio";
      let nextActive: string | null = null;
      const mid = innerHeight * 0.45;
      for (const s of document.querySelectorAll<HTMLElement>("main [data-tone]")) {
        const r = s.getBoundingClientRect();
        if (r.top <= 36 && r.bottom > 36) nextTone = s.dataset.tone as Tone;
        if (r.top <= mid && r.bottom > mid && s.id) nextActive = `#${s.id}`;
      }
      setTone(nextTone);
      setActive(nextActive);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // Slide the marker under the active link.
  useLayoutEffect(() => {
    const nav = navRef.current;
    const mark = markRef.current;
    if (!nav || !mark) return;
    const link = active ? nav.querySelector<HTMLElement>(`a[href="${active}"]`) : null;
    if (!link) {
      mark.style.opacity = "0";
      return;
    }
    // Measure the list item: the link's own offset is relative to its item, not the list.
    const item = link.parentElement as HTMLElement;
    mark.style.opacity = "1";
    mark.style.width = `${item.offsetWidth}px`;
    mark.style.transform = `translateX(${item.offsetLeft}px)`;
  }, [active, c.lang]);

  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!panelRef.current?.contains(t) && !toggleRef.current?.contains(t)) setOpen(false);
    };
    addEventListener("keydown", onKey);
    addEventListener("pointerdown", onDown);
    return () => {
      removeEventListener("keydown", onKey);
      removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header data-tone={tone} className="bar fixed inset-x-0 top-0 z-50 text-[var(--bar-fg)]">
      <div className="mx-auto flex h-[4.5rem] max-w-[90rem] items-center justify-between gap-4 px-[var(--pad)]">
        <a href="#top" onClick={close} className="flex items-center gap-3" aria-label={shared.name}>
          <LogoMark className="h-[1.15rem] w-auto" />
          <span className="hidden text-[0.9375rem] font-bold tracking-[-0.01em] lg:inline">{shared.name}</span>
        </a>

        <nav aria-label={c.menu.pages} className="absolute left-1/2 hidden -translate-x-1/2 md:block">
          <ul ref={navRef} className="relative flex rounded-full bg-[var(--bar-pill)] p-1">
            <span
              ref={markRef}
              aria-hidden
              className="absolute left-0 top-1 h-[calc(100%-0.5rem)] rounded-full bg-[var(--bar-cta)] opacity-0 transition-[transform,width,opacity,background-color] duration-500 ease-[var(--ease-out)]"
            />
            {links.map((n) => (
              <li key={n.href} className="relative">
                <a
                  href={n.href}
                  aria-current={active === n.href ? "true" : undefined}
                  className={`flex h-9 items-center rounded-full px-4 text-[0.875rem] font-semibold transition-colors duration-300 ${
                    active === n.href ? "text-[var(--bar-cta-fg)]" : "hover:bg-[var(--bar-pill)]"
                  }`}
                >
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-4">
          <LangToggle className="hidden sm:flex" />
          <a href="#contact" onClick={close} className="pill hidden bg-[var(--bar-cta)] text-[var(--bar-cta-fg)] hover:opacity-90 md:inline-flex">
            {c.menu.getInTouch}
          </a>
          <button
            ref={toggleRef}
            type="button"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((o) => !o)}
            className="pill cursor-pointer bg-[var(--bar-pill)] hover:bg-[var(--bar-pill-hover)] md:hidden"
          >
            <span aria-hidden className="relative block h-2.5 w-3.5">
              <span className={`absolute left-0 h-[1.5px] w-full bg-current transition-transform duration-500 ease-[var(--ease-out)] ${open ? "top-1/2 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 h-[1.5px] w-full bg-current transition-transform duration-500 ease-[var(--ease-out)] ${open ? "top-1/2 -rotate-45" : "bottom-0"}`} />
            </span>
            {open ? c.menu.close : c.menu.open}
          </button>
        </div>
      </div>

      <div
        ref={panelRef}
        id="site-menu"
        inert={!open}
        className="absolute inset-x-3 top-[4.25rem] origin-top rounded-[1.5rem] bg-paper p-5 text-ink shadow-[0_24px_60px_-20px_rgba(18,16,36,0.45)] transition-[opacity,transform] duration-500 ease-[var(--ease-out)] md:hidden"
        style={{ opacity: open ? 1 : 0, transform: open ? "none" : "translateY(-12px) scale(0.98)" }}
      >
        <ul className="border-t border-hair-light">
          {c.nav.map((n) => (
            <li key={n.href} className="border-b border-hair-light">
              <a href={n.href} onClick={close} className="display flex items-center justify-between py-3 text-[2.75rem] transition-colors hover:text-accent">
                {n.label}
                <span aria-hidden className={`size-2.5 rounded-[2px] ${active === n.href ? "bg-accent" : "bg-transparent"}`} />
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex gap-4 text-[0.9375rem] font-semibold">
            {shared.links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="link inline-flex items-center gap-1.5">
                {l.label} <Arrow />
              </a>
            ))}
          </div>
          <LangToggle />
        </div>
      </div>
    </header>
  );
}
