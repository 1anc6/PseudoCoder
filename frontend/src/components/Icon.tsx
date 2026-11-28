import type { LucideIcon } from 'lucide-react';

/** One stroke width for every icon in the app. */
export const ICON_STROKE = 1.75;

export function Icon({ as: Glyph, size = 18, className }: { as: LucideIcon; size?: number; className?: string }) {
  return <Glyph size={size} strokeWidth={ICON_STROKE} aria-hidden="true" focusable="false" className={className} />;
}
