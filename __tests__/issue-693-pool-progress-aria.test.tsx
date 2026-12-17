import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const address = "GWALLET_ISSUE_693";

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
        yesPool: 1300,
        noPool: 600,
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

describe("Issue #693 - pool progress accessible name", () => {
  it("uses a single rounded percentage for both the bar and the aria-label", () => {
    const html = renderToStaticMarkup(<ActiveStakes />);

    // 1300 / 1900 = 68.4210526...
    expect(html).toContain('aria-label="Pool distribution: 68% YES"');
    expect(html).toContain('aria-valuenow="68"');
    expect(html).not.toContain("68.421");
  });
});
