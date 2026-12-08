"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { trackClick, trackPageview, trackSections } from "@/lib/stats/track";

/** Counts page views, sections seen and outbound clicks on every page (lib/stats/track.ts). */
export function StatsTracker() {
  const pathname = usePathname();

  useEffect(() => {
    trackPageview(pathname);
    // The page's sections are already in the document when effects run.
    return trackSections();
  }, [pathname]);

  useEffect(() => {
    // Capture phase: runs before handlers that stop the click (the example cards' opening zoom).
    document.addEventListener("click", trackClick, true);
    return () => document.removeEventListener("click", trackClick, true);
  }, []);

  return null;
}
