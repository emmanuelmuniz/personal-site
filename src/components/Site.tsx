import { getContent, type Lang } from "@/content";
import { About } from "./About";
import { Contact } from "./Contact";
import { Experience } from "./Experience";
import { Hero } from "./Hero";
import { LangProvider } from "./LangProvider";
import { TopBar } from "./TopBar";
import { Work } from "./Work";

/** The whole page in one language. `/` renders it in English and `/es` in Spanish. */
export function Site({ lang }: { lang: Lang }) {
  return (
    <LangProvider content={getContent(lang)}>
      <TopBar />
      <main>
        <Hero />
        <Work />
        <About />
        <Experience />
        <Contact />
      </main>
    </LangProvider>
  );
}
