"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import type { Live } from "./CubeMark";

const CubeMark = dynamic(() => import("./CubeMark"), { ssr: false });

function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** The cube mark inside the hero. It stops rendering whenever the hero is off screen. */
export function CubeLayer() {
  const ref = useRef<HTMLDivElement>(null);
  const live = useRef<Live>({ progress: 0, px: 0, py: 0, inside: false, narrow: { x: 0, y: 0, s: -1 } });
  const [still, setStill] = useState<boolean | null>(null);
  const [paused, setPaused] = useState(false);
  const [lost, setLost] = useState(false);

  useEffect(() => {
    if (!webglAvailable()) return;
    const id = requestAnimationFrame(() => setStill(matchMedia("(prefers-reduced-motion: reduce)").matches));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const el = ref.current;
    const hero = el?.parentElement;
    if (still === null || !el || !hero) return;

    const st = ScrollTrigger.create({
      trigger: hero,
      start: "top top",
      end: "bottom top",
      onUpdate: (s) => (live.current.progress = s.progress),
    });
    const io = new IntersectionObserver(([e]) => setPaused(!e.isIntersecting));
    io.observe(hero);

    // Narrow screens: the cube sits in the stage between the name and the role, with clear space
    // above and below it, a little right of centre.
    // Offsets ignore the scroll transform on the copy.
    const stage = hero.querySelector<HTMLElement>("[data-hero-stage]");
    const copy = hero.querySelector<HTMLElement>("[data-hero-copy]");
    const measure = () => {
      const W = hero.offsetWidth;
      const H = hero.offsetHeight;
      if (!stage || !copy || !H || W >= 900) return;
      const stageTop = copy.offsetTop + stage.offsetTop;
      const stageH = stage.offsetHeight;
      // `size` is the block's nominal extent; the tilted block draws at about 0.86 of it.
      // Keep a clear margin above and below so it never crowds the name or the role.
      const margin = Math.max(48, stageH * 0.16);
      const size = Math.max(W * 0.34, Math.min(W * 0.9, (stageH - margin * 2) / 0.86));
      const cx = W * 0.56;
      const cy = stageTop + stageH / 2 - 6;
      const floor = Math.min(cy + size * 0.47, stageTop + stageH - 6);
      live.current.narrow = { x: cx / W, y: cy / H, s: size / W };
      hero.style.setProperty("--cube-x", `${cx.toFixed(0)}px`);
      hero.style.setProperty("--cube-y", `${cy.toFixed(0)}px`);
      hero.style.setProperty("--cube-s", `${size.toFixed(0)}px`);
      hero.style.setProperty("--cube-floor", `${floor.toFixed(0)}px`);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(hero);
    if (stage) ro.observe(stage);
    document.fonts?.ready.then(measure);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = hero.getBoundingClientRect();
      live.current.px = ((e.clientX - r.left) / r.width) * 2 - 1;
      live.current.py = ((e.clientY - r.top) / r.height) * 2 - 1;
      live.current.inside = true;
    };
    const onLeave = () => {
      live.current.inside = false;
      live.current.px = 0;
      live.current.py = 0;
    };
    if (!still) {
      hero.addEventListener("pointermove", onMove, { passive: true });
      hero.addEventListener("pointerleave", onLeave);
    }
    return () => {
      st.kill();
      io.disconnect();
      ro.disconnect();
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
    };
  }, [still]);

  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0 z-[1]">
      {still !== null && !lost ? (
        <div className="fade-up absolute inset-0" style={{ animationDuration: "1.6s" }}>
          <CubeMark still={still} paused={paused} live={live} onLost={() => setLost(true)} />
        </div>
      ) : null}
    </div>
  );
}
