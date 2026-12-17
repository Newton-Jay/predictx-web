import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import React from "react";
import { MOCK_STAKES } from "@/lib/mock-data";

const VALID_HASH =
  "a1b2c3d4e5f60718293a4b5c6d7e8f901234567890abcdef1234567890abc3d4";
const PREFIXED_HASH = `0x${VALID_HASH}`;

const fixtures = vi.hoisted(() => {
  const address = "GWALLET_ISSUE_687";
  return {
    address,
    stakes: [
      {
        id: "valid",
        pollId: "m1-p1",
        matchId: "m1",
        matchName: "Arsenal vs Chelsea",
        question: "Valid Stellar hash",
        side: "yes" as const,
        amount: 100,
        status: "completed" as const,
        wallet: address,
        outcome: "won" as const,
        profit: 50,
        roi: 50,
        grossPayout: 158,
        resolvedAt: "2026-12-03T12:00:00.000Z",
        transactionHash:
          "a1b2c3d4e5f60718293a4b5c6d7e8f901234567890abcdef1234567890abc3d4",
      },
      {
        id: "prefixed",
        pollId: "m1-p2",
        matchId: "m1",
        matchName: "Arsenal vs Chelsea",
        question: "Prefixed hash is normalised",
        side: "no" as const,
        amount: 100,
        status: "completed" as const,
        wallet: address,
        outcome: "lost" as const,
        profit: -100,
        roi: -100,
        resolvedAt: "2026-12-02T12:00:00.000Z",
        transactionHash: `0x${"a1b2c3d4e5f60718293a4b5c6d7e8f901234567890abcdef1234567890abc3d4"}`,
      },
      {
        id: "invalid",
        pollId: "m1-p3",
        matchId: "m1",
        matchName: "Arsenal vs Chelsea",
        question: "Invalid hash falls back to text",
        side: "no" as const,
        amount: 100,
        status: "completed" as const,
        wallet: address,
        outcome: "lost" as const,
        profit: -100,
        roi: -100,
        resolvedAt: "2026-12-01T12:00:00.000Z",
        transactionHash: "0xnot-a-stellar-hash",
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

import {
  CompletedPredictions,
  normalizeStellarTxHash,
} from "@/components/completed-predictions";

describe("Issue #687 - Stellar transaction hashes", () => {
  it("stores 64-character hashes without an Ethereum-style 0x prefix", () => {
    const hashes = MOCK_STAKES.map((stake) => stake.transactionHash).filter(
      (hash): hash is string => Boolean(hash),
    );
    expect(hashes.length).toBeGreaterThan(0);
    for (const hash of hashes) {
      expect(hash).not.toMatch(/^0x/);
      expect(hash).toMatch(/^[0-9a-f]{64}$/);
    }
  });

  it("normalizes valid hashes and rejects invalid ones", () => {
    expect(normalizeStellarTxHash(VALID_HASH)).toBe(VALID_HASH);
    expect(normalizeStellarTxHash(PREFIXED_HASH)).toBe(VALID_HASH);
    expect(normalizeStellarTxHash("0xnot-a-stellar-hash")).toBeNull();
    expect(normalizeStellarTxHash("abcd")).toBeNull();
    expect(normalizeStellarTxHash(undefined)).toBeNull();
  });

  it("links only valid hashes, using the normalized value in the href", () => {
    const html = renderToStaticMarkup(<CompletedPredictions />);
    const hrefs = [...html.matchAll(/href="([^"]*stellar\.expert[^"]*)"/g)].map(
      (match) => match[1],
    );

    expect(hrefs).toEqual([
      `https://stellar.expert/explorer/testnet/tx/${VALID_HASH}`,
      `https://stellar.expert/explorer/testnet/tx/${VALID_HASH}`,
    ]);
    expect(html).not.toContain("0xnot-a-stellar-hash</a>");
    expect(html).toContain("0xno...hash");
  });
});
