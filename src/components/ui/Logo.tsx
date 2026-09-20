import { Link } from "react-router-dom";

interface LogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  linkTo?: string;
  /** Hide the wordmark and show only the sphere mark */
  markOnly?: boolean;
  /** Show the "Connect • Build • Grow" tagline next to the wordmark */
  showTagline?: boolean;
}

const SIZES = {
  sm: 22,
  md: 26,
  lg: 30,
  xl: 38,
} as const;

/**
 * ColabSphere logo lockup.
 * - Sphere mark: fixed orange gradient, identical in both themes.
 * - "Colab": uses currentColor → charcoal in light / cream in dark (adaptive).
 * - "Sphere": terracotta in both themes.
 * Inline SVG keeps it crisp at any DPI and ~3 KB instead of a 496 KB PNG.
 */
const Logo = ({ size = "md", className = "", linkTo = "/", markOnly = false, showTagline = false }: LogoProps) => {
  const h = SIZES[size];
  const markId = `cs-mark-${size}-${Math.random().toString(36).slice(2, 8)}`;

  const mark = (
    <svg
      width={h}
      height={h}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0 select-none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${markId}-sphere`} cx="0.34" cy="0.28" r="0.95">
          <stop offset="0" stopColor="#FFD9A0" />
          <stop offset="0.35" stopColor="#FBA23C" />
          <stop offset="0.75" stopColor="#EA6C1F" />
          <stop offset="1" stopColor="#B84A14" />
        </radialGradient>
        <radialGradient id={`${markId}-node`} cx="0.35" cy="0.3" r="0.9">
          <stop offset="0" stopColor="#FFE3B8" />
          <stop offset="0.55" stopColor="#F79A33" />
          <stop offset="1" stopColor="#D2591A" />
        </radialGradient>
        <mask id={`${markId}-cut`}>
          <rect width="64" height="64" fill="white" />
          <g fill="none" stroke="black" strokeWidth="3.2" strokeLinecap="round">
            <path d="M32 32 L45.5 25.5 A15 15 0 0 0 38.5 18.7" />
            <path d="M32 32 L45.5 25.5 A15 15 0 0 0 38.5 18.7" transform="rotate(120 32 32)" />
            <path d="M32 32 L45.5 25.5 A15 15 0 0 0 38.5 18.7" transform="rotate(240 32 32)" />
          </g>
        </mask>
      </defs>
      <g mask={`url(#${markId}-cut)`}>
        <circle cx="32" cy="32" r="23" fill={`url(#${markId}-sphere)`} />
      </g>
      <circle cx="32" cy="9" r="5.2" fill={`url(#${markId}-node)`} />
      <circle cx="12.03" cy="43.5" r="5.2" fill={`url(#${markId}-node)`} />
      <circle cx="51.97" cy="43.5" r="5.2" fill={`url(#${markId}-node)`} />
    </svg>
  );

  if (markOnly) {
    return <div className={`inline-flex items-center ${className}`}>{mark}</div>;
  }

  const wordmark = (
    <span
      className="font-display leading-none tracking-tight"
      style={{ fontSize: h * 0.82 }}
    >
      <span className="text-foreground">Colab</span>
      <span className="text-terracotta">Sphere</span>
    </span>
  );

  const tagline = showTagline ? (
    <span className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">
      Connect • Build • Grow
    </span>
  ) : null;

  const content = (
    <div className={`inline-flex items-center gap-2.5 flex-shrink-0 ${className}`}>
      {mark}
      {wordmark}
      {tagline}
    </div>
  );

  if (linkTo) {
    return (
      <Link
        to={linkTo}
        className="inline-flex items-center group"
        aria-label="ColabSphere — home"
      >
        {content}
      </Link>
    );
  }

  return content;
};

export default Logo;
