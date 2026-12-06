/** Diagonal arrow for outbound links. */
export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" className={`inline-block size-[0.7em] ${className}`} aria-hidden focusable="false">
      <path d="M2.5 9.5 9.5 2.5M4 2.5h5.5V8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
    </svg>
  );
}
