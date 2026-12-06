"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Content } from "@/content";

const Ctx = createContext<Content | null>(null);

/** Hands the active language's copy to every component. The root layout sets the document `lang`. */
export function LangProvider({ content, children }: { content: Content; children: ReactNode }) {
  return <Ctx.Provider value={content}>{children}</Ctx.Provider>;
}

export function useContent(): Content {
  const c = useContext(Ctx);
  if (!c) throw new Error("useContent outside LangProvider");
  return c;
}
