"use client";

import { useEffect, useRef, useState } from "react";

type Props = { email: string; labels: { idle: string; done: string } };

/** Email link with copy to clipboard and short feedback. */
export function CopyEmail({ email, labels }: Props) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      // No clipboard access: the mailto link still works.
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
      <a href={`mailto:${email}`} className="link break-all text-[clamp(1.25rem,2.4vw,2rem)] font-semibold tracking-[-0.01em]">
        {email}
      </a>
      <button type="button" onClick={copy} data-track="email_copy" aria-live="polite" className="pill cursor-pointer bg-white text-navy hover:bg-accent-soft">
        {copied ? labels.done : labels.idle}
      </button>
    </div>
  );
}
