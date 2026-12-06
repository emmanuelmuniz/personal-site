import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

/**
 * The one heading pattern every content section uses: display title left, a fact right, a hairline
 * under both. On phones the fact moves above the title, so the title keeps the full width.
 */
export function SectionHead({ title, meta, id }: { title: string; meta?: ReactNode; id?: string }) {
  return (
    <Reveal className="ticks mb-[clamp(2.5rem,5vw,4rem)] flex flex-col-reverse items-start gap-3 border-b border-hair-light pb-5 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
      <h2 id={id} data-split className="display text-[clamp(3.5rem,9vw,8rem)] text-ink">
        {title}
      </h2>
      {meta ? (
        <div data-reveal className="meta text-ink-muted sm:pb-[0.4em] sm:text-right">
          {meta}
        </div>
      ) : null}
    </Reveal>
  );
}
