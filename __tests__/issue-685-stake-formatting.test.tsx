import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import React from "react";

const fixtures = vi.hoisted(() => {
  const address = "GWALLET_ISSUE_685";
  return {
    address,
    stakes: [
      {
        id: "won-1",
        pollId: "m1-p1",
        matchId: "m1",
        matchName: "Arsenal vs Chelsea",
        question: "Will Arsenal win?",
        side: "yes" as const,
        amount: 1250.5,
        status: "completed" as const,
        wallet: address,
        outcome: "won" as const,
        profit: 100,
        roi: 8,
        grossPayout: 1500,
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

describe("Issue #685 - completed prediction stake formatting", () => {
  it("formats the stake column with two decimals and thousands grouping", () => {
    const html = renderToStaticMarkup(<CompletedPredictions />);
    const stakeCell = html.match(/Stake<\/div><div[^>]*>([^<]+)/)?.[1];
    expect(stakeCell).toBe("$1,250.50");
  });
});
