import { describe, it, expect, vi } from "vitest";
import React, { act } from "react";
import { createRoot } from "react-dom/client";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const fixtures = vi.hoisted(() => {
  const address = "GWALLET_ISSUE_684";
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
        amount: 100,
        status: "completed" as const,
        wallet: address,
        outcome: "won" as const,
        profit: 50,
        roi: 50,
        grossPayout: 157.89,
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
vi.mock("framer-motion", async () => {
  const react = await import("react");
  const strip = ({
    initial: _initial,
    animate: _animate,
    exit: _exit,
    transition: _transition,
    whileHover: _whileHover,
    whileTap: _whileTap,
    ...rest
  }: Record<string, unknown>) => rest;
  const motion = new Proxy(
    {},
    {
      get:
        (_target, tag: string) =>
        ({ children, ...props }: Record<string, unknown>) =>
          react.createElement(tag, strip(props), children as React.ReactNode),
    },
  );
  return {
    motion,
    AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
    useReducedMotion: () => false,
  };
});

import { CompletedPredictions } from "@/components/completed-predictions";

describe("Issue #684 - completed predictions sort menu dismissal", () => {
  it("closes on outside pointerdown and on Escape while returning focus to the trigger", async () => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(<CompletedPredictions />);
    });

    const trigger = container.querySelector<HTMLButtonElement>('button[aria-haspopup="menu"]');
    expect(trigger).not.toBeNull();
    expect(trigger?.getAttribute("aria-expanded")).toBe("false");

    await act(async () => {
      trigger?.click();
    });
    expect(container.querySelector('[role="menu"]')).not.toBeNull();
    expect(trigger?.getAttribute("aria-expanded")).toBe("true");

    await act(async () => {
      document.body.dispatchEvent(new Event("pointerdown", { bubbles: true }));
    });
    expect(container.querySelector('[role="menu"]')).toBeNull();
    expect(trigger?.getAttribute("aria-expanded")).toBe("false");

    await act(async () => {
      trigger?.click();
    });
    expect(container.querySelector('[role="menu"]')).not.toBeNull();

    await act(async () => {
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    });
    expect(container.querySelector('[role="menu"]')).toBeNull();
    expect(document.activeElement).toBe(trigger);

    await act(async () => {
      root.unmount();
    });
    container.remove();
  });
});
