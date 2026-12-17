import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import {
  calculatePotentialWinnings,
  calculatePotentialWinningsFromPools,
} from "@/lib/calculations";

const address = "GWALLET_ISSUE_691";

vi.mock("@/hooks/use-staking", () => ({
  useStaking: (
    selector: (state: { activeStakes: () => unknown[] }) => unknown,
  ) =>
    selector({
      activeStakes: () => [
        {
          id: "stake-1",
          pollId: "poll-1",
          matchId: "match-1",
          matchName: "Arsenal vs Chelsea",
          question: "Will Arsenal win?",
          side: "yes" as const,
          amount: 100,
          status: "active" as const,
          wallet: address,
        },
      ],
    }),
}));

vi.mock("@/hooks/use-mock-data", () => ({
  useMockData: (
    selector: (state: {
      getPoll: (id: string) => unknown;
      getMatch: (id: string) => unknown;
    }) => unknown,
  ) =>
    selector({
      // Post-stake pools: YES already includes this $100 stake.
      getPoll: () => ({
        id: "poll-1",
        matchId: "match-1",
        question: "Will Arsenal win?",
        category: "team_event",
        yesPool: 1100,
        noPool: 500,
        participants: 10,
        stakeCount: 15,
        stakers: [],
        status: "active",
        lockTime: "kickoff",
      }),
      getMatch: () => null,
    }),
}));

import { ActiveStakes } from "@/components/active-stakes";

describe("Issue #691 - no double counting of the stake", () => {
  it("matches the pre-stake calculation when pools already include the stake", () => {
    const postStake = calculatePotentialWinningsFromPools(100, "yes", 1100, 500);
    const preStake = calculatePotentialWinnings(100, "yes", 1000, 500);
    expect(postStake.grossWinnings).toBeCloseTo(preStake.grossWinnings);
    expect(postStake.netWinnings).toBeCloseTo(preStake.netWinnings);
    expect(postStake.roi).toBeCloseTo(preStake.roi);
  });

  it("does not add the stake to pools that already contain it", () => {
    const correct = calculatePotentialWinningsFromPools(100, "yes", 1100, 500);
    const doubleCounted = calculatePotentialWinnings(100, "yes", 1100, 500);
    expect(correct.grossWinnings).toBeCloseTo(145.4545, 3);
    expect(correct.grossWinnings).not.toBeCloseTo(doubleCounted.grossWinnings, 2);
  });

  it("renders the projection from the post-stake pools", () => {
    const html = renderToStaticMarkup(<ActiveStakes />);
    expect(html).toContain("$138.18");
    expect(html).not.toContain("$134.58");
  });
});
