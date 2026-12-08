"use client";

import { useContent } from "./LangProvider";

/** EN / ES switch. Two root layouts (`/` and `/es`): switching is a full page load on purpose. */
export function LangToggle({ className = "" }: { className?: string }) {
  const { lang, otherLang } = useContent();
  const langs = ["en", "es"] as const;
  return (
    <div className={`meta flex items-center gap-1 ${className}`}>
      {langs.map((l, i) => (
        <span key={l} className="flex items-center gap-1">
          {i > 0 ? <span aria-hidden className="opacity-40">/</span> : null}
          {l === lang ? (
            <span aria-current="true" className="px-1 py-2 font-semibold">
              {l.toUpperCase()}
            </span>
          ) : (
            <a href={otherLang.href} hrefLang={otherLang.lang} data-track="lang_switch" data-track-label={otherLang.lang} aria-label={otherLang.aria} className="px-1 py-2 opacity-60 transition-opacity hover:opacity-100">
              {l.toUpperCase()}
            </a>
          )}
        </span>
      ))}
    </div>
  );
}
