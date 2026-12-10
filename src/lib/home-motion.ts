/**
 * Clamps a numeric value to the inclusive [0, 1] progress range.
 */
export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

/**
 * Computes normalized sticky-scroll progress from an element's top offset and scrollable range.
 */
export function computeScrollProgress(
  sectionTop: number,
  scrollableDistance: number,
): number {
  if (!Number.isFinite(scrollableDistance) || scrollableDistance <= 0) {
    return 1;
  }
  return clamp01(-sectionTop / scrollableDistance);
}

/**
 * Linearly interpolates between `from` and `to` using clamped progress `t`.
 */
export function lerp(from: number, to: number, t: number): number {
  const safeT = clamp01(t);
  return from + (to - from) * safeT;
}

/**
 * Computes the next wrapping slide index for a non-empty carousel/slider.
 */
export function getNextSlideIndex(
  current: number,
  delta: number,
  total: number,
): number {
  if (!Number.isFinite(total) || total <= 0) return 0;
  const safeTotal = Math.floor(total);
  const safeCurrent = ((Math.trunc(current) % safeTotal) + safeTotal) % safeTotal;
  return (((safeCurrent + Math.trunc(delta)) % safeTotal) + safeTotal) % safeTotal;
}
