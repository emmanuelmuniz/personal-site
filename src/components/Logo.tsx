/** EM mark: a square-cut E and an M sharing one cap height. Inherits the text colour. */
export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 50 32" className={className} aria-hidden focusable="false">
      <path
        fill="currentColor"
        d="M0 0h20v7H8v5.5h11v7H8V25h12v7H0zM24 0h8l5 15 5-15h8v32h-7.5V15.5L38.6 26h-3.2L31.5 15.5V32H24z"
      />
    </svg>
  );
}
