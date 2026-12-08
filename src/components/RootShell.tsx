import { Funnel_Display, Geist_Mono, Hanken_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import type { Lang } from "@/content";
import { themeScript } from "@/lib/theme-script";
import { StatsTracker } from "./StatsTracker";

const text = Hanken_Grotesk({
  variable: "--font-text",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const display = Funnel_Display({
  variable: "--font-display",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const mono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

/**
 * The full HTML document. There is one root layout per language (`(en)` and `(es)`), so each
 * declares its own `lang` and switching language is a full page load.
 */
export function RootShell({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <html lang={lang} suppressHydrationWarning className={`${display.variable} ${text.variable} ${mono.variable} h-full antialiased`}>
      <body className="min-h-full">
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {children}
        {/* Own statistics, shown at emuniz.com/stats (lib/stats/track.ts). */}
        <StatsTracker />
      </body>
    </html>
  );
}
