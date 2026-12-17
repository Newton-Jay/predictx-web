import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const address = "GWALLET_ISSUE_690";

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
      getPoll: () => ({
        id: "poll-1",
        matchId: "match-1",
        question: "Will Arsenal win?",
        category: "team_event",
        yesPool: 1000,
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

describe("Issue #690 - potential win is fee-adjusted", () => {
  it("shows net winnings and the ROI computed on net profit", () => {
    const html = renderToStaticMarkup(<ActiveStakes />);

    // gross 145.45, fee 7.27, net 138.18, roi 38.18%
    expect(html).toContain("$138.18");
    expect(html).toContain("38%");
    expect(html).not.toContain("$145.45");
    expect(html).not.toContain("45%");
  });
});
