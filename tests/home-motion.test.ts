import { describe, expect, it } from "vitest";
import {
  clamp01,
  computeScrollProgress,
  getNextSlideIndex,
  lerp,
} from "../src/lib/home-motion";

describe("home-motion helpers", () => {
  it("clamps numbers cleanly within [0, 1]", () => {
    expect(clamp01(-0.5)).toBe(0);
    expect(clamp01(0.42)).toBe(0.42);
    expect(clamp01(1.8)).toBe(1);
    expect(clamp01(Number.NaN)).toBe(0);
  });

  it("computes sticky scroll progress safely", () => {
    expect(computeScrollProgress(200, 600)).toBe(0);
    expect(computeScrollProgress(0, 600)).toBe(0);
    expect(computeScrollProgress(-300, 600)).toBe(0.5);
    expect(computeScrollProgress(-900, 600)).toBe(1);
    expect(computeScrollProgress(-100, 0)).toBe(1);
  });

  it("interpolates linearly with clamped progress", () => {
    expect(lerp(10, 30, 0)).toBe(10);
    expect(lerp(10, 30, 0.25)).toBe(15);
    expect(lerp(10, 30, 1.5)).toBe(30);
    expect(lerp(-10, 10, -0.5)).toBe(-10);
  });

  it("wraps slide indices cleanly forward and backward", () => {
    expect(getNextSlideIndex(0, 1, 4)).toBe(1);
    expect(getNextSlideIndex(3, 1, 4)).toBe(0);
    expect(getNextSlideIndex(0, -1, 4)).toBe(3);
    expect(getNextSlideIndex(1, -3, 4)).toBe(2);
    expect(getNextSlideIndex(0, 1, 0)).toBe(0);
    expect(getNextSlideIndex(2, 1, 1)).toBe(0);
  });
});
