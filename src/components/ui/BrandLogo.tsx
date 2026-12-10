interface LogenMarkProps {
  tone?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  badge?: boolean;
  className?: string;
}

interface BrandLogoProps {
  brandName: string;
  tone?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  badge?: boolean;
}

const MARK_SIZE_CLASSES = {
  sm: "h-7 w-7",
  md: "h-9 w-9",
  lg: "h-11 w-11",
} as const;

const WORDMARK_SIZE_CLASSES = {
  sm: "text-base",
  md: "text-lg",
  lg: "text-xl",
} as const;

/**
 * Modern flat-roof architectural townhouse mark for Logen (Concept 11).
 */
export function LogenMark({
  tone = "dark",
  size = "md",
  badge = false,
  className = "",
}: LogenMarkProps) {
  const isDarkCanvas = tone === "dark" || badge;
  const primaryColor = isDarkCanvas ? "var(--surface-card)" : "var(--navy-900)";
  const accentColor = isDarkCanvas ? "var(--gold-500)" : "var(--gold-600)";
  const accentLightColor = isDarkCanvas ? "var(--gold-400)" : "var(--gold-500)";

  const villaGeometry = (
    <>
      <path
        d="M10 38 V15 L25 9.5 V26.5"
        stroke={primaryColor}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 32 H38 V38 H10"
        stroke={accentColor}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="29.5" y="19" width="7.5" height="9" rx="2.2" fill={accentLightColor} />
    </>
  );

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={`${MARK_SIZE_CLASSES[size]} shrink-0 ${className}`.trim()}
    >
      {badge ? (
        <>
          <rect
            x="2"
            y="2"
            width="44"
            height="44"
            rx="11"
            fill="var(--navy-950)"
            stroke="var(--gold-500)"
            strokeOpacity="0.32"
            strokeWidth="1.2"
          />
          <g transform="translate(4.8 4.8) scale(0.8)">{villaGeometry}</g>
        </>
      ) : (
        villaGeometry
      )}
    </svg>
  );
}

/**
 * Horizontal Logen brand lockup combining the modern villa mark and editorial wordmark.
 */
export function BrandLogo({
  brandName,
  tone = "dark",
  size = "md",
  badge = false,
}: BrandLogoProps) {
  const textTone = tone === "dark" ? "text-white" : "text-[var(--navy-900)]";

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap">
      <LogenMark tone={tone} size={size} badge={badge} />
      <span
        className={`font-display font-bold leading-none tracking-[-0.02em] ${WORDMARK_SIZE_CLASSES[size]} ${textTone}`}
      >
        {brandName}
      </span>
    </span>
  );
}
