import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import React from "react";

const fixtures = vi.hoisted(() => {
  const address = "GWALLET_ISSUE_686";
  return {
    address,
    stakes: [
      {
        id: "lost-profit",
        pollId: "m1-p2",
        matchId: "m1",
        matchName: "Arsenal vs Chelsea",
        question: "Lost with stored profit",
        side: "no" as const,
        amount: 250,
        status: "completed" as const,
        wallet: address,
        outcome: "lost" as const,
        profit: -250,
        roi: -100,
        resolvedAt: "2026-12-03T12:00:00.000Z",
      },
      {
        id: "lost-fallback",
        pollId: "m1-p3",
        matchId: "m1",
        matchName: "Arsenal vs Chelsea",
        question: "Lost without profit",
        side: "no" as const,
        amount: 175.5,
        status: "completed" as const,
        wallet: address,
        outcome: "lost" as const,
        resolvedAt: "2026-12-02T12:00:00.000Z",
      },
      {
        id: "won-cents",
        pollId: "m1-p1",
        matchId: "m1",
        matchName: "Arsenal vs Chelsea",
        question: "Won with cents",
        side: "yes" as const,
        amount: 100,
        status: "completed" as const,
        wallet: address,
        outcome: "won" as const,
        profit: 50.25,
        roi: 50.25,
        grossPayout: 158.16,
        resolvedAt: "2026-12-01T12:00:00.000Z",
      },
    ],
  };
});

vi.mock("@/hooks/use-staking", () => ({
  useStaking: (selector: (state: { stakes: typeof fixtures.stakes; claimStake: () => void }) => unknown) =>
    selector({ stakes: fixtures.stakes, claimStake: vi.fn() }),
}));
vi.mock("@/hooks/use-wallet", () => ({
  useWallet: (selector: (state: { address: string }) => unknown) => selector({ address: fixtures.address }),
}));
vi.mock("@/components/shared/gaming-button", () => ({
  GamingButton: ({ children, ...props }: Record<string, unknown>) => (
    <button {...props}>{children as React.ReactNode}</button>
  ),
}));

import { CompletedPredictions } from "@/components/completed-predictions";

describe("Issue #686 - completed prediction row P/L formatting", () => {
  it("places the sign before the currency symbol and preserves cents", () => {
    const html = renderToStaticMarkup(<CompletedPredictions />);
    const plCells = [...html.matchAll(/>P\/L<\/div><div[^>]*>([^<]+)/g)].map((m) => m[1]);

    expect(plCells).toContain("-$250.00");
    expect(plCells).toContain("-$175.50");
    expect(plCells).toContain("+$50.25");
    expect(plCells.every((value) => !value.includes("$-"))).toBe(true);
  });
});
