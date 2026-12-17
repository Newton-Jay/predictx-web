import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const address = "GWALLET_ISSUE_692";

vi.mock("@/hooks/use-staking", () => ({
  useStaking: (
    selector: (state: { activeStakes: () => unknown[] }) => unknown,
  ) =>
    selector({
      activeStakes: () => [
        {
          id: "stake-1",
          pollId: "missing-poll",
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
  ) => selector({ getPoll: () => undefined, getMatch: () => null }),
}));

import { ActiveStakes } from "@/components/active-stakes";

describe("Issue #692 - missing poll", () => {
  it("renders an explicit unavailable state instead of fabricated odds", () => {
    const html = renderToStaticMarkup(<ActiveStakes />);

    expect(html).toContain("Poll unavailable");
    expect(html).not.toContain("Pool distribution");
    expect(html).not.toContain("Potential Win");
    expect(html).not.toContain("Potential ROI");
    expect(html).not.toContain("50% YES");
    expect(html).not.toContain("YES $0");
  });
});
