/** Slide fields that describe its call-to-action button. */
export type HeroCtaSource = { ctaLabel: string; ctaHref: string };

export type CtaTarget =
  | { kind: "none" }
  | { kind: "internal"; href: string; label: string }
  | { kind: "external"; href: string; label: string };

/**
 * Resolves the slide button. Only root-relative paths (internal routes) and
 * http(s) URLs are followed; anything else is ignored so a mistyped or
 * malicious destination can never be rendered as a link.
 */
export function ctaTarget(slide: HeroCtaSource): CtaTarget {
  const href = slide.ctaHref.trim();
  const label = slide.ctaLabel.trim() || "Saiba mais";
  if (!href) return { kind: "none" };
  if (href.startsWith("/")) return { kind: "internal", href, label };
  if (/^https?:\/\//i.test(href)) return { kind: "external", href, label };
  return { kind: "none" };
}
