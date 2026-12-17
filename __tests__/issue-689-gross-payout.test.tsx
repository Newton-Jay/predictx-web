import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import React from "react";

const fixtures = vi.hoisted(() => {
  const address = "GWALLET_ISSUE_689";
  return {
    address,
    stakes: [
      {
        id: "won-derived",
        pollId: "m1-p1",
        matchId: "m1",
        matchName: "Arsenal vs Chelsea",
        question: "Won without stored gross payout",
        side: "yes" as const,
        amount: 100,
        status: "completed" as const,
        wallet: address,
        outcome: "won" as const,
        profit: 42.5,
        roi: 42.5,
        resolvedAt: "2026-12-03T12:00:00.000Z",
      },
    ],
  };
});

vi.mock("@/hooks/use-staking", () => ({
  useStaking: (
    selector: (state: {
      stakes: typeof fixtures.stakes;
      claimStake: () => void;
    }) => unknown,
  ) => selector({ stakes: fixtures.stakes, claimStake: vi.fn() }),
}));
vi.mock("@/hooks/use-wallet", () => ({
  useWallet: (selector: (state: { address: string }) => unknown) =>
    selector({ address: fixtures.address }),
}));
vi.mock("@/components/shared/gaming-button", () => ({
  GamingButton: ({ children, ...props }: Record<string, unknown>) => (
    <button {...props}>{children as React.ReactNode}</button>
  ),
}));

import { CompletedPredictions } from "@/components/completed-predictions";

describe("Issue #689 - single gross payout derivation", () => {
  it("derives the row gross share from (amount + profit) / (1 - fee)", () => {
    const html = renderToStaticMarkup(<CompletedPredictions />);

    // (100 + 42.5) / 0.95 = 150.00, fee 7.50, net 142.50
    expect(html).toContain("$150.00");
    expect(html).toContain("$142.50");
    // The old inline fallback produced 100 + 42.5 / 0.95 = 144.74
    expect(html).not.toContain("144.74");
  });
});
