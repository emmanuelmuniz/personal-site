/** Small square bullet: one cube of the mark. */
export function Bullet({ className = "" }: { className?: string }) {
  return <span aria-hidden className={`inline-block size-[0.42rem] shrink-0 rounded-[1.5px] bg-accent ${className}`} />;
}
