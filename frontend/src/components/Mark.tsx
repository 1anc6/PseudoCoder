/**
 * The PseudoCoder mark: one continuous stair outline, a step per hint level, with a dot on the top
 * step. Drawn as a single stroked line so it reads as stairs, not as separate signal bars.
 */
export function Mark({ size = 20, className }: { size?: number; className?: string }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M2.5 22V18.5H7.25V15H12V11.5H16.75V8H21.5" />
      <circle cx="19.125" cy="3.7" r="1.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="wordmark">
      <Mark size={18} />
      <span className="wordmark-text">PseudoCoder</span>
    </span>
  );
}
