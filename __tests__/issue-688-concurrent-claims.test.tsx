import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { createRoot } from "react-dom/client";
import { act } from "react";

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

const claimStake = vi.hoisted(() => vi.fn());
const toast = vi.hoisted(() => ({
  success: vi.fn(),
  error: vi.fn(),
  info: vi.fn(),
}));

const fixtures = vi.hoisted(() => {
  const address = "GWALLET_ISSUE_688";
  const base = {
    pollId: "m1-p1",
    matchId: "m1",
    matchName: "Arsenal vs Chelsea",
    side: "yes" as const,
    amount: 100,
    status: "completed" as const,
    wallet: address,
    outcome: "won" as const,
    profit: 50,
    roi: 50,
    grossPayout: 158,
    resolvedAt: "2026-12-03T12:00:00.000Z",
  };
  return {
    address,
    stakes: [
      { ...base, id: "first", question: "First claimable prediction" },
      { ...base, id: "second", question: "Second claimable prediction" },
    ],
  };
});

vi.mock("@/hooks/use-staking", () => ({
  useStaking: (
    selector: (state: {
      stakes: typeof fixtures.stakes;
      claimStake: typeof claimStake;
    }) => unknown,
  ) => selector({ stakes: fixtures.stakes, claimStake }),
}));
vi.mock("@/hooks/use-wallet", () => ({
  useWallet: (selector: (state: { address: string }) => unknown) =>
    selector({ address: fixtures.address }),
}));
vi.mock("sonner", () => ({ toast }));
vi.mock("@/components/shared/gaming-button", () => ({
  GamingButton: ({
    children,
    loading,
    disabled,
    onClick,
  }: {
    children: React.ReactNode;
    loading?: boolean;
    disabled?: boolean;
    onClick?: () => void;
  }) => (
    <button
      type="button"
      disabled={disabled || loading}
      data-loading={loading ? "true" : "false"}
      onClick={onClick}
    >
      {children}
    </button>
  ),
}));

import { CompletedPredictions } from "@/components/completed-predictions";

function claimButtons(container: HTMLElement): HTMLButtonElement[] {
  return [...container.querySelectorAll("button")].filter((button) =>
    button.textContent?.includes("Claim Winnings"),
  ) as HTMLButtonElement[];
}

describe("Issue #688 - concurrent claims", () => {
  beforeEach(() => {
    claimStake.mockReset();
    toast.success.mockReset();
    toast.error.mockReset();
    toast.info.mockReset();
  });

  it("disables every claim button while a claim is in flight", async () => {
    let resolveClaim: (value: {
      netPayout: number;
      netPayoutXLM: number;
    }) => void = () => {};
    claimStake.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveClaim = resolve;
        }),
    );

    const container = document.createElement("div");
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(<CompletedPredictions />);
    });

    expect(claimButtons(container)).toHaveLength(2);

    await act(async () => {
      claimButtons(container)[0].click();
    });

    const confirm = [...container.querySelectorAll("button")].find((button) =>
      button.textContent?.includes("Confirm Claim"),
    );
    expect(confirm).toBeDefined();

    await act(async () => {
      confirm!.click();
    });

    expect(claimStake).toHaveBeenCalledTimes(1);
    const buttons = claimButtons(container);
    expect(buttons).toHaveLength(2);
    expect(buttons.every((button) => button.disabled)).toBe(true);

    await act(async () => {
      resolveClaim({ netPayout: 150, netPayoutXLM: 10 });
    });

    expect(toast.success).toHaveBeenCalledTimes(1);
    expect(claimButtons(container)[0].disabled).toBe(false);

    root.unmount();
    container.remove();
  });
});
