import { describe, it, expect } from "vitest";
import { getRowStaggerDelay } from "@/components/transaction-history";

describe("Issue #694 - transaction row stagger", () => {
  it("increases per row until the cap", () => {
    expect(getRowStaggerDelay(0)).toBe(0);
    expect(getRowStaggerDelay(1)).toBeCloseTo(0.04);
    expect(getRowStaggerDelay(8)).toBeCloseTo(0.32);
  });

  it("caps the delay for long histories", () => {
    expect(getRowStaggerDelay(9)).toBeCloseTo(0.32);
    expect(getRowStaggerDelay(50)).toBeCloseTo(0.32);
    expect(getRowStaggerDelay(199)).toBeCloseTo(0.32);
  });
});
