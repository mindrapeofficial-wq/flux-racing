import React from "react";
import type { LogoTone } from "./logo/geometry";

export type { LogoTone };

/*
 * FLUX Racing's logo. This fork of LibreCorsa is renamed as LibreCorsa's TRADEMARK.md asks, so the LibreCorsa emblem
 * and wordmark are not drawn: the lock-up is FLUX's wordmark (from FLUX's own branding) over RACING, and the mark is
 * FLUX's F on a chequered tile. The component keeps its name and props so every place that draws it stays as it was.
 */

export interface LibreCorsaLogoProps {
  /** "full": mark + wordmark + tagline; "compact": mark + wordmark; "mark": the mark alone */
  variant?: "full" | "compact" | "mark";
  size?: "sm" | "md" | "lg";
  className?: string;
  subtitle?: string;
  tone?: LogoTone;
}

export interface LibreCorsaMarkProps {
  className?: string;
  /** Accessible name; an empty string makes the mark decorative */
  title?: string;
  tone?: LogoTone;
  detail?: "auto" | "full" | "small";
}

const SIZES = {
  sm: { mark: "h-8 w-8", word: "h-5", gap: "gap-2.5" },
  md: { mark: "h-11 w-11", word: "h-7", gap: "gap-3" },
  lg: {
    mark: "h-[clamp(2.75rem,min(13vw,12vh),4rem)] w-[clamp(2.75rem,min(13vw,12vh),4rem)]",
    word: "h-[clamp(1.6rem,min(8vw,7vh),2.6rem)]",
    gap: "gap-[clamp(0.75rem,3.5vw,1rem)]",
  },
} as const;

/** FLUX's wordmark (FLUX-Stoat/branding/web/wordmark.svg), 240 × 64 */
const FLUX_WORDMARK =
  "M4 6h43v12H18v10h25v12H18v18H4zM61 6h14v40h30v12H61zM117 6h14v32c0 7 3 10 10 10s10-3 10-10V6h14v33c0 13-8 21-24 21s-24-8-24-21zM178 6h17l12 17 12-17h17l-21 26 21 26h-17l-12-17-12 17h-17l21-26z";
/** FLUX's F alone, from the same wordmark */
const FLUX_F = "M4 6h43v12H18v10h25v12H18v18H4z";

const colours = (tone: LogoTone) =>
  tone === "mono"
    ? { word: "currentColor", accent: "currentColor", tile: "currentColor", f: "var(--color-lc-void, #08090d)" }
    : tone === "on-light"
      ? { word: "var(--color-lc-void, #08090d)", accent: "#8b5cf6", tile: "#08090d", f: "#ffffff" }
      : { word: "var(--color-lc-chalk, #f5f7fa)", accent: "#22d3ee", tile: "#08090d", f: "#ffffff" };

export const LibreCorsaMark: React.FC<LibreCorsaMarkProps> = ({ className, title = "FLUX Racing", tone = "on-dark" }) => {
  const c = colours(tone);
  const id = React.useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 64 64" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true}>
      {title ? <title>{title}</title> : null}
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={tone === "mono" ? "currentColor" : "#22d3ee"} />
          <stop offset="1" stopColor={tone === "mono" ? "currentColor" : "#a855f7"} />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="14" fill={`url(#${id}-g)`} />
      {/* A chequered-flag strip along the bottom */}
      {Array.from({ length: 6 }, (_, i) => (
        <rect key={i} x={8 + i * 8} y={i % 2 ? 50 : 46} width="8" height="4" fill={c.tile} opacity="0.55" />
      ))}
      <path d={FLUX_F} transform="translate(13 4) scale(0.8)" fill={c.f} />
    </svg>
  );
};

export const LibreCorsaLogo: React.FC<LibreCorsaLogoProps> = ({ variant = "compact", size = "md", className, subtitle, tone = "on-dark" }) => {
  const s = SIZES[size];
  const c = colours(tone);
  if (variant === "mark") return <LibreCorsaMark className={className ?? s.mark} tone={tone} />;
  return (
    <div className={`inline-flex flex-col items-start ${className ?? ""}`} role="img" aria-label="FLUX Racing">
      <div className={`inline-flex items-center ${s.gap}`}>
        <LibreCorsaMark className={s.mark} tone={tone} title="" />
        <svg viewBox="0 0 470 64" className={s.word} aria-hidden="true">
          <path d={FLUX_WORDMARK} fill={c.word} />
          <text x="252" y="56" fill={c.accent} fontSize="52" fontWeight="900" fontStyle="italic" letterSpacing="2" fontFamily="inherit">
            RACING
          </text>
        </svg>
      </div>
      {variant === "full" ? (
        <span className="mt-2 text-xs uppercase tracking-[0.2em] opacity-70" style={{ color: c.word }}>
          {subtitle ?? "Based on LibreCorsa"}
        </span>
      ) : null}
    </div>
  );
};
