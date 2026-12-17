import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const fixtures = vi.hoisted(() => {
  const address = "GWALLET_ISSUE_683";
  const stakes = [
    {
      id: "won-small",
      pollId: "m1-p1",
      matchId: "m1",
      matchName: "Arsenal vs Chelsea",
      question: "Will Arsenal win?",
      side: "yes" as const,
      amount: 10,
      status: "completed" as const,
      wallet: address,
      outcome: "won" as const,
      profit: 0.4,
      roi: 4,
      grossPayout: 10.4 / 0.95,
      resolvedAt: "2026-12-01T12:00:00.000Z",
    },
    {
      id: "lost-large",
      pollId: "m1-p2",
      matchId: "m1",
      matchName: "Arsenal vs Chelsea",
      question: "Will total goals be over 2.5?",
      side: "no" as const,
      amount: 250,
      status: "completed" as const,
      wallet: address,
      outcome: "lost" as const,
      profit: -250,
      roi: -100,
      resolvedAt: "2026-12-01T12:00:00.000Z",
    },
  ];
  return { address, stakes };
});

vi.mock("@/hooks/use-staking", () => ({
  useStaking: (selector: (state: { stakes: typeof fixtures.stakes; claimStake: () => void }) => unknown) =>
    selector({ stakes: fixtures.stakes, claimStake: vi.fn() }),
}));

vi.mock("@/hooks/use-wallet", () => ({
  useWallet: (selector: (state: { address: string }) => unknown) =>
    selector({ address: fixtures.address }),
}));

vi.mock("@/components/shared/gaming-button", () => ({
  GamingButton: ({ children, loading: _loading, ...props }: Record<string, unknown>) => (
    <button {...props}>{children as React.ReactNode}</button>
  ),
}));

import { CompletedPredictions } from "@/components/completed-predictions";

describe("Issue #683 - completed predictions summary formatting", () => {
  const summaryValue = (html: string, label: string) => {
    const match = html.match(new RegExp(`${label}</div><div[^>]*>([^<]+)`));
    return match?.[1];
  };

  it("renders signed currency values with cents and sign before the symbol", () => {
    const html = renderToStaticMarkup(<CompletedPredictions />);

    // Total P/L = 0.40 - 250.00 = -249.60
    expect(summaryValue(html, "Total P/L")).toBe("-$249.60");
    // Best Win keeps cents and shows the positive sign
    expect(summaryValue(html, "Best Win")).toBe("+$0.40");
    // Worst Loss shows the sign before the dollar symbol
    expect(summaryValue(html, "Worst Loss")).toBe("-$250.00");
  });
});
