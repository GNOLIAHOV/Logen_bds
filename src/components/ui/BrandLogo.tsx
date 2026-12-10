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
 * Architectural L-shaped modernist villa brand mark for Logen.
 */
export function LogenMark({
  tone = "dark",
  size = "md",
  badge = false,
  className = "",
}: LogenMarkProps) {
  const isDarkCanvas = tone === "dark" || badge;
  const primaryColor = isDarkCanvas ? "var(--surface-card)" : "var(--navy-900)";
  const goldMain = isDarkCanvas ? "var(--gold-500)" : "var(--gold-600)";
  const goldLight = isDarkCanvas ? "var(--gold-400)" : "var(--gold-500)";
  const cutoutFill = badge
    ? "var(--navy-950)"
    : isDarkCanvas
      ? "var(--navy-950)"
      : "var(--surface-card)";

  const villaMark = (
    <>
      <path
        d="M9 15.5 L22 9.5 L36.5 16.2 L35 19.2 L22 13.2 L10.5 18.5 Z"
        fill={goldMain}
      />
      <path
        d="M12 18.5 L22.5 14 V45.5 H38 V51 H12 Z"
        fill={goldMain}
      />
      <path
        d="M15.2 21.5 L18.5 20.1 V46.5 H15.2 Z"
        fill={cutoutFill}
      />
      <path
        d="M24.2 16.2 L34.5 20.8 V34 H31.2 V23 L27.6 21.4 V41.2 H37.5 V44 H24.2 Z"
        fill={primaryColor}
      />
      <path d="M28 35 H56 L54.5 38.5 H28 Z" fill={goldMain} />
      <rect x="28" y="39.8" width="24.5" height="2.4" fill={goldLight} />
      <rect x="43.5" y="42" width="3" height="9" fill={goldMain} />
      <rect x="50" y="42" width="3" height="9" fill={goldMain} />
      <rect x="8" y="51" width="48" height="3.2" rx="1" fill={goldMain} />
    </>
  );

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`${MARK_SIZE_CLASSES[size]} shrink-0 ${className}`.trim()}
    >
      {badge ? (
        <>
          <rect
            x="2"
            y="2"
            width="60"
            height="60"
            rx="14"
            fill="var(--navy-950)"
            stroke="var(--gold-500)"
            strokeOpacity="0.35"
            strokeWidth="1.5"
          />
          <g transform="translate(6.4 6.4) scale(0.8)">{villaMark}</g>
        </>
      ) : (
        villaMark
      )}
    </svg>
  );
}

/**
 * Horizontal Logen brand lockup pairing the L-villa emblem with the brand wordmark.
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
        className={`font-display font-bold leading-none ${WORDMARK_SIZE_CLASSES[size]} ${textTone}`}
      >
        {brandName.toUpperCase()}
      </span>
    </span>
  );
}
